'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import cls from 'classnames';
import { useEffect, useRef } from 'react';

import ClassDialog from '#components/class/ClassDialog.tsx';
import ClassGridItem from '#components/class/ClassGridItem.tsx';
import Spinner from '#components/styled/Spinner.tsx';
import { listInfiniteTalentGroups } from '#server/api/talentGroup.actions.ts';
import { type ClassesFilters } from '#server/schemas.ts';
import { invoke } from '#utils/index.ts';

type Props = {
	filters: ClassesFilters;
	enabled?: boolean;
	selectedId?: string;
	onPick?: (id: string) => void;
};

const ClassList = ({ filters, enabled = true, selectedId, onPick }: Props) => {
	const groups = useInfiniteQuery({
		queryKey: ['talent-group-items', filters],
		queryFn: ({ pageParam }) =>
			invoke(
				listInfiniteTalentGroups({ ...filters, limit: 42, cursor: pageParam })
			),
		initialPageParam: 0,
		enabled,
		getNextPageParam: page => page.nextCursor,
		staleTime: Infinity
	});

	const {
		isFetchingNextPage,
		isFetchNextPageError,
		hasNextPage,
		fetchNextPage
	} = groups;
	const bottomRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (
			!bottomRef.current ||
			isFetchingNextPage ||
			isFetchNextPageError ||
			!hasNextPage
		)
			return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) void fetchNextPage();
		});
		observer.observe(bottomRef.current);
		return () => observer.disconnect();
	}, [isFetchingNextPage, isFetchNextPageError, hasNextPage, fetchNextPage]);

	if (!enabled || groups.isLoading)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				<Spinner className="icon-size-8" />
			</div>
		);
	if (groups.isError && !groups.data)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-red">
				Could not load classes. Please try again.
			</div>
		);
	if (!groups.data?.pages[0]?.items.length)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				No classes found
			</div>
		);

	return (
		<div
			className={cls(
				'grid items-start',
				onPick
					? 'grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3 p-3'
					: 'haax-surface-3 md:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]'
			)}
		>
			{groups.data.pages.flatMap(page =>
				page.items.map(({ editable, ...item }) => (
					<ClassGridItem
						key={item.id}
						item={item}
						selected={
							!!onPick && (selectedId === item.id || selectedId === item.slug)
						}
						onPick={onPick ? () => onPick(item.id) : undefined}
						action={
							!onPick && editable ? <ClassDialog group={item} /> : undefined
						}
					/>
				))
			)}
			{groups.isFetchNextPageError && (
				<p className="col-span-full text-red">Could not load more classes.</p>
			)}
			<div
				ref={bottomRef}
				className={cls('col-span-full flex h-16 items-center justify-center', {
					hidden: !groups.hasNextPage || groups.isFetchNextPageError
				})}
			>
				<Spinner className="icon-size-8" />
			</div>
		</div>
	);
};

export default ClassList;
