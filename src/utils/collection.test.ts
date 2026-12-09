import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CollectionForm } from '#server/schemas.ts';
import { defaultGroupIds } from '#utils/classes.ts';

import {
	assignTree,
	createCollectionGroups,
	getGroupTabCount,
	getOrderedGroupIds,
	hasGroupContent,
	moveCollectionGroup,
	unassignTree
} from './collection';

await test('group content includes notes or an assigned tree, but not blank slots', () => {
	assert.equal(
		hasGroupContent({ position: 0, notes: '  ', trees: ['', ''] }),
		false
	);
	assert.equal(
		hasGroupContent({ position: 0, notes: 'Notes', trees: [] }),
		true
	);
	assert.equal(
		hasGroupContent({ position: 0, notes: null, trees: ['', 'tree'] }),
		true
	);
});

await test('new collection groups include empty defaults without replacing supplied groups', () => {
	const supplied = { position: 0, notes: 'Notes', trees: ['tree'] };
	const groups = createCollectionGroups({ mage: supplied, custom: supplied });

	assert.deepEqual(getOrderedGroupIds(groups), [...defaultGroupIds, 'custom']);
	assert.deepEqual(groups.warrior, { position: 0, notes: null, trees: [] });
	assert.deepEqual(groups.mage, { ...supplied, position: 7 });
	assert.deepEqual(groups.custom, { ...supplied, position: 10 });
});

await test('reordering persists positions and preserves group data', () => {
	const groups = CollectionForm.parse({
		groups: {
			mage: { position: 1, notes: 'Mage', trees: ['tree'] },
			warrior: { position: 0 }
		}
	}).groups;
	const moved = moveCollectionGroup(groups, 'mage', -1);

	assert.deepEqual(getOrderedGroupIds(moved), ['mage', 'warrior']);
	assert.equal(moved.mage?.position, 0);
	assert.equal(moved.warrior?.position, 1);
	assert.deepEqual(moved.mage?.trees, ['tree']);
	assert.equal(moved.mage?.notes, 'Mage');
	assert.deepEqual(
		getOrderedGroupIds(CollectionForm.parse({ groups: moved }).groups),
		['mage', 'warrior']
	);
	assert.equal(moveCollectionGroup(moved, 'mage', -1), moved);
});

await test('an existing empty group selection stays empty during validation', () => {
	assert.deepEqual(CollectionForm.parse({ groups: {} }).groups, {});
});

await test('assigning a tree pads skipped tabs and moves it from its old tab', () => {
	const groups = {
		mage: { position: 0, notes: 'Mage notes', trees: ['a', 'b'] }
	};

	const assigned = assignTree(groups, 'priest', 2, 'b');
	assert.deepEqual(assigned, {
		mage: { position: 0, notes: 'Mage notes', trees: ['a'] },
		priest: { position: 1, notes: null, trees: ['', '', 'b'] }
	});
	assert.equal(getGroupTabCount(assigned, 'priest'), 3);
	assert.equal(getGroupTabCount(assigned, 'druid'), 0);
});

await test('unassigning a tree keeps gaps before remaining tabs', () => {
	const groups = { mage: { position: 0, notes: null, trees: ['a', 'b', 'c'] } };

	assert.deepEqual(unassignTree(groups, 'b').mage?.trees, ['a', '', 'c']);
	assert.deepEqual(unassignTree(groups, 'c').mage?.trees, ['a', 'b']);
});

await test('newly assigned groups follow existing sparse positions', () => {
	const groups = {
		mage: { position: 7, notes: null, trees: [] }
	};
	const assigned = assignTree(groups, 'priest', 0, 'tree');
	assert.equal(assigned.priest?.position, 8);
	assert.deepEqual(getOrderedGroupIds(assigned), ['mage', 'priest']);
});

await test('group details survive form validation and tree assignment', () => {
	const group = {
		id: 'mage',
		name: 'Mage',
		slug: 'mage',
		icon: 'mage-icon',
		color: null
	};
	const values = CollectionForm.parse({
		groups: { mage: { group, notes: null, trees: [] } }
	});

	assert.deepEqual(values.groups.mage?.group, group);
	assert.deepEqual(assignTree(values.groups, 'mage', 0, 'tree').mage, {
		group,
		position: 0,
		notes: null,
		trees: ['tree']
	});
});
