'use client';

import dedent from 'dedent';
import { BookOpenText, Plus } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
	FormProvider,
	useController,
	useForm,
	useWatch
} from 'react-hook-form';

import MaxPointsInput from '#components/form/MaxPointsInput.tsx';
import CollapsibleSection from '#components/styled/CollapsibleSection.tsx';
import {
	GameVersionLogo,
	GameVersions
} from '#components/styled/GameVersion.tsx';
import Md from '#components/styled/Md.tsx';
import useSearchParams from '#hooks/useSearchParams.ts';
import useTalentGroups from '#hooks/useTalentGroups.tsx';
import {
	BuildForm,
	CalculatorParams,
	type TalentForm
} from '#server/schemas.ts';
import { styleColor } from '#utils/classes.ts';
import { zodResolver } from '#utils/index.ts';
import {
	defaultMaxPoints,
	remainingTalentPoints
} from '#utils/talentPoints.ts';

import ScrollArea from '../styled/ScrollArea';
import SpellIcon from '../styled/SpellIcon';
import TextButton from '../styled/TextButton';
import Actions from './Actions';
import ClassCalculatorsLinks from './ClassCalculatorsLinks';
import TalentSpec from './TalentSpec';
import TreePickProvider, { useTreePick } from './TreePick';
import UrlSync from './UrlSync';

const PointsSpent = ({
	slotCount,
	rows
}: {
	slotCount: number;
	rows: number;
}) => {
	const points = useWatch<BuildForm, 'points'>({ name: 'points' });
	const maxPoints = useWatch<BuildForm, 'maxPoints'>({ name: 'maxPoints' });
	const sums = Array.from({ length: slotCount }, (_, i) =>
		(points[i] ?? []).reduce((acc, curr) => acc + curr, 0)
	);
	const reqLvl = sums.reduce((acc, curr) => acc + curr, 0);
	const pointsLeft = remainingTalentPoints(rows, maxPoints, reqLvl);
	return (
		<>
			<span className="grow h3">{sums.join(' / ')}</span>
			<div className="flex gap-3">
				{!!reqLvl && (
					<span className="h4 text-blue-gray">
						Level: <span className="h3">{reqLvl + 9}</span>
					</span>
				)}
				{!!pointsLeft && (
					<span className="h4 text-blue-gray">
						Points left: <span className="h3">{pointsLeft}</span>
					</span>
				)}
			</div>
		</>
	);
};

const MaxPoints = ({ rows }: { rows: number }) => {
	const maxPoints = useWatch<BuildForm, 'maxPoints'>({ name: 'maxPoints' });
	const { field } = useController<BuildForm, 'maxPoints'>({
		name: 'maxPoints'
	});
	return (
		<MaxPointsInput
			value={maxPoints}
			onChange={field.onChange}
			placeholder={defaultMaxPoints(rows).toString()}
			inline
			className="[&_input]:w-16 [&_input]:grow-0 [&_input]:text-center"
		/>
	);
};

const AddTree = ({ idx }: { idx: number }) => {
	const { open } = useTreePick();
	return (
		<TextButton icon={<Plus />} onClick={() => open(idx)}>
			Add more trees
		</TextButton>
	);
};

const CalculatorClass = ({ classId }: { classId: string }) => {
	const { getGroup } = useTalentGroups();
	const group = getGroup(classId);
	return (
		<div
			className="flex items-center gap-2 h2 text-blue-gray"
			style={styleColor(group?.color)}
		>
			<SpellIcon icon={group?.icon} showDefault className="size-12" />
			{group?.name ?? 'Any class'}
		</div>
	);
};

const CalculatorVersion = ({ rows }: { rows: number }) => {
	const version = GameVersions.find(v => v.rows === rows) ?? GameVersions[0];
	return (
		<span className="flex items-center gap-1">
			<GameVersionLogo rows={rows} /> {version.name}
		</span>
	);
};

const MIN_SLOTS = 3;

const getDefaultValues = (
	search: CalculatorParams,
	values: Partial<BuildForm> | undefined,
	slotCount: number
) => {
	const result = BuildForm.safeParse({
		...values,
		points: search.points ?? values?.points,
		maxPoints:
			search.maxPoints === undefined ? values?.maxPoints : search.maxPoints
	});
	const parsed = result.success ? result.data : BuildForm.parse({});
	return {
		...parsed,
		points: Array.from({ length: slotCount }, (_, i) => parsed.points[i] ?? [])
	};
};

const calculatorInstructionsText = dedent`
# Calculator Basics

The calculator is for build planning with existing trees. You can use it to allocate points across multiple trees, compare different distributions, and save your builds for later reference or sharing.

1. **Select trees:** to allocate points into. The calculator derives its class and game version from the selected trees unless supplied by the build. Use the picker filters to find trees by name, author, class, or version.
1. **Set maximum talent points:** in standalone calculators, optionally override the version's default. Clear the field to use the default again. This control is not shown in collection calculators.
1. **Add more trees:** use the toolbar to add more slots. You can select from all public trees and your private trees (if signed in). You can also change the tree any time, open author's notes or clear the points with the buttons below the tree.
1. **View spells:** use the Spellbook button on a tree that has spells. These spells are informational and do not consume points.

# Point Allocation

You can allocate points by **left-clicking** on the talents in the trees. The calculator will automatically enforce the rules of the talent system, such as prerequisites and minimum points per row.

You can remove points by **right-clicking** on the talents (or clicking minus on mobile). The calculator will also enforce the rules when removing points, to prevent creating invalid builds, so if you can't remove specific point, try removing some deeper points first.

# Saving and Sharing

As you make changes, the calculator will automatically update the URL to reflect your current build. You can copy this URL to share your build with others.

Signed in users can also save build templates. All saved builds are public and can be found in your profile. You can also clone and modify existing builds from other users.
`;

type Props = {
	urlBase?: string;
	groupIds?: readonly string[];
	values?: Partial<BuildForm>;
	treeIds: string[];
	trees: (TalentForm | undefined)[];
	isNew?: boolean;
	footer?: ReactNode;
	initialSearch: CalculatorParams;
};

const TalentCalculator = ({
	urlBase,
	groupIds,
	treeIds,
	trees,
	isNew,
	values,
	footer,
	initialSearch
}: Props) => {
	const { params } = useSearchParams(CalculatorParams, initialSearch);
	const slotCount = Math.max(MIN_SLOTS, treeIds.length);
	const defaultValues = getDefaultValues(params, values, slotCount);
	const [initialDefaultValues] = useState(() =>
		getDefaultValues(initialSearch, values, slotCount)
	);
	const classId =
		[values?.class, ...trees.map(tree => tree?.groupId)].find(Boolean) ?? '';
	const rows =
		values?.rows ?? trees.find(tree => tree)?.rows ?? defaultValues.rows;

	const formProps = useForm({
		defaultValues: initialDefaultValues,
		resolver: zodResolver(BuildForm)
	});

	// Re-sync points when the tree list changes (e.g. a tree was removed or moved)
	const treesKey = treeIds.join(',');
	const prevTreesKey = useRef(treesKey);
	useEffect(() => {
		if (prevTreesKey.current === treesKey) return;
		prevTreesKey.current = treesKey;
		formProps.reset({ ...formProps.getValues(), points: defaultValues.points });
		// oxlint-disable-next-line eslint-plugin-react-hooks/exhaustive-deps
	}, [treesKey]);

	return (
		<FormProvider {...formProps}>
			<TreePickProvider treeIds={treeIds} classId={classId} rows={rows}>
				<UrlSync values={values} treeIds={treeIds} />
				{urlBase && groupIds && (
					<ClassCalculatorsLinks urlBase={urlBase} groupIds={groupIds} />
				)}
				<form className="haax-surface-3">
					<div className="flex flex-wrap items-center justify-end gap-2">
						{!urlBase && <MaxPoints rows={rows} />}
						{!urlBase && treeIds.length >= MIN_SLOTS && (
							<AddTree idx={treeIds.length} />
						)}
						<div className="flex items-center justify-end">
							<Actions
								treeIds={treeIds}
								trees={trees}
								isNew={isNew}
								isCollection={!!urlBase}
								classId={classId}
							/>
						</div>
					</div>

					<hr />

					<div className="flex grow flex-wrap items-center gap-3">
						<CalculatorClass classId={classId} />
						<PointsSpent slotCount={slotCount} rows={rows} />
						<CalculatorVersion rows={rows} />
					</div>

					<hr />

					<ScrollArea
						containerClassName="-m-3"
						contentClassName="grid"
						contentStyle={{
							gridTemplateColumns: `repeat(${slotCount},minmax(min-content,1fr))`
						}}
					>
						{Array.from({ length: slotCount }, (_, i) => (
							<TalentSpec
								key={`${i}-${treeIds[i] ?? ''}`}
								idx={i}
								treeIds={treeIds}
								tree={trees[i]}
								rows={rows}
								hasTree={trees.some(Boolean)}
								canChangeTree={!urlBase}
							/>
						))}
					</ScrollArea>

					{footer && (
						<>
							<hr />
							{footer}
						</>
					)}
				</form>

				<CollapsibleSection
					title={
						<>
							<BookOpenText /> Instructions
						</>
					}
					storageKey="talent-calculator"
				>
					<Md text={calculatorInstructionsText} />
				</CollapsibleSection>
			</TreePickProvider>
		</FormProvider>
	);
};

export default TalentCalculator;
