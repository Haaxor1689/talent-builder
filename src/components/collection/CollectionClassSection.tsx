import cls from 'classnames';
import { ArrowLeft, ArrowRight, Calculator, Trash2 } from 'lucide-react';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { useFormContext } from 'react-hook-form';

import Dialog, { closeDialog } from '#components/styled/Dialog.tsx';
import NotesEditor from '#components/styled/NotesEditor.tsx';
import ScrollArea from '#components/styled/ScrollArea.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import { type CollectionForm, type TalentForm } from '#server/schemas.ts';
import { styleColor } from '#utils/classes.ts';
import {
	assignTree,
	getNextGroupPosition,
	getGroupTabCount,
	getOrderedGroupIds,
	hasGroupContent,
	moveCollectionGroup
} from '#utils/collection.ts';

import AddClassDialog from './AddClassDialog';

const MIN_TABS = 3;
type Props = {
	defaultValues: CollectionForm;
	groups: CollectionForm['groups'];
	trees: TalentForm[];
	editable: boolean;
	dragging: boolean;
	setDragging: Dispatch<SetStateAction<boolean>>;
};

const CollectionClassSection = ({
	defaultValues,
	groups,
	trees,
	editable,
	dragging,
	setDragging
}: Props) => {
	const form = useFormContext<CollectionForm>();
	const [activeGroupId, setActiveGroupId] = useState<string | null>(
		() =>
			getOrderedGroupIds(defaultValues.groups).find(id => {
				const group = defaultValues.groups[id];
				return group && hasGroupContent(group);
			}) ?? null
	);
	const groupIds = getOrderedGroupIds(groups);
	const visibleGroupIds = editable
		? groupIds
		: groupIds.filter(id => {
				const group = groups[id];
				return group && hasGroupContent(group);
			});
	const activeGroup =
		activeGroupId && visibleGroupIds.includes(activeGroupId)
			? groups[activeGroupId]
			: undefined;
	const groupIndex = activeGroupId ? groupIds.indexOf(activeGroupId) : -1;
	return (
		<>
			<h2 className="-mb-3 haax-color text-center md:text-left">
				Class trees:
			</h2>
			<div>
				<ScrollArea contentClassName="flex w-max min-w-full flex-row items-center justify-evenly gap-2">
					{visibleGroupIds.map(id => {
						const group = groups[id];
						if (!group) return null;
						return (
							<div
								key={id}
								className="haax-surface-0 flex items-center border-b-0"
							>
								<TextButton
									icon={
										<SpellIcon
											icon={group.group?.icon}
											showDefault
											className="size-12"
										/>
									}
									onClick={() =>
										setActiveGroupId(current => (current === id ? null : id))
									}
									className={cls(
										'items-center gap-2 p-5 text-2xl md:max-w-42 md:flex-col md:gap-1 md:text-center',
										!group.trees.some(Boolean) && 'opacity-40 grayscale'
									)}
								>
									<span style={styleColor(group.group?.color)}>
										{group.group?.name ?? id}
									</span>
								</TextButton>
							</div>
						);
					})}
					{editable && (
						<AddClassDialog
							existingIds={groupIds}
							onAdd={group => {
								form.setValue(
									'groups',
									{
										...groups,
										[group.id]: {
											position: getNextGroupPosition(groups),
											notes: null,
											trees: [],
											group
										}
									},
									{ shouldDirty: true }
								);
								setActiveGroupId(group.id);
							}}
						/>
					)}
				</ScrollArea>

				{activeGroup && activeGroupId && (
					<div id="collection-class-panel" className="haax-surface-0 min-w-0">
						<div className="flex min-h-10 flex-wrap items-center gap-2 p-3">
							<div
								className="flex items-center gap-2 h2 text-blue-gray"
								style={styleColor(activeGroup.group?.color)}
							>
								<SpellIcon
									icon={activeGroup.group?.icon}
									showDefault
									className="size-12"
								/>
								{activeGroup.group?.name}
							</div>
							{editable && (
								<>
									<TextButton
										icon={<ArrowLeft />}
										title={`Move ${activeGroup.group?.name ?? activeGroupId} left`}
										disabled={groupIndex === 0}
										onClick={() =>
											form.setValue(
												'groups',
												moveCollectionGroup(groups, activeGroupId, -1),
												{ shouldDirty: true }
											)
										}
									/>
									<TextButton
										icon={<ArrowRight />}
										title={`Move ${activeGroup.group?.name ?? activeGroupId} right`}
										disabled={groupIndex === groupIds.length - 1}
										onClick={() =>
											form.setValue(
												'groups',
												moveCollectionGroup(groups, activeGroupId, 1),
												{ shouldDirty: true }
											)
										}
									/>
									<Dialog
										trigger={open => (
											<TextButton
												icon={<Trash2 />}
												title={`Remove ${activeGroup.group?.name ?? activeGroupId}`}
												onClick={open}
												className="text-red"
											/>
										)}
									>
										<h3 className="haax-color">Remove class?</h3>
										<hr />
										<p>
											Its notes will be removed and its trees will become
											unassigned when you save the collection.
										</p>
										<TextButton
											icon={<Trash2 />}
											className="text-red"
											onClick={event => {
												const next = { ...groups };
												delete next[activeGroupId];
												closeDialog(event);
												form.setValue('groups', next, { shouldDirty: true });
												setActiveGroupId(null);
											}}
										>
											Remove class
										</TextButton>
									</Dialog>
								</>
							)}
							<div className="grow" />
							{defaultValues.groups[activeGroupId] ? (
								<TextButton
									type="link"
									href={`/collections/${defaultValues.slug ?? defaultValues.id}/${activeGroup.group?.slug ?? activeGroupId}`}
									icon={<Calculator />}
								>
									Open calculator
								</TextButton>
							) : (
								<button
									type="button"
									disabled
									title="Save the collection before opening this calculator"
									className="flex items-center gap-1 p-2 text-gray"
								>
									<Calculator />
									Open calculator
								</button>
							)}
						</div>
						<hr />
						<div className="relative">
							<NotesEditor
								key={activeGroupId}
								value={activeGroup.notes}
								onChange={notes =>
									form.setValue(
										'groups',
										{ ...groups, [activeGroupId]: { ...activeGroup, notes } },
										{ shouldDirty: true }
									)
								}
								editable={editable}
								emptyText="*This class contains no notes.*"
							/>
						</div>
						<hr />
						<ScrollArea contentClassName="flex min-w-max gap-3 p-3">
							{Array.from(
								{
									length: Math.max(
										MIN_TABS,
										getGroupTabCount(groups, activeGroupId) + (editable ? 1 : 0)
									)
								},
								(_, tab) => {
									const treeId = activeGroup.trees[tab];
									const tree = treeId
										? trees.find(item => item.id === treeId)
										: undefined;
									return (
										<div
											key={tab}
											onDragOver={event => {
												if (editable && dragging) event.preventDefault();
											}}
											onDrop={event => {
												if (!editable || !dragging) return;
												event.preventDefault();
												const droppedId =
													event.dataTransfer.getData('text/plain');
												if (trees.some(item => item.id === droppedId))
													form.setValue(
														'groups',
														assignTree(groups, activeGroupId, tab, droppedId),
														{ shouldDirty: true }
													);
												setDragging(false);
											}}
											className="relative flex min-h-20 w-80 shrink-0 items-center"
										>
											{tree ? (
												<TreeGridItem
													item={tree}
													href={`/trees/${tree.slug ?? tree.id}`}
													label={`Open ${activeGroup.group?.name ?? activeGroupId} tab ${tab + 1}`}
													hideTooltip={dragging}
													hideExtra
													onDragStart={event => {
														event.stopPropagation();
														if (!editable) {
															event.preventDefault();
															return;
														}
														setDragging(true);
														event.dataTransfer.setData('text/plain', tree.id);
														event.dataTransfer.setDragImage(
															event.currentTarget,
															0,
															0
														);
														window.addEventListener(
															'dragend',
															() => setDragging(false),
															{ once: true }
														);
													}}
												/>
											) : (
												<div className="w-full text-center text-sm text-blue-gray">
													No {activeGroup.group?.name ?? activeGroupId} tab{' '}
													{tab + 1} tree
												</div>
											)}
											{dragging && (
												<div className="pointer-events-none absolute inset-0 border-2 border-dashed border-blue-gray/50" />
											)}
										</div>
									);
								}
							)}
						</ScrollArea>
					</div>
				)}
			</div>
		</>
	);
};

export default CollectionClassSection;
