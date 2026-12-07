import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assignTree, getGroupTabCount, unassignTree } from './collection';

await test('assigning a tree pads skipped tabs and moves it from its old tab', () => {
	const groups = {
		mage: { notes: 'Mage notes', trees: ['a', 'b'] }
	};

	const assigned = assignTree(groups, 'priest', 2, 'b');
	assert.deepEqual(assigned, {
		mage: { notes: 'Mage notes', trees: ['a'] },
		priest: { notes: null, trees: ['', '', 'b'] }
	});
	assert.equal(getGroupTabCount(assigned, 'priest'), 3);
	assert.equal(getGroupTabCount(assigned, 'druid'), 0);
});

await test('unassigning a tree keeps gaps before remaining tabs', () => {
	const groups = { mage: { notes: null, trees: ['a', 'b', 'c'] } };

	assert.deepEqual(unassignTree(groups, 'b').mage?.trees, ['a', '', 'c']);
	assert.deepEqual(unassignTree(groups, 'c').mage?.trees, ['a', 'b']);
});
