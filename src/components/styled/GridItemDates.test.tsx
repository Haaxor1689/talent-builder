import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { CollectionForm, TalentForm } from '#server/schemas.ts';
import { formatDateTime } from '#utils/index.ts';

import BuildGridItem from './BuildGridItem';
import CollectionGridItem from './CollectionGridItem';
import TreeGridItem from './TreeGridItem';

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
			class={1}
			treeIds={[]}
			talents=""
			createdById="user"
			createdBy={{ name: 'User', image: null, role: 'user' }}
			createdAt={createdAt}
			updatedAt={updatedAt}
			href="/build"
		/>
	];

	for (const item of items) {
		const html = renderToStaticMarkup(item);
		assert.match(
			html,
			/<time dateTime="2020-02-02T23:30:00\.000Z" title="Feb 2, 2020, 11:30:00 PM">Feb 2, 2020, 11:30:00 PM<\/time>/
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
			/title="Jan 1, 2020, 11:30:00 PM">Jan 1, 2020, 11:30:00 PM<\/time>/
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
