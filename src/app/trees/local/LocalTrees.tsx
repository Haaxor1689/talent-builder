'use client';

import { z } from 'zod';

import TalentBuilder from '#components/builder/TalentBuilder.tsx';
import Loading from '#components/layout/Loading.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import useLocalTrees from '#hooks/useLocalTrees.ts';
import useSearchParams from '#hooks/useSearchParams.ts';

const LocalParams = z.object({
	tree: z.string().optional()
});

const LocalTrees = () => {
	const { params, ready } = useSearchParams(LocalParams);
	const { localTrees, isLoaded } = useLocalTrees();
	const trees = Object.values(localTrees ?? {});
	const selected = params.tree;

	if (!isLoaded || !ready) return <Loading />;
	return (
		<>
			{selected && localTrees?.[selected] && (
				<TalentBuilder key={selected} defaultValues={localTrees[selected]} />
			)}
			<h2 className="-mb-3 haax-color text-center md:text-left">Local Trees</h2>
			{trees.length ? (
				<div className="haax-surface-3 grid items-start md:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
					{trees.map(tree => (
						<TreeGridItem
							key={tree.id}
							item={tree}
							href={`/trees/local?tree=${tree.id}`}
							active={tree.id === selected}
							label="Open local tree"
						/>
					))}
				</div>
			) : (
				<div className="haax-surface-6 flex min-h-24 items-center justify-center text-center text-blue-gray">
					No local trees found.
				</div>
			)}
		</>
	);
};

export default LocalTrees;
