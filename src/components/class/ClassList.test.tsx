import assert from 'node:assert/strict';
import { test } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';

import { TalentGroupForm } from '#server/schemas.ts';

// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));

const { default: ClassList } = await import('./ClassList');

await test('picker renders all loaded pages as selectable classes', () => {
	const filters = { name: '', from: '' };
	const queryClient = new QueryClient();
	queryClient.setQueryData(['talent-group-items', filters], {
		pages: [
			{
				items: [
					{
						...TalentGroupForm.parse({ id: 'a', name: 'Arcane' }),
						editable: false
					}
				],
				nextCursor: 1
			},
			{
				items: [
					{
						...TalentGroupForm.parse({
							id: 'b',
							slug: 'warrior',
							name: 'Warrior'
						}),
						editable: true
					}
				]
			}
		],
		pageParams: [0, 1]
	});
	const html = renderToStaticMarkup(
		<QueryClientProvider client={queryClient}>
			<ClassList filters={filters} selectedId="warrior" onPick={() => {}} />
		</QueryClientProvider>
	);
	assert.match(html, /Arcane/);
	assert.match(html, /Warrior/);
	assert.match(html, /aria-pressed="true"/);
	assert.doesNotMatch(html, /href="\/trees/);
	assert.doesNotMatch(html, /title="Edit class"/);
	assert.match(html, /grid-cols-\[repeat\(auto-fill,minmax\(280px,1fr\)\)\]/);
});
