import { type InferSelectModel } from 'drizzle-orm';

import { type talentTree } from '#server/db/schema.ts';

const normalizeText = (value: string | null | undefined) =>
	(value ?? '')
		.replace(/[#>*_`~-]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

export const isRichTreeContent = (
	{
		notes,
		talents
	}: Pick<InferSelectModel<typeof talentTree>, 'notes' | 'talents'>,
	minLength = 5000
) => {
	const normalizedNotes = normalizeText(notes);
	const normalizedDescriptions = normalizeText(
		Object.values(talents)
			.map(entry => normalizeText(entry?.description))
			.filter(Boolean)
			.join(' ')
	);
	return (
		`${normalizedNotes} ${normalizedDescriptions}`.trim().length >= minLength
	);
};

export const isRichCollectionContent = (
	{ groups }: { groups: { trees: string[] }[] },
	requiredAssignedTrees = 9
) => {
	const filledUniqueTreeIds = new Set(
		groups.flatMap(g => g.trees).filter(id => id.length > 0)
	);

	return filledUniqueTreeIds.size >= requiredAssignedTrees;
};
