'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import cls from 'classnames';
import { ListFilter, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useController, useForm } from 'react-hook-form';

import ClassList from '#components/class/ClassList.tsx';
import Input from '#components/form/Input.tsx';
import useDebounced from '#hooks/useDebounced.ts';
import { getTalentGroupForPicker } from '#server/api/talentGroup.actions.ts';
import { ClassesFilters } from '#server/schemas.ts';
import { styleColor, type TalentGroupInfo } from '#utils/classes.ts';
import { invoke, zodResolver } from '#utils/index.ts';

import Dialog, { closeDialog } from '../styled/Dialog';
import ScrollArea from '../styled/ScrollArea';
import SpellIcon from '../styled/SpellIcon';
import TextButton from '../styled/TextButton';

type Props = {
	name: string;
	disabled?: boolean;
	large?: boolean;
};

const ClassPicker = ({ name, disabled, large }: Props) => {
	const { field } = useController({ name });
	const selectedId = field.value as string;
	const queryClient = useQueryClient();
	const group = useQuery({
		queryKey: ['talent-group', selectedId],
		queryFn: () => invoke(getTalentGroupForPicker({ slugOrId: selectedId })),
		enabled: !!selectedId,
		initialData: () =>
			queryClient
				.getQueryData<TalentGroupInfo[]>(['talent-groups'])
				?.find(item => item.id === selectedId || item.slug === selectedId),
		staleTime: Infinity
	});
	const [open, setOpen] = useState(false);
	if (disabled && !selectedId) return null;
	return (
		<Dialog
			onOpenChange={setOpen}
			trigger={openDialog => (
				<TextButton
					icon={
						<SpellIcon
							icon={group.data?.icon}
							showDefault
							className={large ? 'size-12' : 'size-8'}
						/>
					}
					disabled={disabled}
					onClick={openDialog}
					className={cls('text-blue-gray', { 'gap-2 h2': large })}
					style={styleColor(group.data?.color)}
				>
					{group.data?.name ??
						(!selectedId
							? 'Any class'
							: group.isError
								? 'Could not load class'
								: group.isPending
									? 'Loading class...'
									: 'Unknown class')}
				</TextButton>
			)}
			unstyled
			className="haax-surface-0 w-full! max-w-[min(calc(100%-1rem),var(--container-5xl))]"
		>
			{open && (
				<ClassPickerContent
					selectedId={selectedId}
					onChange={value => {
						field.onChange(value);
						field.onBlur();
					}}
				/>
			)}
		</Dialog>
	);
};

const ClassPickerContent = ({
	selectedId,
	onChange
}: {
	selectedId: string;
	onChange: (value: string) => void;
}) => {
	const form = useForm({
		defaultValues: ClassesFilters.parse({}),
		resolver: zodResolver(ClassesFilters)
	});
	const filters = useDebounced(form.watch());
	const headerRef = useRef<HTMLDivElement>(null);

	return (
		<>
			<div
				ref={headerRef}
				className="flex items-center justify-between gap-2 px-3 pt-3"
			>
				<h3 className="haax-color">Pick Class</h3>
				<TextButton
					icon={<X />}
					onClick={event => {
						onChange('');
						closeDialog(event);
					}}
					className="text-red"
				>
					Clear
				</TextButton>
			</div>
			<div className="flex flex-col items-stretch gap-2 px-3 pb-3 md:flex-row md:items-center">
				<div className="flex grow items-center gap-2">
					<ListFilter size={26} />
					<Input
						{...form.register('name')}
						placeholder="Class name"
						className="grow"
					/>
				</div>
				<Input
					{...form.register('from')}
					placeholder="Author"
					className="grow md:min-w-48"
				/>
			</div>
			<hr />
			<ScrollArea containerClassName="max-h-135">
				<ClassList
					filters={filters}
					selectedId={selectedId}
					onPick={id => {
						onChange(id);
						closeDialog({ currentTarget: headerRef.current });
					}}
				/>
			</ScrollArea>
		</>
	);
};

export default ClassPicker;
