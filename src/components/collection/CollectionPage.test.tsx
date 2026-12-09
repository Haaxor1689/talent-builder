import assert from 'node:assert/strict';
import { test } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	AppRouterContext,
	type AppRouterInstance
} from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { renderToStaticMarkup } from 'react-dom/server';

import { CollectionForm, TalentForm } from '#server/schemas.ts';

// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));
let user: { id: string; role: string } | null = null;
bunTest.mock.module('#auth/client.ts', () => ({
	useSession: () => ({ data: user ? { user } : null })
}));

const { default: CollectionPage } = await import('./CollectionPage');

const router: AppRouterInstance = {
	back() {},
	forward() {},
	refresh() {},
	push() {},
	replace() {},
	prefetch() {},
	bfcacheId: 'test'
};

const values = CollectionForm.parse({
	createdById: 'owner',
	groups: {
		warrior: {
			position: 1,
			group: {
				id: 'warrior',
				name: 'Warrior',
				slug: 'warrior',
				icon: 'class_warrior',
				color: null
			}
		},
		mage: {
			position: 0,
			notes: 'Mage notes',
			trees: ['tree'],
			group: {
				id: 'mage',
				name: 'Mage',
				slug: 'mage',
				icon: 'class_mage',
				color: null
			}
		}
	}
});

const renderPage = (defaultValues = values) =>
	renderToStaticMarkup(
		<AppRouterContext.Provider value={router}>
			<QueryClientProvider client={new QueryClient()}>
				<CollectionPage
					defaultValues={defaultValues}
					trees={[TalentForm.parse({ id: 'tree', name: 'Arcane' })]}
				/>
			</QueryClientProvider>
		</AppRouterContext.Provider>
	);

await test('editors can see empty classes and controls in the open class', () => {
	user = { id: 'owner', role: 'supporter' };
	const html = renderPage();
	assert.ok(html.indexOf('class_mage') < html.indexOf('class_warrior'));
	assert.match(html, /title="Move Mage left"/);
	assert.match(html, /title="Move Mage right"/);
	assert.match(html, /title="Remove Mage"/);
	assert.match(html, /Add class/);
	assert.match(html, /Mage notes/);
	assert.match(html, /Open calculator/);
	assert.ok(
		html.includes(`href="/collections/${values.slug ?? values.id}/mage"`)
	);
	assert.match(html, /Arcane/);
	assert.doesNotMatch(html, /title="Remove Warrior"/);
});

await test('visitors see populated classes but not empty classes or edit controls', () => {
	user = null;
	const html = renderPage();
	assert.match(html, /class_mage/);
	assert.doesNotMatch(html, /class_warrior/);
	assert.match(html, /Mage notes/);
	assert.doesNotMatch(html, /title="Move (Mage|Warrior) (left|right)"/);
	assert.doesNotMatch(html, /Add class/);
});

await test('visitors can open the calculator without edit access', () => {
	for (const visitor of [null, { id: 'visitor', role: 'supporter' }]) {
		user = visitor;
		const html = renderPage();
		assert.ok(
			html.includes(`href="/collections/${values.slug ?? values.id}/mage"`)
		);
		assert.match(html, /Open calculator/);
	}
});

await test('tabs with no assigned trees are greyed out but remain interactive', () => {
	user = { id: 'owner', role: 'supporter' };
	const notesOnly = CollectionForm.parse({
		...values,
		groups: {
			...values.groups,
			warrior: { ...values.groups.warrior, notes: 'Notes', trees: ['', ''] }
		}
	});
	const html = renderPage(notesOnly);
	const buttons = html.split('</button>');
	const warrior = buttons.find(button =>
		button.includes('alt="class_warrior icon"')
	);
	const mage = buttons.find(button => button.includes('alt="class_mage icon"'));

	assert.ok(warrior);
	assert.match(warrior, /opacity-40 grayscale/);
	assert.doesNotMatch(warrior, /disabled=""/);
	assert.ok(mage);
	assert.doesNotMatch(mage, /opacity-40 grayscale/);

	user = null;
	assert.match(
		renderPage(notesOnly),
		/opacity-40 grayscale[^>]*>[\s\S]*?class_warrior/
	);
});
