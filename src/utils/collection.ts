/** Number of tab slots used by assigned trees of the given class (highest tab + 1). */
export const getClassTabCount = (
	assignedTrees: Record<string, string>,
	classId: number
) =>
	Object.keys(assignedTrees).reduce((max, key) => {
		const [cls, tab] = key.split(':').map(Number);
		return cls === classId && tab !== undefined && !Number.isNaN(tab)
			? Math.max(max, tab + 1)
			: max;
	}, 0);
