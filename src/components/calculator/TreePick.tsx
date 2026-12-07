'use client';

import { createContext, type ReactNode, use, useState } from 'react';

import Dialog from '../styled/Dialog';
import TreePickContent from './TreePickContent';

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
				/>
			)}
		</Dialog>
	);
};

export default TreePickProvider;
