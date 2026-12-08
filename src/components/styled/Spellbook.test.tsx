import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { Talent } from '#server/schemas.ts';

import Spellbook from './Spellbook';

await test('spellbook displays spells without interactive controls in read-only mode', () => {
	const html = renderToStaticMarkup(
		<Spellbook
			spells={[Talent.parse({ name: 'Fireball', description: 'Fire damage' })]}
			rows={7}
		/>
	);
	assert.match(html, /Fireball/);
	assert.match(html, /Fire damage/);
	assert.match(html, /group-hover\/spell:block/);
	assert.equal((html.match(/<button/g) ?? []).length, 1);
	assert.doesNotMatch(html, />Select<\/button>/);
	assert.doesNotMatch(html, /Add new spell/);
});

await test('editable spellbook offers spell selection', () => {
	const html = renderToStaticMarkup(
		<Spellbook
			spells={[Talent.parse({ name: 'Fireball' })]}
			rows={7}
			onSelect={() => {}}
		/>
	);
	assert.equal((html.match(/<button/g) ?? []).length, 1);
});

await test('spellbook fills at least seven rows without adding stored spells', () => {
	for (const [rows, count, expected] of [
		[1, 0, 7],
		[9, 3, 9],
		[7, 16, 16]
	] as const) {
		const spells = Array.from({ length: count }, () => Talent.parse({}));
		const html = renderToStaticMarkup(
			<Spellbook spells={spells} rows={rows} />
		);
		assert.equal((html.match(/alt="frame"/g) ?? []).length, expected);
		assert.equal(
			(html.match(/aria-hidden="true" class="hidden md:block"/g) ?? []).length,
			expected - count
		);
		assert.equal(spells.length, count);
	}
});
