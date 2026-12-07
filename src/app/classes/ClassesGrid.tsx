'use client';

import { useQuery } from '@tanstack/react-query';

import ClassGridItem from '#components/class/ClassGridItem.tsx';
import Spinner from '#components/styled/Spinner.tsx';
import { listTalentGroupItems } from '#server/api/talentGroup.actions.ts';
import { invoke } from '#utils/index.ts';

const ClassesGrid = () => {
	const groups = useQuery({
		queryKey: ['talent-group-items'],
		queryFn: () => invoke(listTalentGroupItems())
	});

	if (groups.isLoading)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				<Spinner className="icon-size-8" />
			</div>
		);

	if (groups.isError || !groups.data?.length)
		return (
			<div className="haax-surface-6 grow items-center justify-center text-center text-blue-gray">
				{groups.isError ? 'Could not load classes' : 'No classes found'}
			</div>
		);

	return (
		<div className="haax-surface-3 grid items-start md:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
			{groups.data.map(({ editable, ...item }) => (
				<ClassGridItem key={item.id} item={item} editable={editable} />
			))}
		</div>
	);
};

export default ClassesGrid;
