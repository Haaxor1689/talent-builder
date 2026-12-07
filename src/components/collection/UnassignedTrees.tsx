import { type Dispatch, type SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';

import TreeGridItem from '#components/styled/TreeGridItem.tsx';
import { type CollectionForm, type TalentForm } from '#server/schemas.ts';
import { unassignTree } from '#utils/collection.ts';

type Props = {
	groups: CollectionForm['groups'];
	trees: TalentForm[];
	editable: boolean;
	dragging: boolean;
	setDragging: Dispatch<SetStateAction<boolean>>;
};

const UnassignedTrees = ({
	groups,
	trees,
	editable,
	dragging,
	setDragging
}: Props) => {
	const form = useFormContext<CollectionForm>();
	const assignedIds = new Set(
		Object.values(groups).flatMap(group => group.trees)
	);
	const unassigned = trees.filter(tree => !assignedIds.has(tree.id));
	return (
		<>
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
					if (!assignedIds.has(treeId)) return;
					form.setValue('groups', unassignTree(groups, treeId), {
						shouldDirty: true
					});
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
		</>
	);
};

export default UnassignedTrees;
