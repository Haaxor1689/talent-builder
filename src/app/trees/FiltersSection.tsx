'use client';

import { useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import ClassPicker from '#components/form/ClassPicker.tsx';
import Input from '#components/form/Input.tsx';
import VersionPicker from '#components/form/VersionPicker.tsx';
import useFilterUrlSync from '#hooks/useFilterUrlSync.ts';
import useSearchParams from '#hooks/useSearchParams.ts';
import { TreesFilters } from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';

const FiltersSection = () => {
	const { params, ready } = useSearchParams(TreesFilters);

	const form = useForm({
		defaultValues: params,
		resolver: zodResolver(TreesFilters)
	});

	const { setValue } = form;
	const syncForm = useCallback(
		(values: TreesFilters) => {
			setValue('name', values.name);
			setValue('from', values.from);
			setValue('class', values.class);
			setValue('rows', values.rows);
		},
		[setValue]
	);
	useFilterUrlSync(form, ready, params, syncForm);

	return (
		<FormProvider {...form}>
			<form className="haax-surface-3 flex flex-col items-stretch gap-2 md:flex-row md:items-center md:p-4">
				<Input
					{...form.register('name')}
					placeholder="Tree name"
					className="grow md:mr-2"
				/>
				<div className="flex items-center justify-between gap-2">
					<Input
						{...form.register('from')}
						placeholder="Author"
						className="grow md:min-w-48"
					/>
					<ClassPicker name="class" />
					<VersionPicker name="rows" />
				</div>
			</form>
		</FormProvider>
	);
};

export default FiltersSection;
