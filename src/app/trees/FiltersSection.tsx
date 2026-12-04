'use client';

import { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import ClassPicker from '#components/form/ClassPicker.tsx';
import Input from '#components/form/Input.tsx';
import VersionPicker from '#components/form/VersionPicker.tsx';
import useDebounced from '#hooks/useDebounced.ts';
import useSearchParams from '#hooks/useSearchParams.ts';
import { TreesFilters } from '#server/schemas.ts';
import { zodResolver } from '#utils/index.ts';

const FiltersSection = () => {
	const { params, ready, update } = useSearchParams(TreesFilters);

	const form = useForm({
		values: params,
		resolver: zodResolver(TreesFilters)
	});

	const debounced = useDebounced(!ready ? null : form.watch(), 500);
	useEffect(() => {
		if (!ready || !debounced) return;
		update(params => {
			if (debounced.name) params.set('name', debounced.name);
			else params.delete('name');
			if (debounced.from) params.set('from', debounced.from);
			else params.delete('from');
			if (debounced.class) params.set('class', debounced.class.toString());
			else params.delete('class');
			if (debounced.rows) params.set('rows', debounced.rows.toString());
			else params.delete('rows');
		});
	}, [debounced, ready, update]);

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
