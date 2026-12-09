'use client';

import { Shapes } from 'lucide-react';
import { useState } from 'react';

import Dialog, { closeDialog } from '#components/styled/Dialog.tsx';
import ScrollArea from '#components/styled/ScrollArea.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import Spinner from '#components/styled/Spinner.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { type TalentGroupInfo, styleColor } from '#utils/classes.ts';

type Props = {
	existingIds: readonly string[];
	onAdd: (group: TalentGroupInfo) => void;
};

const ClassChoices = ({ existingIds, onAdd }: Props) => {
	const { groups, isPending, isError } = useTalentGroups();
	const available = groups.filter(group => !existingIds.includes(group.id));

	if (isPending) return <Spinner />;
	if (isError)
		return (
			<p className="text-red">Could not load classes. Please try again.</p>
		);
	if (!available.length)
		return <p className="text-blue-gray">No more classes available.</p>;

	return (
		<ScrollArea
			containerClassName="max-h-96"
			contentClassName="grid gap-2 p-2 grid-cols-[repeat(auto-fill,minmax(160px,1fr))]"
		>
			{available.map(group => (
				<TextButton
					key={group.id}
					icon={<SpellIcon icon={group.icon} className="size-10" />}
					onClick={event => {
						onAdd(group);
						closeDialog(event);
					}}
					style={styleColor(group.color)}
				>
					{group.name}
				</TextButton>
			))}
		</ScrollArea>
	);
};

const AddClassDialog = ({ existingIds, onAdd }: Props) => {
	const [open, setOpen] = useState(false);

	return (
		<Dialog
			onOpenChange={setOpen}
			trigger={show => (
				<div className="haax-surface-0 flex border-b-0">
					<TextButton
						onClick={show}
						className="w-full grow flex-row items-center justify-center p-3 md:flex-col md:pb-1"
					>
						<p className="-mt-1 mr-1 h1 text-inherit">+</p>
						<p className="whitespace-nowrap text-inherit">Add class</p>
					</TextButton>
				</div>
			)}
			className="w-full!"
		>
			<h3 className="haax-color">Add class</h3>
			<hr />
			{open && <ClassChoices existingIds={existingIds} onAdd={onAdd} />}
			<hr />
			<p className="text-blue-gray">
				Want a custom class or category for your collection? You can add or
				manage custom entries in the{' '}
				<TextButton
					type="link"
					href="/classes"
					icon={<Shapes className="-mt-1 translate-y-0.75" />}
					className="-m-2 inline-flex icon-size-4"
				>
					classes
				</TextButton>{' '}
				section.
			</p>
		</Dialog>
	);
};

export default AddClassDialog;
