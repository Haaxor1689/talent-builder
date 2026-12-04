import assert from 'node:assert/strict';
import { test } from 'node:test';

import { bitPack, unpackPoints } from './utils.ts';

await test('unpackPoints decodes packed points', () => {
	const points = [[1, 2, 3, 0, 5], [], [7, 7, 1]];
	assert.deepEqual(unpackPoints(bitPack(points)), [
		[1, 2, 3, 0, 5],
		[],
		[7, 7, 1, 0, 0]
	]);
});

await test('unpackPoints decodes the old digit format, including all zeros', () => {
	assert.deepEqual(unpackPoints('0123-45-'), [[0, 1, 2, 3], [4, 5], []]);
	assert.deepEqual(unpackPoints('000-000-000'), [
		[0, 0, 0],
		[0, 0, 0],
		[0, 0, 0]
	]);
});

await test('unpackPoints treats empty input as three empty trees', () => {
	assert.deepEqual(unpackPoints(''), [[], [], []]);
	assert.deepEqual(unpackPoints('--'), [[], [], []]);
});
