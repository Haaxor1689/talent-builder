'use server';

import { cacheLife, cacheTag } from 'next/cache';

import { db } from '#server/db/index.ts';
import { serverFunction } from '#server/helpers.ts';
import { canView } from '#utils/auth.ts';
import type { TalentGroupInfo } from '#utils/classes.ts';

import { columns, getUser } from '.';

/** Talent groups visible to the current user, in creation order. Used to render group names and icons everywhere. */
export const listTalentGroups = serverFunction({
	query: async () => {
		'use cache';
		cacheLife('weeks');
		cacheTag('talentGroups');

		return await db.query.talentGroup.findMany({
			orderBy: { createdAt: 'asc' },
			...columns(
				'id',
				'name',
				'slug',
				'icon',
				'color',
				'visibility',
				'createdById'
			)
		});
	},
	transform: async groups => {
		const user = await getUser();
		return groups
			.filter(group => canView(user, group))
			.map(({ slug, color, ...group }) => ({
				id: group.id,
				name: group.name,
				icon: group.icon,
				slug: slug ?? undefined,
				color: color ?? undefined
			})) satisfies TalentGroupInfo[];
	}
});
