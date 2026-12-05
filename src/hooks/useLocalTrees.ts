'use client';

import { useEffect, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';

import { TalentForm } from '#server/schemas.ts';

export const parseLocalTrees = (v: string) => {
	const val = JSON.parse(v) as unknown;
	if (!val || typeof val !== 'object') return {};
	return Object.fromEntries(
		Object.values(val)
			.map(v => {
				if (!v || typeof v !== 'object') return undefined;
				// Trees saved before groups stored a numeric `class` mask
				const { class: legacyClass, ...rest } = v as Record<string, unknown>;
				const parsed = TalentForm.safeParse(
					'groupId' in rest || legacyClass === undefined
						? v
						: { ...rest, groupId: legacyClass }
				);
				if (!parsed.success) return undefined;
				return [parsed.data.id, parsed.data] as const;
			})
			.filter(v => v !== undefined)
	);
};

const useLocalTrees = () => {
	const [isLoaded, setIsLoaded] = useState(false);
	const [localTrees, setLocalTrees] = useLocalStorage(
		'saved-specs',
		{},
		{
			deserializer: parseLocalTrees,
			serializer: JSON.stringify,
			initializeWithValue: false
		}
	);
	useEffect(() => {
		setIsLoaded(true);
	}, []);
	return {
		localTrees,
		isLoaded,
		upsertTree: (tree: TalentForm) =>
			setLocalTrees(trees => ({
				...trees,
				[tree.id]: {
					...tree,
					createdById: null,
					createdBy: null,
					createdAt: tree.createdAt ?? new Date(),
					updatedAt: new Date()
				}
			})),
		deleteTree: (id: string) =>
			setLocalTrees(trees => {
				const { [id]: _, ...newTrees } = trees ?? {};
				return newTrees;
			})
	};
};

export default useLocalTrees;
