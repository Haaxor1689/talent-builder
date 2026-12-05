'use client';

import dedent from 'dedent';
import { BookOpenText } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
	FormProvider,
	useController,
	useForm,
	useWatch
} from 'react-hook-form';

import { useSession } from '#auth/client.ts';
import IconPicker from '#components/form/IconPicker.tsx';
import Input from '#components/form/Input.tsx';
import MaxPointsInput from '#components/form/MaxPointsInput.tsx';
import CollapsibleSection from '#components/styled/CollapsibleSection.tsx';
import Md from '#components/styled/Md.tsx';
import ScrollArea from '#components/styled/ScrollArea.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { type getCollectionTrees } from '#server/api/collection.ts';
import { type ServerFunctionReturn } from '#server/helpers.ts';
import { CollectionForm } from '#server/schemas.ts';
import { canEdit } from '#utils/auth.ts';
import { getCollectionGroupIds } from '#utils/classes.ts';
import { getGroupTabCount } from '#utils/collection.ts';
import { nullableInput, zodResolver } from '#utils/index.ts';

import CollectionNotes from './CollectionNotes';
import DeleteDialog from './DeleteDialog';
import SaveDialog from './SaveDialog';

const MIN_TABS = 3;

const collectionInstructionsText = dedent`
# Collection Basics

Collections group talent trees together. Edit the collection name and icon at the top of the page, and use the notes area to add context or instructions. Notes support Markdown formatting.

Set a maximum talent point limit for the collection's calculators, or leave it empty to use each calculator's row-based default.

# Adding Trees

Open the talent tree you want to add, select **Collections** in the top bar, then choose **Add** next to this collection. You can add trees to collections you have permission to edit.

Tree visibility is not enforced inside collections. You can add a private tree to a public collection, and anyone who can open the collection can view and use that tree. The tree stays hidden from the general talent tree search, so it can only be found through the collection.

# Organizing Trees

Drag a tree between the class tabs and the unassigned trees area to organize the collection. Each class tab links to a calculator for the trees assigned to that class. Empty tabs can be used to add more trees.

# Saving and Sharing

Use **Save collection** to set the collection's name, URL, and visibility. Public collections are listed in the collection search, while private collections are hidden from listings but can still be opened by anyone with the URL. Use the delete button to remove a collection you no longer need.
`;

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
	const maxPoints = useController({ name: 'maxPoints', control: form.control });
	const maxPointsValue = useWatch({ name: 'maxPoints', control: form.control });

	const assignedTrees = useWatch({
		name: 'assignedTrees',
		control: form.control
	});

	const { getGroup } = useTalentGroups();
	const groupIds = getCollectionGroupIds(defaultValues.groupIds);
	// Show one spare tab column to editors so another tree can be dropped in
	const tabCount = Math.max(
		MIN_TABS,
		...groupIds.map(
			groupId => getGroupTabCount(assignedTrees, groupId) + (editable ? 1 : 0)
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
				<MaxPointsInput
					value={maxPointsValue}
					onChange={maxPoints.field.onChange}
					placeholder="Default (based on rows)"
					disabled={!editable}
					className="w-56"
				/>
				<CollectionNotes editable={editable} />
			</div>

			{editable && (
				<CollapsibleSection
					title={
						<>
							<BookOpenText /> Instructions
						</>
					}
					storageKey="collection"
				>
					<Md text={collectionInstructionsText} />
				</CollapsibleSection>
			)}

			<h2 className="-mb-3 haax-color text-center md:text-left">
				Class trees:
			</h2>
			<ScrollArea
				containerClassName="haax-surface-0 min-w-0"
				contentClassName="grid gap-3 p-3 grid-cols-[max-content_repeat(var(--tabs),minmax(300px,1fr))]"
				contentStyle={{ '--tabs': tabCount } as React.CSSProperties}
			>
				{groupIds.flatMap(classId => {
					const classTrees = Array.from({ length: tabCount }, (_, tab) =>
						assigned.get(`${classId}:${tab}`)
					);
					const classInfo = getGroup(classId);
					const hasTrees = classTrees.some(Boolean);
					const calculatorContent = classInfo && (
						<>
							<SpellIcon icon={classInfo.icon} className="size-12" />
							<span style={{ color: classInfo.color ?? undefined }}>
								{classInfo.name}
							</span>
						</>
					);
					const calculatorLink = hasTrees ? (
						<Link
							key={`${classId}:calculator`}
							href={`/collections/${defaultValues.slug ?? defaultValues.id}/${classInfo?.slug ?? classId}`}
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
			</ScrollArea>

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
