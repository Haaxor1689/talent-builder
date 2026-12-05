import assert from 'node:assert/strict';
import { test } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	AppRouterContext,
	type AppRouterInstance
} from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { renderToStaticMarkup } from 'react-dom/server';

import { CalculatorParams } from '#server/schemas.ts';

// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));

const { default: TalentCalculator } = await import('./TalentCalculator');

const router: AppRouterInstance = {
	back() {},
	forward() {},
	refresh() {},
	push() {},
	replace() {},
	prefetch() {},
	bfcacheId: 'test'
};

const renderCalculator = (
	savedClass: string,
	searchClass?: string,
	props?: { urlBase?: string; groupIds?: readonly string[] }
) => {
	const queryClient = new QueryClient();
	queryClient.setQueryData(
		['talent-groups'],
		[{ id: 'paladin', name: 'Paladin', icon: 'class_paladin' }]
	);
	return renderToStaticMarkup(
		<AppRouterContext.Provider value={router}>
			<QueryClientProvider client={queryClient}>
				<TalentCalculator
					treeIds={[]}
					trees={[]}
					urlBase={props?.urlBase}
					groupIds={props?.groupIds}
					values={{ name: 'Saved build', class: savedClass }}
					initialSearch={CalculatorParams.parse({ class: searchClass })}
				/>
			</QueryClientProvider>
		</AppRouterContext.Provider>
	);
};

await test('saved builds without a class offer an enabled class picker', () => {
	for (const [searchClass, label] of [
		[undefined, 'Any class'],
		['paladin', 'Paladin']
	] as const) {
		const html = renderCalculator('', searchClass);
		assert.match(
			html,
			new RegExp(
				`<button(?![^>]*pointer-events-none)[^>]*>.*?Saved build ${label}</button>`
			)
		);
	}
});

await test('a saved build with an assigned class keeps its picker disabled', () => {
	const html = renderCalculator('paladin');
	assert.match(
		html,
		/<button[^>]*pointer-events-none[^>]*>.*?Saved build Paladin<\/button>/
	);
});

await test('collection calculator links omit groups with no assigned trees', () => {
	const html = renderCalculator('paladin', undefined, {
		urlBase: '/collections/test/',
		groupIds: []
	});

	assert.doesNotMatch(html, /href="\/collections\/test\/paladin"/);
});
