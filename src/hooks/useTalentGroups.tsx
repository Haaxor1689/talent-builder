'use client';

import { useQuery } from '@tanstack/react-query';

import { listTalentGroups } from '#server/api/talentGroup.actions.ts';
import { type TalentGroupInfo } from '#utils/classes.ts';
import { invoke } from '#utils/index.ts';

const noGroups: TalentGroupInfo[] = [];

const useTalentGroups = () => {
	const {
		data: groups = noGroups,
		isPending,
		isError
	} = useQuery({
		queryKey: ['talent-groups'],
		queryFn: () => invoke(listTalentGroups()),
		staleTime: Infinity
	});
	return {
		groups,
		isPending,
		isError,
		/** Looks up a group by id or slug. */
		getGroup: (idOrSlug?: string | null) =>
			idOrSlug
				? groups.find(g => g.id === idOrSlug || g.slug === idOrSlug)
				: undefined
	};
};

export default useTalentGroups;
