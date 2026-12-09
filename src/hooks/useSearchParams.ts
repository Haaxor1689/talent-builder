'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { z } from 'zod';

const SEARCH_PARAMS_CHANGE_EVENT = 'allumeria:search-params-change';
const notifyChange = () =>
	queueMicrotask(() =>
		window.dispatchEvent(new Event(SEARCH_PARAMS_CHANGE_EVENT))
	);

export const updateUrl = (update: (params: URLSearchParams) => void) => {
	const url = new URL(window.location.href);
	update(url.searchParams);
	if (url.href === window.location.href) return;
	window.history.replaceState(null, '', url);
	if (!observingHistory) notifyChange();
};

let observingHistory = false;
const observeHistory = () => {
	if (observingHistory) return;
	observingHistory = true;
	for (const method of ['pushState', 'replaceState'] as const) {
		const original = window.history[method];
		window.history[method] = function (...args) {
			const previous = window.location.search;
			original.apply(this, args);
			if (previous !== window.location.search) notifyChange();
		};
	}
};

const subscribe = (onChange: () => void) => {
	window.addEventListener('popstate', onChange);
	window.addEventListener(SEARCH_PARAMS_CHANGE_EVENT, onChange);
	// Next.js installs its own history wrappers during hydration.
	queueMicrotask(observeHistory);
	return () => {
		window.removeEventListener('popstate', onChange);
		window.removeEventListener(SEARCH_PARAMS_CHANGE_EVENT, onChange);
	};
};

const getSnapshot = (): string | null => window.location.search;
const getServerSnapshot = () => null;
type SearchParamsResult<T extends z.ZodType<Record<string, unknown>>> = {
	params: z.output<T>;
	ready: boolean;
	update: typeof updateUrl;
	set: (key: string, value?: string | number | boolean) => void;
	reset: () => void;
};

function useSearchParams<T extends z.ZodType<Record<string, unknown>>>(
	schema: T,
	initialValues?: z.output<T>
): SearchParamsResult<T> {
	const search = useSyncExternalStore(
		subscribe,
		getSnapshot,
		getServerSnapshot
	);
	const inputSchema = schema instanceof z.ZodPipe ? schema.in : schema;
	if (!(inputSchema instanceof z.ZodObject))
		throw new Error('Search parameter schema must have an object input');
	const params: z.output<T> = useMemo(() => {
		if (search === null && initialValues !== undefined) return initialValues;
		const searchParams = new URLSearchParams(search ?? '');
		const parsedParams = schema.safeParse(
			Object.fromEntries(searchParams.entries())
		);
		return parsedParams.success ? parsedParams.data : schema.parse({});
	}, [initialValues, schema, search]);

	return {
		params,
		ready: search !== null || initialValues !== undefined,
		update: updateUrl,
		set: (key: string, value?: string | number | boolean) => {
			updateUrl(params => {
				if (
					value === undefined ||
					value === inputSchema.shape[key]?.def?.defaultValue
				)
					params.delete(key);
				else params.set(key, value.toString());
			});
		},
		reset: () => {
			updateUrl(params => {
				Object.keys(inputSchema.shape).forEach(key => params.delete(key));
			});
		}
	};
}

export default useSearchParams;
