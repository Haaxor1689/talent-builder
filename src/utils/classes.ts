export type TalentGroupInfo = {
	id: string;
	name: string;
	slug?: string;
	icon: string;
	color?: string;
};

/** Creator of the built-in talent groups. */
export const BLIZZARD_USER_ID = '63ecb211-ef62-46a2-8688-06f4e999cfe0';

/**
 * Legacy class masks mapped to the slugs of the built-in talent groups.
 * The built-in groups use their slug as the id, so a slug is also a valid group id.
 */
const legacyClassMasks: Record<number, string> = {
	1: 'warrior',
	2: 'paladin',
	4: 'hunter',
	8: 'rogue',
	16: 'priest',
	32: 'death-knight',
	64: 'shaman',
	128: 'mage',
	256: 'warlock',
	1024: 'druid'
};

const defaultGroupIds = Object.values(legacyClassMasks);

/** Group id for a legacy class mask, empty when the mask is unknown or unset. */
export const maskToGroupId = (mask?: number | null) =>
	(mask ? legacyClassMasks[mask] : undefined) ?? '';

/** Normalizes a group id, slug or legacy numeric class mask to a group id. */
export const normalizeGroupId = (value: unknown): string => {
	if (typeof value !== 'string' && typeof value !== 'number') return '';
	const text = String(value).trim();
	return /^\d+$/.test(text) ? maskToGroupId(Number(text)) : text;
};

/** Group ids available in a collection; an empty selection means the built-in groups. */
export const getCollectionGroupIds = (selected?: readonly string[] | null) =>
	selected?.length ? [...selected] : defaultGroupIds;
