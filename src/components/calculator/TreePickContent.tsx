'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import cls from 'classnames';
import { ListFilter, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import ClassPicker from '#components/form/ClassPicker.tsx';
import Input from '#components/form/Input.tsx';
import VersionPicker from '#components/form/VersionPicker.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import useDebounced from '#hooks/useDebounced.ts';
import { listInfiniteTalentTrees } from '#server/api/talentTree.actions.ts';
import { TreesFilters } from '#server/schemas.ts';
import { invoke, zodResolver } from '#utils/index.ts';

import { closeDialog } from '../styled/Dialog';
import ScrollArea from '../styled/ScrollArea';
import Spinner from '../styled/Spinner';
import TextButton from '../styled/TextButton';
import { withTrees } from './treesUrl';

type Props = {
	idx: number;
	treeIds: string[];
	classId: string;
	rows: number;
	onClear: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

const TreePickContent = ({ idx, treeIds, classId, rows, onClear }: Props) => {
	const pathname = usePathname();
	const form = useForm({
		defaultValues: { name: '', from: '', class: classId, rows },
		resolver: zodResolver(TreesFilters)
	});
	const values = useDebounced(form.watch());

	const items = useInfiniteQuery({
		queryKey: ['talentTrees', values] as const,
		queryFn: ({ queryKey, pageParam }) =>
			invoke(
				listInfiniteTalentTrees({
					...queryKey[1],
					limit: 42,
					cursor: pageParam
				})
			),
		initialPageParam: 0,
		getNextPageParam: prev => prev.nextCursor,
		staleTime: Infinity
	});

	const {
		isFetchingNextPage,
		isFetchNextPageError,
		hasNextPage,
		fetchNextPage
	} = items;
	const bottomRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (
			!bottomRef.current ||
			isFetchingNextPage ||
			isFetchNextPageError ||
			!hasNextPage
		)
			return;
		const observer = new IntersectionObserver(([o]) => {
			if (o?.isIntersecting) void fetchNextPage();
		});
		observer.observe(bottomRef.current);
		return () => observer.disconnect();
	}, [isFetchingNextPage, isFetchNextPageError, hasNextPage, fetchNextPage]);

	return (
		<FormProvider {...form}>
			<div className="flex items-center justify-between gap-2 px-3 pt-3">
				<h3 className="haax-color">Pick Tree</h3>
				<TextButton icon={<X />} onClick={onClear} className="text-red">
					Clear
				</TextButton>
			</div>
			<div className="flex flex-col items-stretch gap-2 px-3 pb-3 md:flex-row md:items-center">
				<div className="flex grow items-center gap-2">
					<ListFilter size={26} />
					<Input
						{...form.register('name')}
						placeholder="Tree name"
						className="grow md:mr-2"
					/>
				</div>
				<div className="flex items-center justify-between gap-2">
					<Input
						{...form.register('from')}
						placeholder="Author"
						className="grow md:min-w-48"
					/>
					<ClassPicker name="class" />
					<VersionPicker name="rows" />
				</div>
			</div>

			<hr />

			{items.isLoading ? (
				<div className="flex h-135 grow items-center justify-center">
					<Spinner className="icon-size-8" />
				</div>
			) : items.isError && !items.data ? (
				<div className="flex h-135 grow items-center justify-center text-red">
					Could not load trees. Please try again.
				</div>
			) : !items.data?.pages[0]?.items?.length ? (
				<div className="flex h-135 grow items-center justify-center text-blue-gray">
					No results found
				</div>
			) : (
				<ScrollArea
					containerClassName="max-h-135"
					contentClassName="grid items-start gap-3 p-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]"
				>
					{items.data?.pages.map(page => (
						<Fragment key={page.items[0]?.id ?? 'empty'}>
							{page.items.map(item => (
								<TreeGridItem
									key={item.id}
									item={item}
									href={`${pathname}?${withTrees(
										new URLSearchParams(window.location.search),
										Object.assign([...treeIds], { [idx]: item.id })
									)}`}
									onClick={closeDialog}
									label="Pick tree"
								/>
							))}
						</Fragment>
					))}
					{items.isFetchNextPageError && (
						<p className="col-span-full text-red">Could not load more trees.</p>
					)}
					<div
						ref={bottomRef}
						className={cls(
							'col-span-full flex h-16 items-center justify-center',
							{
								hidden: !items.hasNextPage || items.isFetchNextPageError
							}
						)}
					>
						<Spinner className="icon-size-8" />
					</div>
				</ScrollArea>
			)}
		</FormProvider>
	);
};

export default TreePickContent;
