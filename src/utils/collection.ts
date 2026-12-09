import { trimTrailingEmpty } from '#components/calculator/utils.ts';
import { type CollectionForm } from '#server/schemas.ts';
import { defaultGroupIds } from '#utils/classes.ts';

type CollectionGroups = CollectionForm['groups'];

export const hasGroupContent = (group: CollectionGroups[string]) =>
	!!group.notes?.trim() || group.trees.some(Boolean);

/** Initializes built-in groups for a new collection without overwriting supplied data. */
export const createCollectionGroups = (
	groups: CollectionGroups
): CollectionGroups =>
	Object.fromEntries(
		[
			...defaultGroupIds,
			...Object.keys(groups).filter(id => !defaultGroupIds.includes(id))
		].map((id, position) => [
			id,
			{ notes: null, trees: [], ...groups[id], position }
		])
	);

const getOrderedGroups = (groups: CollectionGroups) =>
	Object.entries(groups).toSorted(([a, first], [b, second]) => {
		const difference = first.position - second.position;
		return difference || (a < b ? -1 : a > b ? 1 : 0);
	});

export const getOrderedGroupIds = (groups: CollectionGroups) =>
	getOrderedGroups(groups).map(([id]) => id);

export const getNextGroupPosition = (groups: CollectionGroups) =>
	Math.max(-1, ...Object.values(groups).map(group => group.position)) + 1;

export const moveCollectionGroup = (
	groups: CollectionGroups,
	groupId: string,
	direction: -1 | 1
): CollectionGroups => {
	const entries = getOrderedGroups(groups);
	const index = entries.findIndex(([id]) => id === groupId);
	const target = index + direction;
	const first = entries[index];
	const second = entries[target];
	if (!first || !second) return groups;
	[entries[index], entries[target]] = [second, first];
	return Object.fromEntries(
		entries.map(([id, group], position) => [id, { ...group, position }])
	);
};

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
	const group = next[groupId] ?? {
		position: getNextGroupPosition(next),
		notes: null,
		trees: []
	};
	const trees = Array.from(
		{ length: Math.max(group.trees.length, tab + 1) },
		(_, i) => (i === tab ? treeId : (group.trees[i] ?? ''))
	);
	return { ...next, [groupId]: { ...group, trees } };
};
