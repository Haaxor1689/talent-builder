'use client';

import { useRouter } from 'next/navigation';
import { createContext, type ReactNode, use, useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { type BuildForm } from '#server/schemas.ts';

import Dialog, { closeDialog } from '../styled/Dialog';
import TreePickContent from './TreePickContent';
import { clearTree, withTrees } from './treesUrl';

const TreePickContext = createContext<
	{ open: (idx: number) => void } | undefined
>(undefined);

export const useTreePick = () => {
	const context = use(TreePickContext);
	if (!context)
		throw new Error(
			'useTreePick must be used within a TreePickContext provider'
		);
	return context;
};

type Props = {
	treeIds: string[];
	classId: string;
	rows: number;
	children: ReactNode;
};

const TreePickProvider = ({ treeIds, classId, rows, children }: Props) => {
	const [idx, setIdx] = useState<number>();
	const { getValues, setValue } = useFormContext<BuildForm>();
	const router = useRouter();

	return (
		<Dialog
			onOpenChange={open => {
				if (!open) setIdx(undefined);
			}}
			trigger={open => (
				<TreePickContext.Provider
					value={{
						open: index => {
							setIdx(index);
							open();
						}
					}}
				>
					{children}
				</TreePickContext.Provider>
			)}
			unstyled
			className="haax-surface-0 w-full! max-w-[min(calc(100%-1rem),var(--container-5xl))]"
		>
			{idx !== undefined && (
				<TreePickContent
					idx={idx}
					treeIds={treeIds}
					classId={classId}
					rows={rows}
					onClear={event => {
						if (treeIds[idx]) {
							const { ids, points } = clearTree(
								treeIds,
								getValues('points'),
								idx
							);
							setValue('points', points);
							router.push(
								`${window.location.pathname}?${withTrees(
									new URLSearchParams(window.location.search),
									ids,
									points
								)}`
							);
						}
						closeDialog(event);
					}}
				/>
			)}
		</Dialog>
	);
};

export default TreePickProvider;
