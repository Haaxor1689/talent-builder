import assert from 'node:assert/strict';
import { test } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup as render } from 'react-dom/server';

import { CollectionForm, TalentForm } from '#server/schemas.ts';
import { formatDateTime } from '#utils/index.ts';

// The talent group hook imports a server action module that is only loadable on the server
// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));

const { default: BuildGridItem } = await import('./BuildGridItem');
const { default: CollectionGridItem } = await import('./CollectionGridItem');
const { default: TreeGridItem } = await import('./TreeGridItem');

const queryClient = new QueryClient();
const renderToStaticMarkup = (item: React.ReactElement) =>
	render(
		<QueryClientProvider client={queryClient}>{item}</QueryClientProvider>
	);

const createdAt = new Date('2020-01-01T23:30:00.000Z');
const updatedAt = new Date('2020-02-02T23:30:00.000Z');

await test('grid items render updated dates as hydration-safe times', () => {
	const items = [
		<TreeGridItem
			key="tree"
			item={TalentForm.parse({ createdAt, updatedAt })}
			href="/tree"
		/>,
		<CollectionGridItem
			key="collection"
			item={CollectionForm.parse({ createdAt, updatedAt })}
			href="/collection"
		/>,
		<BuildGridItem
			key="build"
			id="build"
			name="Build"
			slug={null}
			class="warrior"
			treeIds={[]}
			talents=""
			createdById="user"
			createdBy={{ name: 'User', image: null, role: 'user' }}
			maxPoints={null}
			createdAt={createdAt}
			updatedAt={updatedAt}
			href="/build"
		/>
	];

	for (const item of items) {
		const html = renderToStaticMarkup(item);
		assert.match(
			html,
			/<time dateTime="2020-02-02T23:30:00\.000Z" title="Feb 2, 2020, 11:30:00 PM"[^>]*>Feb 2, 2020, 11:30:00 PM<\/time>/
		);
	}
});

await test('tree and collection items fall back to their creation date', () => {
	const items = [
		<TreeGridItem
			key="tree"
			item={TalentForm.parse({ createdAt })}
			href="/tree"
		/>,
		<CollectionGridItem
			key="collection"
			item={CollectionForm.parse({ createdAt })}
			href="/collection"
		/>
	];

	for (const item of items) {
		const html = renderToStaticMarkup(item);
		assert.match(html, /<time dateTime="2020-01-01T23:30:00\.000Z"/);
		assert.match(
			html,
			/title="Jan 1, 2020, 11:30:00 PM"[^>]*>Jan 1, 2020, 11:30:00 PM<\/time>/
		);
	}
});

await test('date-time formatting uses UTC for offset timestamps', () => {
	assert.equal(
		formatDateTime('2020-01-02T00:30:15+01:00'),
		'Jan 1, 2020, 11:30:15 PM'
	);
});

await test('tree and collection items retain the local-only fallback', () => {
	const items = [
		<TreeGridItem key="tree" item={TalentForm.parse({})} href="/tree" />,
		<CollectionGridItem
			key="collection"
			item={CollectionForm.parse({})}
			href="/collection"
		/>
	];

	for (const item of items) {
		const html = renderToStaticMarkup(item);
		assert.match(html, /Local only/);
		assert.doesNotMatch(html, /<time/);
	}
});
