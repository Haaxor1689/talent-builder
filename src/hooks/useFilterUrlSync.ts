'use client';

import { useEffect, useRef } from 'react';
import { type FieldValues, type UseFormReturn } from 'react-hook-form';

import { updateUrl } from './useSearchParams';

const useFilterUrlSync = <T extends FieldValues>(
	{ watch, getValues }: UseFormReturn<T>,
	ready: boolean,
	params: T,
	syncForm: (params: T) => void
) => {
	const lastWritten = useRef<string | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(() => {
		if (!ready) return;
		// Do not reset edits made after our own debounced URL update.
		if (lastWritten.current === window.location.href) {
			lastWritten.current = null;
			return;
		}
		lastWritten.current = null;
		clearTimeout(timer.current);
		syncForm(params);
	}, [params, ready, syncForm]);

	useEffect(() => {
		if (!ready) return;

		const subscription = watch((_values, { type }) => {
			if (type !== 'change') return;

			clearTimeout(timer.current);
			const href = window.location.href;
			const values = getValues();
			timer.current = setTimeout(() => {
				if (window.location.href !== href) return;
				updateUrl(params => {
					for (const [key, value] of Object.entries(values)) {
						if (value) params.set(key, String(value));
						else params.delete(key);
					}
				});
				if (window.location.href !== href)
					lastWritten.current = window.location.href;
			}, 500);
		});

		return () => {
			clearTimeout(timer.current);
			subscription.unsubscribe();
		};
	}, [getValues, ready, watch]);
};

export default useFilterUrlSync;
