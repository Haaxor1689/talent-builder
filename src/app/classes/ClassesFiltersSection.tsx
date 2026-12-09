'use client';

import { useCallback } from 'react';
import { useForm } from 'react-hook-form';

import Input from '#components/form/Input.tsx';
import useFilterUrlSync from '#hooks/useFilterUrlSync.ts';
import useSearchParams from '#hooks/useSearchParams.ts';
import { ClassesFilters } from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';

const ClassesFiltersSection = () => {
	const { params: values, ready } = useSearchParams(ClassesFilters);
	const form = useForm({
		defaultValues: values,
		resolver: zodResolver(ClassesFilters)
	});
	const { setValue } = form;
	const syncForm = useCallback(
		(params: ClassesFilters) => {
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
				placeholder="Class name"
				className="grow"
			/>
			<Input {...form.register('from')} placeholder="Author" className="grow" />
		</form>
	);
};

export default ClassesFiltersSection;
