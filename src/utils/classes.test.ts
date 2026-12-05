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

await test('calculator params convert legacy class params', () => {
	assert.equal(CalculatorParams.parse({ c: '2' }).class, 'paladin');
	assert.equal(CalculatorParams.parse({ class: '4' }).class, 'hunter');
	assert.equal(CalculatorParams.parse({ class: 'priest' }).class, 'priest');
	assert.equal(CalculatorParams.parse({}).class, undefined);
});
