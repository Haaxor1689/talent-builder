import { trimTrailingEmpty } from '#components/calculator/utils.ts';
import { type CollectionForm } from '#server/schemas.ts';

type CollectionGroups = CollectionForm['groups'];

/** Number of tab slots used by assigned trees of the given group (highest tab + 1). */
export const getGroupTabCount = (groups: CollectionGroups, groupId: string) =>
	trimTrailingEmpty(groups[groupId]?.trees ?? []).length;

/** Clears the tree from every tab it is assigned to. */
export const unassignTree = (
	groups: CollectionGroups,
	treeId: string
): CollectionGroups =>
	Object.fromEntries(
		Object.entries(groups).map(([groupId, group]) => [
			groupId,
			{
				...group,
				trees: trimTrailingEmpty(
					group.trees.map(id => (id === treeId ? '' : id))
				)
			}
		])
	);

/** Moves the tree to the given group tab, replacing any tree already there. */
export const assignTree = (
	groups: CollectionGroups,
	groupId: string,
	tab: number,
	treeId: string
): CollectionGroups => {
	const next = unassignTree(groups, treeId);
	const group = next[groupId] ?? { notes: null, trees: [] };
	const trees = Array.from(
		{ length: Math.max(group.trees.length, tab + 1) },
		(_, i) => (i === tab ? treeId : (group.trees[i] ?? ''))
	);
	return { ...next, [groupId]: { ...group, trees } };
};
