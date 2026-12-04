'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import Input from '#components/form/Input.tsx';
import useDebounced from '#hooks/useDebounced.ts';
import useSearchParams from '#hooks/useSearchParams.ts';
import { CollectionsFilters } from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';

const CollectionsFiltersSection = () => {
	const { params: values, ready, update } = useSearchParams(CollectionsFilters);

	const { register, watch } = useForm({
		values,
		resolver: zodResolver(CollectionsFilters)
	});

	const debounced = useDebounced(!ready ? null : watch(), 500);
	useEffect(() => {
		if (!ready || !debounced) return;
		update(params => {
			if (debounced.name) params.set('name', debounced.name);
			else params.delete('name');
			if (debounced.from) params.set('from', debounced.from);
			else params.delete('from');
		});
	}, [debounced, ready, update]);

	return (
		<form className="haax-surface-3 flex flex-col items-stretch gap-2 md:flex-row md:items-center md:p-4">
			<Input
				{...register('name')}
				placeholder="Collection name"
				className="grow"
			/>
			<Input {...register('from')} placeholder="Author" className="grow" />
		</form>
	);
};

export default CollectionsFiltersSection;
