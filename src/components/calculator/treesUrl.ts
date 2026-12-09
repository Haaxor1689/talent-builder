import { bitPack, trimTrailingEmpty } from './utils';

export const legacyTreeParams = ['t0', 't1', 't2'];

/** Writes the tree list (and optionally points) into calculator search params, dropping legacy tree params. */
export const withTrees = (
	searchParams: URLSearchParams,
	ids: (string | undefined)[],
	points?: number[][]
) => {
	const params = new URLSearchParams(searchParams);
	for (const key of legacyTreeParams) params.delete(key);

	const list = trimTrailingEmpty(Array.from(ids, id => id ?? ''));
	params.set('trees', list.join(','));

	if (points) params.set('points', bitPack(points));
	return params;
};

export const resolveTreeIds = (
	overrides: (string | undefined)[] | undefined,
	defaults: string[]
) => {
	if (overrides === undefined) return defaults;
	if (overrides.length === 0) return [];

	return Array.from(
		{ length: Math.max(overrides.length, defaults.length) },
		(_, i) => overrides[i] ?? defaults[i] ?? ''
	);
};

const trimTrees = (ids: string[], points: number[][]) => {
	const nextIds = trimTrailingEmpty(ids);
	return { ids: nextIds, points: points.slice(0, nextIds.length) };
};

/** Swaps two slots, then drops empty slots that ended up at the end. */
export const swapTrees = (
	ids: string[],
	points: number[][],
	a: number,
	b: number
) => {
	const nextIds = [...ids];
	const nextPoints = ids.map((_, i) => points[i] ?? []);
	[nextIds[a], nextIds[b]] = [nextIds[b] ?? '', nextIds[a] ?? ''];
	[nextPoints[a], nextPoints[b]] = [nextPoints[b] ?? [], nextPoints[a] ?? []];
	return trimTrees(nextIds, nextPoints);
};

/** Empties a slot, then drops empty slots that ended up at the end. */
export const clearTree = (ids: string[], points: number[][], idx: number) =>
	trimTrees(
		ids.map((id, i) => (i === idx ? '' : id)),
		ids.map((_, i) => (i === idx ? [] : (points[i] ?? [])))
	);
