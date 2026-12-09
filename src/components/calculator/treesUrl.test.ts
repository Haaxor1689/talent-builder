import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CalculatorParams } from '#server/schemas.ts';

import { clearTree, resolveTreeIds, withTrees } from './treesUrl.ts';
import { bitPack } from './utils.ts';

await test('an explicitly empty tree list clears saved-build trees', () => {
	const params = withTrees(new URLSearchParams(), []);
	const override = CalculatorParams.parse(Object.fromEntries(params)).trees;

	assert.equal(params.get('trees'), '');
	assert.deepEqual(resolveTreeIds(override, ['first', 'second']), []);
});

await test('tree overrides retain saved-build fallback for unspecified slots', () => {
	assert.deepEqual(resolveTreeIds(undefined, ['first']), ['first']);
	assert.deepEqual(resolveTreeIds(['replacement'], ['first', 'second']), [
		'replacement',
		'second'
	]);
});

await test('clearing a tree preserves other slots and removes its points', () => {
	const { ids, points } = clearTree(
		['first', 'second', 'third'],
		[[1], [2], [3]],
		1
	);
	assert.deepEqual(ids, ['first', '', 'third']);
	assert.deepEqual(points, [[1], [], [3]]);
	const params = withTrees(
		new URLSearchParams('t0=old&other=keep'),
		ids,
		points
	);
	assert.equal(params.get('trees'), 'first,,third');
	assert.equal(params.get('points'), bitPack([[1], [], [3]]));
	assert.equal(params.get('t0'), null);
	assert.equal(params.get('other'), 'keep');

	assert.deepEqual(clearTree(['first', 'second'], [[1], [2]], 1), {
		ids: ['first'],
		points: [[1]]
	});
});
