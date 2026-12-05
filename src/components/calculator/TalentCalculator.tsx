'use client';

import dedent from 'dedent';
import { BookOpenText, Plus } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import {
	FormProvider,
	useController,
	useForm,
	useWatch
} from 'react-hook-form';

import MaxPointsInput from '#components/form/MaxPointsInput.tsx';
import VersionPicker from '#components/form/VersionPicker.tsx';
import CollapsibleSection from '#components/styled/CollapsibleSection.tsx';
import Md from '#components/styled/Md.tsx';
import useSearchParams from '#hooks/useSearchParams.ts';
import {
	BuildForm,
	CalculatorParams,
	type TalentForm
} from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';
import {
	defaultMaxPoints,
	remainingTalentPoints
} from '#utils/talentPoints.ts';

import ClassPicker from '../form/ClassPicker';
import ScrollArea from '../styled/ScrollArea';
import TextButton from '../styled/TextButton';
import Actions from './Actions';
import ClassCalculatorsLinks from './ClassCalculatorsLinks';
import TalentSpec from './TalentSpec';
import TreePickDialog from './TreePickDialog';
import UrlSync from './UrlSync';

const PointsSpent = ({ slotCount }: { slotCount: number }) => {
	const points = useWatch<BuildForm, 'points'>({ name: 'points' });
	const rows = useWatch<BuildForm, 'rows'>({ name: 'rows' });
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

const MaxPoints = () => {
	const rows = useWatch<BuildForm, 'rows'>({ name: 'rows' });
	const maxPoints = useWatch<BuildForm, 'maxPoints'>({ name: 'maxPoints' });
	const { field } = useController<BuildForm, 'maxPoints'>({
		name: 'maxPoints'
	});
	return (
		<MaxPointsInput
			value={maxPoints}
			onChange={field.onChange}
			placeholder={defaultMaxPoints(rows).toString()}
			className="w-36 text-sm"
		/>
	);
};

const MIN_SLOTS = 3;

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

const calculatorInstructionsText = dedent`
# Calculator Basics

The calculator is for build planning with existing trees. You can use it to allocate points across multiple trees, compare different distributions, and save your builds for later reference or sharing.

1. **Pick a class:** in top left. This is purely for display and searching purposes and does not affect calculations.
1. **Pick a game version:** in top right. This determines how many points you can spend and it also filters out the available trees to only those that are compatible with the selected version.
1. **Set maximum talent points:** optionally override the version's default. Clear the field to use the default again.
1. **Select trees:** to allocate points into. Pick from the available slots, then use **Add more trees** to add more. You can select from all public trees and your private trees (if signed in). You can also change the tree any time, open author's notes or clear the points with the buttons below the tree.

# Point Allocation

You can allocate points by **left-clicking** on the talents in the trees. The calculator will automatically enforce the rules of the talent system, such as prerequisites and minimum points per row.

You can remove points by **right-clicking** on the talents (or clicking minus on mobile). The calculator will also enforce the rules when removing points, to prevent creating invalid builds, so if you can't remove specific point, try removing some deeper points first.

# Saving and Sharing

As you make changes, the calculator will automatically update the URL to reflect your current build. You can copy this URL to share your build with others.

Signed in users can also save build templates. All saved builds are public and can be found in your profile. You can also clone and modify existing builds from other users.
`;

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
	const result = BuildForm.safeParse({
		...values,
		class: params.class ?? values?.class,
		points: params.points ?? values?.points,
		rows: params.rows ?? values?.rows,
		maxPoints:
			params.maxPoints === null
				? undefined
				: (params.maxPoints ?? values?.maxPoints)
	});
	const parsed = result.success ? result.data : BuildForm.parse({});
	const defaultValues = {
		...parsed,
		points: Array.from({ length: slotCount }, (_, i) => parsed.points[i] ?? [])
	};

	const formProps = useForm({
		defaultValues,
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
			<UrlSync values={values} treeIds={treeIds} />
			{urlBase && (
				<ClassCalculatorsLinks urlBase={urlBase} groupIds={groupIds} />
			)}
			<form className="haax-surface-3">
				<div className="flex grow flex-wrap items-center gap-3">
					<ClassPicker
						name="class"
						title={defaultValues.name}
						large
						disabled={!!values?.class}
					/>
					<PointsSpent slotCount={slotCount} />
					<MaxPoints />
					<VersionPicker
						name="rows"
						disabled={values?.rows !== undefined}
						required
					/>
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
							key={i}
							idx={i}
							treeIds={treeIds}
							tree={trees[i]}
							hasTree={trees.some(Boolean)}
							canChangeTree={!urlBase}
						/>
					))}
				</ScrollArea>

				{!urlBase && treeIds.length >= MIN_SLOTS && (
					<div className="flex justify-end pt-2">
						<TreePickDialog
							idx={treeIds.length}
							treeIds={treeIds}
							trigger={open => (
								<TextButton
									icon={<Plus />}
									onClick={open}
									className="text-sm text-blue-gray"
								>
									Add more trees
								</TextButton>
							)}
						/>
					</div>
				)}

				<Actions treeIds={treeIds} trees={trees} isNew={isNew} />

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
		</FormProvider>
	);
};

export default TalentCalculator;
