'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import cls from 'classnames';
import { Fragment, useEffect, useRef } from 'react';

import Spinner from '#components/styled/Spinner.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import useSearchParams from '#hooks/useSearchParams.ts';
import { listInfiniteTalentTrees } from '#server/api/talentTree.actions.ts';
import { TreesFilters } from '#server/schemas.ts';
import { invoke } from '#utils/index.ts';

const TreeGrid = () => {
	const { params, ready } = useSearchParams(TreesFilters);

	const trees = useInfiniteQuery({
		queryKey: ['talentTrees', params],
		queryFn: ({ pageParam }) =>
			invoke(
				listInfiniteTalentTrees({
					...params,
					limit: 15,
					cursor: pageParam
				})
			),
		initialPageParam: 0,
		enabled: ready,
		getNextPageParam: prev => prev.nextCursor,
		staleTime: Infinity
	});

	const bottomRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!bottomRef.current || trees.isFetchingNextPage || !trees.hasNextPage)
			return;
		const observer = new IntersectionObserver(async ([o]) => {
			if (!o?.isIntersecting) return;
			await trees.fetchNextPage();
		});
		observer.observe(bottomRef.current);
		return () => observer.disconnect();
		// oxlint-disable-next-line eslint-plugin-react-hooks/exhaustive-deps
	}, [trees.isFetchingNextPage, trees.hasNextPage, trees.fetchNextPage]);

	if (!ready || trees.isLoading)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				<Spinner className="icon-size-8" />
			</div>
		);

	if (!trees.data?.pages[0]?.items.length)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				No results found
			</div>
		);

	return (
		<div className="haax-surface-3 grid items-start md:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
			{trees.data?.pages.map(page => (
				<Fragment key={page.items[0]?.id ?? 'empty'}>
					{page.items.map(item => (
						<TreeGridItem
							key={item.id}
							item={item}
							href={`/trees/${item.slug ?? item.id}`}
						/>
					))}
				</Fragment>
			))}

			<div
				ref={bottomRef}
				className={cls('col-span-full flex h-16 items-center justify-center', {
					hidden: !trees.hasNextPage
				})}
			>
				<Spinner className="icon-size-8" />
			</div>
		</div>
	);
};

export default TreeGrid;
