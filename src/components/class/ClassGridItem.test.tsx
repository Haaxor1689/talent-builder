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
