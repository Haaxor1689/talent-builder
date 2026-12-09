'use client';

import cls from 'classnames';
import {
	ArrowLeft,
	ArrowRight,
	BookOpen,
	ExternalLink,
	NotebookPen,
	Workflow,
	X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { type BuildForm, type TalentForm } from '#server/schemas.ts';
import { getTalentSum } from '#utils/index.ts';

import Dialog from '../styled/Dialog';
import Md from '../styled/Md';
import ScrollArea from '../styled/ScrollArea';
import Spellbook from '../styled/Spellbook';
import SpellIcon from '../styled/SpellIcon';
import TextButton from '../styled/TextButton';
import TalentPreview from './TalentPreview';
import { useTreePick } from './TreePick';
import { swapTrees, withTrees } from './treesUrl';

type Props = {
	idx: number;
	treeIds: string[];
	tree?: TalentForm;
	rows: number;
	hasTree: boolean;
	canChangeTree?: boolean;
};

const PointsSpent = ({ idx, total }: { idx: number; total: number }) => {
	const points = useWatch<BuildForm, `points.${number}`>({
		name: `points.${idx}`
	});
	return (
		<span className="h3 text-blue-gray">
			{(points ?? []).reduce((acc, curr) => acc + curr, 0)} / {total}
		</span>
	);
};

const ClearPoints = ({ idx }: { idx: number }) => {
	const { setValue } = useFormContext<BuildForm>();
	return (
		<TextButton
			icon={<X />}
			onClick={() => setValue(`points.${idx}`, [])}
			className="text-sm text-red icon-size-4"
		>
			Clear points
		</TextButton>
	);
};

const TreeOrderActions = ({ idx, treeIds }: Pick<Props, 'idx' | 'treeIds'>) => {
	const { getValues, setValue } = useFormContext<BuildForm>();
	const router = useRouter();
	const go = ({ ids, points }: { ids: string[]; points: number[][] }) => {
		setValue('points', points);
		router.push(
			`${window.location.pathname}?${withTrees(
				new URLSearchParams(window.location.search),
				ids,
				points
			)}`
		);
	};

	const move = (to: number) =>
		go(swapTrees(treeIds, getValues('points'), idx, to));
	return (
		<>
			<TextButton
				icon={<ArrowLeft />}
				title="Move tree left"
				onClick={() => move(idx - 1)}
				disabled={idx === 0}
				className="text-sm text-blue-gray icon-size-4"
			/>
			<TextButton
				icon={<ArrowRight />}
				title="Move tree right"
				onClick={() => move(idx + 1)}
				disabled={idx >= treeIds.length - 1}
				className="text-sm text-blue-gray icon-size-4"
			/>
		</>
	);
};

const TalentSpec = ({
	idx,
	treeIds,
	tree,
	rows,
	hasTree,
	canChangeTree
}: Props) => {
	const { open } = useTreePick();
	const [showSpellbook, setShowSpellbook] = useState(false);
	return !tree && treeIds[idx] ? (
		<div
			className={cls(
				'flex grow flex-col border-blue-gray/20 first:border-r last:border-l',
				!hasTree && 'min-h-[50vh]'
			)}
		>
			<div className="flex grow flex-col items-center justify-center gap-2 p-12 text-center text-blue-gray">
				<p className="h3 text-inherit">Tree not found</p>
				<p className="max-w-full truncate text-sm" title={treeIds[idx]}>
					{treeIds[idx]}
				</p>
				<p className="text-sm">
					It may have been deleted or you may not have access to it.
				</p>
			</div>
			{canChangeTree && (
				<div className="flex justify-center gap-2 pb-3">
					<TextButton
						icon={<Workflow />}
						onClick={() => open(idx)}
						className="text-sm text-blue-gray icon-size-4"
					>
						Change tree
					</TextButton>
					<TreeOrderActions idx={idx} treeIds={treeIds} />
				</div>
			)}
		</div>
	) : !tree ? (
		<div
			className={cls(
				'grow border-blue-gray/20 first:border-r last:border-l',
				!hasTree && 'min-h-[50vh]'
			)}
		>
			<TextButton
				onClick={() => open(idx)}
				className="h-full w-full flex-col items-center justify-center p-12"
			>
				<p className="h1 text-7xl text-inherit">+</p>
				<p className="h3 whitespace-nowrap text-inherit">Pick a tree</p>
			</TextButton>
		</div>
	) : (
		<div className="flex grow flex-col border-blue-gray/20 first:border-r last:border-l">
			<div className="flex items-center gap-2 p-3">
				<SpellIcon icon={tree.icon} className="size-8" />
				<div className="relative h-full grow overflow-hidden">
					<span className="absolute inset-0 truncate h3" title={tree.name}>
						{tree.name}
					</span>
				</div>
				<TextButton
					icon={<ExternalLink />}
					title="Open tree"
					type="link"
					href={`/trees/${tree.id}`}
					className="-m-2"
				/>
				<PointsSpent idx={idx} total={getTalentSum(tree.talents, tree.rows)} />
			</div>

			<hr className="mx-0!" />

			<div className="relative">
				<div
					className={cls(
						'grid auto-rows-(--spell-icon-size) grid-cols-[repeat(4,max-content)] content-center justify-center gap-6 p-3 select-none',
						showSpellbook && tree.spellbook.length > 0 && 'invisible'
					)}
				>
					{Array.from({ length: tree.rows * 4 }, (_, i) => {
						const field = tree.talents[i];
						return !field ? (
							<div key={i} />
						) : (
							<TalentPreview
								key={i}
								i={i}
								idx={idx}
								talents={tree.talents}
								rows={rows}
							/>
						);
					})}
				</div>
				{showSpellbook && tree.spellbook.length > 0 && (
					<div className="absolute inset-0">
						<Spellbook spells={tree.spellbook} rows={tree.rows} />
					</div>
				)}
			</div>

			<div className="flex justify-center gap-2">
				{tree.spellbook.length > 0 && (
					<TextButton
						icon={showSpellbook ? <Workflow /> : <BookOpen />}
						onClick={() => setShowSpellbook(!showSpellbook)}
						className="text-sm text-blue-gray icon-size-4"
					>
						{showSpellbook ? 'Talent tree' : 'Spellbook'}
					</TextButton>
				)}
				{canChangeTree && (
					<TextButton
						icon={<Workflow />}
						onClick={() => open(idx)}
						className="text-sm text-blue-gray icon-size-4"
					>
						Change tree
					</TextButton>
				)}
				{tree.notes && (
					<Dialog
						trigger={open => (
							<TextButton
								icon={<NotebookPen />}
								onClick={open}
								className="text-sm text-blue-gray icon-size-4"
							>
								Notes
							</TextButton>
						)}
					>
						<h3 className="haax-color">{tree.name} notes</h3>
						<hr />
						<ScrollArea
							containerClassName="-m-3"
							contentClassName="p-3 flex flex-col gap-3"
						>
							<Md text={tree.notes} />
						</ScrollArea>
					</Dialog>
				)}
				<ClearPoints idx={idx} />
			</div>
			{canChangeTree && (
				<div className="flex justify-center gap-2 pb-3">
					<TreeOrderActions idx={idx} treeIds={treeIds} />
				</div>
			)}
		</div>
	);
};

export default TalentSpec;
