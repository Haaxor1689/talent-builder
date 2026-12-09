'use client';

import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';

import { updateUrl } from '#hooks/useSearchParams.ts';
import { BuildForm } from '#server/schemas.ts';

import { legacyTreeParams, withTrees } from './treesUrl';
import { bitPack } from './utils';

const UrlSync = ({
	values,
	treeIds
}: {
	values?: Partial<BuildForm>;
	treeIds: string[];
}) => {
	// Update points in URL
	const points = useWatch<BuildForm, 'points'>({ name: 'points' });
	const maxPoints = useWatch<BuildForm, 'maxPoints'>({ name: 'maxPoints' });
	const treesKey = treeIds.join(',');

	useEffect(() => {
		const defaults = BuildForm.parse(values ?? {});

		updateUrl(params => {
			// Migrate legacy tree params to the `trees` param
			if (
				legacyTreeParams.some(key => params.has(key)) ||
				params.has('trees')
			) {
				const trees = withTrees(params, treeIds);
				for (const key of [...legacyTreeParams, 'trees']) params.delete(key);
				const treeList = trees.get('trees');
				if (treeList !== null) params.set('trees', treeList);
			}

			// Remove old points and class params
			params.delete('c');
			params.delete('t');
			params.delete('class');
			params.delete('points');
			params.delete('rows');
			params.delete('maxPoints');

			const t = bitPack(points);
			if (t !== bitPack(defaults.points)) params.append('points', t);
			if (maxPoints !== defaults.maxPoints)
				params.append('maxPoints', maxPoints?.toString() ?? '');
		});
		// oxlint-disable-next-line eslint-plugin-react-hooks/exhaustive-deps
	}, [points, maxPoints, values, treesKey]);

	return null;
};

export default UrlSync;
