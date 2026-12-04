'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { useSession } from '#auth/client.ts';
import IconPicker from '#components/form/IconPicker.tsx';
import Input from '#components/form/Input.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import { type getCollectionTrees } from '#server/api/collection.ts';
import { type ServerFunctionReturn } from '#server/helpers.ts';
import { CollectionForm } from '#server/schemas.ts';
import { canEdit } from '#utils/auth.ts';
import { getClassTabCount } from '#utils/collection.ts';
import {
	classMask,
	maskToClass,
	nullableInput,
	zodResolver
} from '#utils/index.ts';

import CollectionNotes from './CollectionNotes';
import DeleteDialog from './DeleteDialog';
import SaveDialog from './SaveDialog';

const MIN_TABS = 3;

type Props = {
	defaultValues: CollectionForm;
	trees: ServerFunctionReturn<typeof getCollectionTrees>;
};

const CollectionPage = ({ defaultValues, trees }: Props) => {
	const session = useSession().data;
	const editable = session ? canEdit(session.user, defaultValues) : false;
	const [dragging, setDragging] = useState(false);

	const form = useForm({
		defaultValues,
		resolver: zodResolver(CollectionForm)
	});

	const assignedTrees = useWatch({
		name: 'assignedTrees',
		control: form.control
	});

	const classOrder = Object.keys(classMask).map(Number);
	// Show one spare tab column to editors so another tree can be dropped in
	const tabCount = Math.max(
		MIN_TABS,
		...classOrder.map(
			classId => getClassTabCount(assignedTrees, classId) + (editable ? 1 : 0)
		)
	);
	const assigned = new Map(
		Object.entries(assignedTrees).map(([key, treeId]) => [
			key,
			trees.find(r => r.id === treeId)
		])
	);
	const assignedIds = new Set(Object.values(assignedTrees));
	const unassigned = trees.filter(r => !assignedIds.has(r.id));

	return (
		<FormProvider {...form}>
			<div className="haax-surface-3 flex-col">
				<div className="flex flex-wrap items-center justify-center gap-2">
					<IconPicker name="icon" disabled={!editable} />
					<Input
						placeholder="No tree name..."
						{...form.register('name', nullableInput)}
						disabled={!editable}
						className="min-w-64 shrink grow [&_input]:text-3xl"
					/>
					{defaultValues.createdBy && (
						<div className="flex grow items-center gap-1.5">
							<span className="mr-2">by</span>
							<TextButton
								icon={<UserAvatar image={defaultValues.createdBy.image} />}
								type="link"
								href={`/profile/${defaultValues.createdById}`}
								className="p-0!"
							>
								<UserRoleText role={defaultValues.createdBy.role}>
									{defaultValues.createdBy.name}
								</UserRoleText>
							</TextButton>
						</div>
					)}
					{editable && (
						<>
							<SaveDialog />
							<DeleteDialog />
						</>
					)}
				</div>
				<hr />
				<CollectionNotes editable={editable} />
			</div>

			<h2 className="-mb-3 haax-color text-center md:text-left">
				Class trees:
			</h2>
			<div
				className="haax-surface-3 grid gap-3 md:grid-cols-[auto_repeat(var(--tabs),1fr)]"
				style={{ '--tabs': tabCount } as React.CSSProperties}
			>
				{classOrder.flatMap(classId => {
					const classTrees = Array.from({ length: tabCount }, (_, tab) =>
						assigned.get(`${classId}:${tab}`)
					);
					const classInfo = maskToClass(classId);
					const hasTrees = classTrees.some(Boolean);
					const calculatorContent = classInfo && (
						<>
							<SpellIcon icon={classInfo.icon} className="size-12" />
							<span style={{ color: classInfo.color }}>{classInfo.name}</span>
						</>
					);
					const calculatorLink = hasTrees ? (
						<Link
							key={`${classId}:calculator`}
							href={`/collections/${defaultValues.slug ?? defaultValues.id}/${classInfo?.name.toLocaleLowerCase().replaceAll(' ', '-')}`}
							title={`Open ${classInfo?.name ?? classId} talent calculator`}
							className="flex flex-col items-center justify-center gap-1 p-4 pb-2 hocus:haax-highlight"
						>
							{calculatorContent}
						</Link>
					) : (
						<div
							key={`${classId}:calculator`}
							aria-disabled
							title={`No ${classInfo?.name ?? classId} trees assigned`}
							className="flex cursor-not-allowed flex-col items-center justify-center gap-1 p-4 pb-2 opacity-40 grayscale"
						>
							{calculatorContent}
						</div>
					);
					return [
						calculatorLink,
						...classTrees.map((tree, tab) => (
							<div
								key={`${classId}:${tab}`}
								onDragOver={e => {
									if (!editable) return;
									e.preventDefault();
								}}
								onDrop={e => {
									if (!editable || !dragging) return;
									e.preventDefault();
									const treeId = e.dataTransfer.getData('text/plain');

									const newAssignedTrees = { ...assignedTrees };
									const key = Object.entries(assignedTrees).find(
										([_, id]) => id === treeId
									)?.[0];
									if (key) delete newAssignedTrees[key];

									form.setValue('assignedTrees', {
										...newAssignedTrees,
										[`${classId}:${tab}`]: treeId
									});
									setDragging(false);
								}}
								className="relative inline min-h-20 items-center"
							>
								{!tree ? (
									<div className="flex h-full items-center justify-center text-center text-sm text-blue-gray">
										No {classInfo?.name ?? classId} tab {tab + 1} tree
									</div>
								) : (
									<TreeGridItem
										item={tree}
										href={`/trees/${tree.slug ?? tree.id}`}
										label={`Open ${classInfo?.name ?? classId} tab ${tab + 1}`}
										hideTooltip={!!dragging}
										onDragStart={e => {
											e.stopPropagation();
											if (!editable || !tree) {
												e.preventDefault();
												return;
											}

											setDragging(true);
											e.dataTransfer.setData('text/plain', tree.id);
											e.dataTransfer.setDragImage(e.currentTarget, 0, 0);
											window.addEventListener(
												'dragend',
												() => setDragging(false),
												{ once: true }
											);
										}}
									/>
								)}
								{dragging && (
									<div className="pointer-events-none absolute inset-0 border-2 border-dashed border-blue-gray/50" />
								)}
							</div>
						))
					];
				})}
			</div>

			<h2 className="-mb-3 haax-color text-center md:text-left">
				Other trees in this collection:
			</h2>
			<div
				onDragOver={e => {
					if (!editable) return;
					e.preventDefault();
				}}
				onDrop={e => {
					if (!editable || !dragging) return;
					e.preventDefault();
					setDragging(false);
					const treeId = e.dataTransfer.getData('text/plain');
					const key = Object.entries(assignedTrees).find(
						([_, id]) => id === treeId
					)?.[0];
					if (!key) return;
					const newAssignedTrees = { ...assignedTrees };
					delete newAssignedTrees[key];
					form.setValue('assignedTrees', newAssignedTrees);
				}}
				className="haax-surface-3 grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] items-start"
			>
				{unassigned.length ? (
					unassigned.map(tree =>
						tree ? (
							<TreeGridItem
								key={tree.id}
								item={tree}
								href={`/trees/${tree.id}`}
								hideTooltip={!!dragging}
								onDragStart={e => {
									e.stopPropagation();
									if (!editable || !tree) {
										e.preventDefault();
										return;
									}

									setDragging(true);
									e.dataTransfer.setData('text/plain', tree.id);
									e.dataTransfer.setDragImage(e.currentTarget, 0, 0);
									window.addEventListener('dragend', () => setDragging(false), {
										once: true
									});
								}}
							/>
						) : null
					)
				) : (
					<p className="col-span-3 my-6 text-center text-blue-gray">
						No unassigned trees in this collection
					</p>
				)}
				{dragging && (
					<div className="pointer-events-none absolute inset-0 border-2 border-dashed border-blue-gray/50" />
				)}
			</div>
		</FormProvider>
	);
};

export default CollectionPage;
