import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';

import { groupTags, missingTag, tagDependencies } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { serverFunction } from '#server/helpers.ts';
import { type TalentGroupInfo } from '#utils/classes.ts';

import { slugOrId } from '.';

export const getTalentGroup = serverFunction({
	input: z.object({ slugOrId: z.string().optional() }),
	query: async input => {
		'use cache';
		cacheLife('weeks');

		if (!input?.slugOrId) return undefined;

		const r = await db.query.talentGroup.findFirst({
			where: slugOrId(input.slugOrId)
		});
		if (r) tagDependencies(groupTags(r));
		else cacheTag(missingTag('talentGroups', input.slugOrId));
		return r;
	},
	transform: async group => {
		if (!group) return undefined;
		return {
			id: group.id,
			name: group.name,
			slug: group.slug ?? undefined,
			icon: group.icon,
			color: group.color ?? undefined
		} satisfies TalentGroupInfo;
	}
});
