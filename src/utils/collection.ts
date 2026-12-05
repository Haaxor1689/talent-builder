/** Number of tab slots used by assigned trees of the given group (highest tab + 1). */
export const getGroupTabCount = (
	assignedTrees: Record<string, string>,
	groupId: string
) =>
	Object.keys(assignedTrees).reduce((max, key) => {
		const separator = key.lastIndexOf(':');
		const tab = Number(key.slice(separator + 1));
		return key.slice(0, separator) === groupId && !Number.isNaN(tab)
			? Math.max(max, tab + 1)
			: max;
	}, 0);
