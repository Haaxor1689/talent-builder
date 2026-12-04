'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';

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
	const searchParams = useSearchParams();

	// Update points in URL
	const points = useWatch<BuildForm, 'points'>({ name: 'points' });
	const cls = useWatch<BuildForm, 'class'>({ name: 'class' });
	const rows = useWatch<BuildForm, 'rows'>({ name: 'rows' });
	const treesKey = treeIds.join(',');

	useEffect(() => {
		let params = new URLSearchParams(
			Object.fromEntries(searchParams.entries())
		);

		const defaults = BuildForm.parse(values ?? {});

		// Migrate legacy tree params to the `trees` param
		if (legacyTreeParams.some(key => params.has(key)) || params.has('trees'))
			params = withTrees(params, treeIds);

		// Remove old points and class params
		params.delete('c');
		params.delete('t');
		params.delete('class');
		params.delete('points');
		params.delete('rows');

		if (cls !== defaults.class) {
			params.append('class', cls.toString());
		}

		const t = bitPack(points);
		if (t !== bitPack(defaults.points)) {
			params.append('points', t);
		}

		if (rows !== defaults.rows) {
			params.append('rows', rows.toString());
		}

		window.history.replaceState(
			null,
			'',
			[
				location.origin,
				location.pathname,
				params.toString() === '' ? '' : `?${params.toString()}`
			].join('')
		);
		// oxlint-disable-next-line eslint-plugin-react-hooks/exhaustive-deps
	}, [points, cls, rows, values, treesKey]);

	return null;
};

export default UrlSync;
