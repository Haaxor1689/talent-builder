import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { TalentGroupForm } from '#server/schemas.ts';

// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));

const { default: ClassGridItem } = await import('./ClassGridItem');

await test('class links filter trees by the class ID, not its slug', () => {
	const item = TalentGroupForm.parse({
		id: 'custom&id',
		slug: 'custom-class',
		name: 'Custom class'
	});

	const html = renderToStaticMarkup(<ClassGridItem item={item} />);

	assert.match(html, /href="\/trees\?class=custom%26id"/);
});

await test('class items accept an optional action and render picker buttons', () => {
	const item = TalentGroupForm.parse({ id: 'class', name: 'Custom class' });
	const listing = renderToStaticMarkup(
		<ClassGridItem item={item} action={<span>Custom action</span>} />
	);
	const picker = renderToStaticMarkup(
		<ClassGridItem item={item} selected onPick={() => {}} />
	);
	assert.match(listing, /Custom action/);
	assert.match(listing, /href="\/trees\?class=class"/);
	assert.match(picker, /aria-pressed="true"/);
	assert.doesNotMatch(picker, /href="\/trees/);
});
