import { useController, useFormContext, useWatch } from 'react-hook-form';

import IconPicker from '#components/form/IconPicker.tsx';
import Input from '#components/form/Input.tsx';
import MaxPointsInput from '#components/form/MaxPointsInput.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import { type CollectionForm } from '#server/schemas.ts';
import { nullableInput } from '#utils/index.ts';

import CollectionNotes from './CollectionNotes';
import DeleteDialog from './DeleteDialog';
import SaveDialog from './SaveDialog';

type Props = { defaultValues: CollectionForm; editable: boolean };

const CollectionHeader = ({ defaultValues, editable }: Props) => {
	const form = useFormContext<CollectionForm>();
	const maxPoints = useController({ name: 'maxPoints', control: form.control });
	const maxPointsValue = useWatch({ name: 'maxPoints', control: form.control });
	return (
		<div className="haax-surface-3 flex-col">
			<div className="flex flex-wrap items-center justify-center gap-2">
				<IconPicker name="icon" disabled={!editable} />
				<Input
					placeholder="No tree name..."
					{...form.register('name', nullableInput)}
					disabled={!editable}
					className="min-w-64 shrink grow [&_input]:text-3xl"
				/>
				{defaultValues.createdBy && (
					<div className="flex grow items-center gap-1.5">
						<span className="mr-2">by</span>
						<TextButton
							icon={<UserAvatar image={defaultValues.createdBy.image} />}
							type="link"
							href={`/profile/${defaultValues.createdById}`}
							className="p-0!"
						>
							<UserRoleText role={defaultValues.createdBy.role}>
								{defaultValues.createdBy.name}
							</UserRoleText>
						</TextButton>
					</div>
				)}
				<MaxPointsInput
					value={maxPointsValue}
					onChange={maxPoints.field.onChange}
					placeholder="Default"
					disabled={!editable}
					inline
					className="[&_input]:w-20 [&_input]:grow-0 [&_input]:text-center"
				/>
				{editable && (
					<>
						<SaveDialog />
						<DeleteDialog />
					</>
				)}
			</div>
			<hr />
			<CollectionNotes editable={editable} />
		</div>
	);
};

export default CollectionHeader;
