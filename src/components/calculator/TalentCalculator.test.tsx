import assert from 'node:assert/strict';
import { test } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	AppRouterContext,
	type AppRouterInstance
} from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { renderToStaticMarkup } from 'react-dom/server';

import {
	type BuildForm,
	CalculatorParams,
	TalentForm
} from '#server/schemas.ts';

// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));
let user: { id: string; role: string } | null = null;
bunTest.mock.module('#auth/client.ts', () => ({
	useSession: () => ({ data: user ? { user } : null })
}));

const searchParamsModule = await import('#hooks/useSearchParams.ts');
const realUseSearchParams = searchParamsModule.default;
let searchOverride: CalculatorParams | undefined;
bunTest.mock.module('#hooks/useSearchParams.ts', () => ({
	...searchParamsModule,
	default: (schema: typeof CalculatorParams, initial?: CalculatorParams) => {
		const result = realUseSearchParams(schema, initial);
		return searchOverride ? { ...result, params: searchOverride } : result;
	}
}));

const { default: TalentCalculator } = await import('./TalentCalculator');
const { default: TreePickContent } = await import('./TreePickContent');

const router: AppRouterInstance = {
	back() {},
	forward() {},
	refresh() {},
	push() {},
	replace() {},
	prefetch() {},
	bfcacheId: 'test'
};

const renderCalculator = ({
	values,
	trees = [],
	urlBase,
	groupIds,
	isNew,
	searchPoints,
	searchMaxPoints
}: {
	values?: Partial<BuildForm>;
	trees?: (TalentForm | undefined)[];
	urlBase?: string;
	groupIds?: readonly string[];
	isNew?: boolean;
	searchPoints?: string;
	searchMaxPoints?: string;
}) => {
	const queryClient = new QueryClient();
	queryClient.setQueryData(
		['talent-groups'],
		[
			{ id: 'paladin', name: 'Paladin', icon: 'class_paladin' },
			{ id: 'warrior', name: 'Warrior', icon: 'class_warrior' }
		]
	);
	return renderToStaticMarkup(
		<AppRouterContext.Provider value={router}>
			<QueryClientProvider client={queryClient}>
				<TalentCalculator
					treeIds={trees.map(tree => tree?.id ?? '')}
					trees={trees}
					urlBase={urlBase}
					groupIds={groupIds}
					isNew={isNew}
					values={values}
					initialSearch={CalculatorParams.parse({
						class: 'warrior',
						rows: '11',
						points: searchPoints,
						maxPoints: searchMaxPoints
					})}
				/>
			</QueryClientProvider>
		</AppRouterContext.Provider>
	);
};

await test('calculator derives class and rows from the selected trees', () => {
	const html = renderCalculator({
		values: { name: 'Saved build' },
		trees: [
			undefined,
			TalentForm.parse({ id: 'first', rows: 9 }),
			TalentForm.parse({ id: 'second', groupId: 'paladin', rows: 11 }),
			TalentForm.parse({ id: 'third', groupId: 'warrior', rows: 7 })
		]
	});
	assert.match(html, /Paladin/);
	assert.doesNotMatch(html, /Saved build Paladin/);
	assert.match(html, /2\.4\.3/);
	assert.match(html, /placeholder="61"/);
});

await test('calculator offers spellbook only for trees with spells', () => {
	const html = renderCalculator({
		trees: [
			TalentForm.parse({
				id: 'with-spells',
				spellbook: [{ name: 'Fireball' }]
			}),
			TalentForm.parse({ id: 'without-spells' })
		]
	});
	assert.equal((html.match(/>Spellbook<\/button>/g) ?? []).length, 1);
});

await test('explicit class and rows override selected trees', () => {
	const html = renderCalculator({
		values: { class: 'warrior', rows: 7 },
		trees: [TalentForm.parse({ groupId: 'paladin', rows: 9 })]
	});
	assert.match(html, /Warrior/);
	assert.match(html, /1\.12\.1/);
	assert.match(html, /placeholder="51"/);
});

await test('clone initializes points and limit from its destination during navigation', () => {
	searchOverride = CalculatorParams.parse({ points: '', maxPoints: '10' });
	try {
		const html = renderCalculator({
			trees: [TalentForm.parse({ id: 'tree' })],
			searchPoints: 'IA',
			searchMaxPoints: '37'
		});
		assert.match(html, />1 \/ 0 \/ 0</);
		assert.match(html, /aria-label="Maximum talent points"[^>]*value="37"/);
	} finally {
		searchOverride = undefined;
	}
});

await test('collection calculator links omit groups with no assigned trees', () => {
	const html = renderCalculator({
		values: { class: 'paladin' },
		urlBase: '/collections/test/',
		groupIds: []
	});
	assert.doesNotMatch(html, /href="\/collections\/test\/paladin"/);
});

await test('collection calculators hide the maximum points input but use the limit', () => {
	const values = { maxPoints: 42 };
	const collectionHtml = renderCalculator({
		values,
		urlBase: '/collections/test/'
	});
	assert.doesNotMatch(collectionHtml, /aria-label="Maximum talent points"/);
	assert.match(collectionHtml, /Points left:.*?>42<\/span>/);
	assert.match(
		renderCalculator({ values }),
		/aria-label="Maximum talent points"/
	);
});

await test('collection and non-owner calculators only offer clone', () => {
	user = { id: 'viewer', role: 'user' };
	try {
		const tree = TalentForm.parse({ id: 'tree' });
		for (const props of [
			{ values: { createdById: 'owner' } },
			{ values: { createdById: 'viewer' }, urlBase: '/collections/test/' }
		]) {
			const html = renderCalculator({
				...props,
				trees: [tree],
				searchPoints: '5-0-0'
			});
			assert.match(html, /title="Clone"/);
			assert.doesNotMatch(html, /title="Save build"/);
			assert.doesNotMatch(html, /title="Delete"/);
		}
		const ownerHtml = renderCalculator({
			values: { createdById: 'viewer' },
			trees: [tree]
		});

		assert.match(ownerHtml, /title="Save build"/);
		assert.match(ownerHtml, /title="Delete"/);
		assert.doesNotMatch(ownerHtml, /title="Remove tree"/);
		const newHtml = renderCalculator({ isNew: true, trees: [tree] });
		assert.match(newHtml, /title="Save build"/);
		assert.doesNotMatch(newHtml, /title="Clone"/);
	} finally {
		user = null;
	}
});

await test('tree picker initializes its own class, version, and author filters', () => {
	const queryClient = new QueryClient();
	queryClient.setQueryData(
		['talent-groups'],
		[{ id: 'paladin', name: 'Paladin', icon: 'class_paladin' }]
	);
	const html = renderToStaticMarkup(
		<QueryClientProvider client={queryClient}>
			<TreePickContent
				idx={0}
				treeIds={[]}
				classId="paladin"
				rows={9}
				onClear={() => {}}
			/>
		</QueryClientProvider>
	);
	assert.match(html, /Paladin/);
	assert.match(html, /2\.4\.3/);
	assert.match(html, /placeholder="Author"/);
	assert.match(html, /placeholder="Tree name"/);
	assert.match(html, /Pick Tree/);
	const clearButton = html.match(/<button\b[^>]*>[\s\S]*?Clear<\/button>/)?.[0];
	assert.ok(clearButton);
	assert.doesNotMatch(clearButton, /pointer-events-none|tabindex="-1"/);
});
