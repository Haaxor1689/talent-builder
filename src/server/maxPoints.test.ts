import assert from 'node:assert/strict';
import { test } from 'node:test';

import { remainingTalentPoints } from '#utils/talentPoints.ts';

import { BuildForm, CalculatorParams, CollectionForm } from './schemas.ts';

await test('unset limits follow rows, while explicit limits do not', () => {
	assert.equal(remainingTalentPoints(7, null, 10), 41);
	assert.equal(remainingTalentPoints(11, null, 10), 61);
	assert.equal(remainingTalentPoints(7, 60, 10), 50);
	assert.equal(remainingTalentPoints(11, 60, 10), 50);
	assert.equal(remainingTalentPoints(7, 0, 1), -1);
});

await test('build and collection limits default to null and accept zero', () => {
	for (const schema of [BuildForm, CollectionForm]) {
		assert.equal(schema.parse({}).maxPoints, null);
		assert.equal(schema.parse({ maxPoints: 0 }).maxPoints, 0);
		assert.equal(schema.parse({ maxPoints: 80 }).maxPoints, 80);
		assert.equal(schema.safeParse({ maxPoints: -1 }).success, false);
		assert.equal(schema.safeParse({ maxPoints: 1.5 }).success, false);
	}
});

await test('calculator URLs distinguish absent, null and explicit limits', () => {
	assert.equal(CalculatorParams.parse({}).maxPoints, undefined);
	assert.equal(CalculatorParams.parse({ maxPoints: '' }).maxPoints, null);
	assert.equal(CalculatorParams.parse({ maxPoints: null }).maxPoints, null);
	assert.equal(CalculatorParams.parse({ maxPoints: '0' }).maxPoints, 0);
	assert.equal(CalculatorParams.parse({ maxPoints: '80' }).maxPoints, 80);
	for (const maxPoints of ['-1', '1.5', 'oops']) {
		assert.equal(CalculatorParams.safeParse({ maxPoints }).success, false);
	}
});
