'use client';

import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { useSession } from '#auth/client.ts';
import { type getCollectionTrees } from '#server/api/collection.ts';
import { type ServerFunctionReturn } from '#server/helpers.ts';
import { CollectionForm } from '#server/schemas.ts';
import { canEdit } from '#utils/auth.ts';
import { zodResolver } from '#utils/index.ts';

import CollectionClassSection from './CollectionClassSection';
import CollectionHeader from './CollectionHeader';
import CollectionInstructions from './CollectionInstructions';
import UnassignedTrees from './UnassignedTrees';

type Props = {
	defaultValues: CollectionForm;
	trees: ServerFunctionReturn<typeof getCollectionTrees>;
};

const CollectionPage = ({ defaultValues, trees }: Props) => {
	const session = useSession().data;
	const editable = session ? canEdit(session.user, defaultValues) : false;
	const [dragging, setDragging] = useState(false);
	const form = useForm({
		defaultValues,
		resolver: zodResolver(CollectionForm)
	});
	const groups = useWatch({ name: 'groups', control: form.control });

	return (
		<FormProvider {...form}>
			<CollectionHeader defaultValues={defaultValues} editable={editable} />
			{editable && <CollectionInstructions />}
			<CollectionClassSection
				defaultValues={defaultValues}
				groups={groups}
				trees={trees}
				editable={editable}
				dragging={dragging}
				setDragging={setDragging}
			/>
			<UnassignedTrees
				groups={groups}
				trees={trees}
				editable={editable}
				dragging={dragging}
				setDragging={setDragging}
			/>
		</FormProvider>
	);
};

export default CollectionPage;
