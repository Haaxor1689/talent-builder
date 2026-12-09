import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CalculatorParams } from '#server/schemas.ts';

import { maskToGroupId, normalizeGroupId } from './classes';

await test('legacy class masks map to built-in group slugs', () => {
	assert.equal(maskToGroupId(1), 'warrior');
	assert.equal(maskToGroupId(32), 'death-knight');
	assert.equal(maskToGroupId(1024), 'druid');
	assert.equal(maskToGroupId(0), '');
	assert.equal(maskToGroupId(512), '');
});

await test('group ids accept legacy numeric values and plain ids', () => {
	assert.equal(normalizeGroupId('64'), 'shaman');
	assert.equal(normalizeGroupId(8), 'rogue');
	assert.equal(normalizeGroupId('0'), '');
	assert.equal(normalizeGroupId('mage'), 'mage');
	assert.equal(normalizeGroupId(undefined), '');
});

await test('calculator params ignore obsolete class and rows filters', () => {
	const params = CalculatorParams.parse({
		c: '2',
		class: '4',
		rows: 'invalid'
	});
	assert.equal('class' in params, false);
	assert.equal('rows' in params, false);
});
