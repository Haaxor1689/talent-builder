'use client';

import { useCallback } from 'react';
import { useForm } from 'react-hook-form';

import Input from '#components/form/Input.tsx';
import useFilterUrlSync from '#hooks/useFilterUrlSync.ts';
import useSearchParams from '#hooks/useSearchParams.ts';
import { CollectionsFilters } from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';

const CollectionsFiltersSection = () => {
	const { params: values, ready } = useSearchParams(CollectionsFilters);

	const form = useForm({
		defaultValues: values,
		resolver: zodResolver(CollectionsFilters)
	});

	const { setValue } = form;
	const syncForm = useCallback(
		(params: CollectionsFilters) => {
			setValue('name', params.name);
			setValue('from', params.from);
		},
		[setValue]
	);
	useFilterUrlSync(form, ready, values, syncForm);

	return (
		<form className="haax-surface-3 flex flex-col items-stretch gap-2 md:flex-row md:items-center md:p-4">
			<Input
				{...form.register('name')}
				placeholder="Collection name"
				className="grow"
			/>
			<Input {...form.register('from')} placeholder="Author" className="grow" />
		</form>
	);
};

export default CollectionsFiltersSection;
