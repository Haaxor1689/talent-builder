import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CalculatorParams } from '#server/schemas.ts';

import { resolveTreeIds, withTrees } from './treesUrl.ts';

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
