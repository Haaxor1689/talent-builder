'use client';

import cls from 'classnames';
import { X } from 'lucide-react';
import { useController } from 'react-hook-form';

import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { styleColor } from '#utils/classes.ts';

import Dialog, { closeDialog } from '../styled/Dialog';
import SpellIcon from '../styled/SpellIcon';
import TextButton from '../styled/TextButton';

type Props = {
	name: string;
	title?: string;
	disabled?: boolean;
	large?: boolean;
};

const ClassPicker = ({ name, title, disabled, large }: Props) => {
	const { field } = useController({ name });
	const { groups, getGroup } = useTalentGroups();
	const selectedId = field.value as string;
	const group = getGroup(selectedId);
	if (disabled && !group) return null;
	return (
		<Dialog
			trigger={open => (
				<TextButton
					icon={
						<SpellIcon
							icon={group?.icon}
							showDefault
							className={large ? 'size-12' : 'size-8'}
						/>
					}
					disabled={disabled}
					onClick={open}
					className={cls('text-blue-gray', { 'gap-2 h2': large })}
					style={styleColor(group?.color)}
				>
					{title ? `${title} ` : ''}
					{group?.name ?? 'Any class'}
				</TextButton>
			)}
		>
			<div className="flex items-center justify-between gap-2">
				<h3 className="haax-color">Pick Class</h3>

				<TextButton
					icon={<X />}
					onClick={e => {
						field.onChange('');
						field.onBlur();
						closeDialog(e);
					}}
					className="-m-2 text-red"
				>
					Clear
				</TextButton>
			</div>

			<hr />

			<div className="grid grid-cols-[repeat(3,64px)] gap-1">
				{groups.map(option => (
					<SpellIcon
						key={option.id}
						icon={option.icon}
						selected={selectedId === option.id}
						onClick={e => {
							field.onChange(option.id);
							field.onBlur();
							closeDialog(e);
						}}
						className={
							selectedId !== option.id
								? 'grayscale hover:grayscale-0'
								: undefined
						}
					/>
				))}
			</div>
		</Dialog>
	);
};

export default ClassPicker;
