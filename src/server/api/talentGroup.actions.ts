'use server';

import { eq } from 'drizzle-orm';
import { cacheLife, cacheTag, updateTag } from 'next/cache';

import { itemWriteTags } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { talentGroup } from '#server/db/schema.ts';
import { serverFunction } from '#server/helpers.ts';
import { TalentGroupForm } from '#server/schemas.ts';
import { canEdit, canView } from '#utils/auth.ts';
import { Errors } from '#utils/errors.ts';

import { columns, createdBy, getUser, uniqueSlugException } from '.';

/** Talent groups visible to the current user, with an `editable` flag for the current user. */
export const listTalentGroupItems = serverFunction({
	session: () => getUser().then(u => (u ? { id: u.id, role: u.role } : null)),
	query: async (_input, user) => {
		const groups = await db.query.talentGroup.findMany({
			orderBy: { createdAt: 'asc' },
			with: createdBy
		});
		return groups
			.filter(group => canView(user, group))
			.map(({ notes: _notes, ...group }) => ({
				...group,
				editable: canEdit(user, group)
			}));
	}
});

export const upsertTalentGroup = serverFunction({
	input: TalentGroupForm,
	session: () => getUser('supporter').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const current = await db.query.talentGroup.findFirst({
			where: { id: input.id }
		});
		if (current && !canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to edit this class'
			});

		const now = new Date();
		const values = {
			name: input.name,
			slug: input.slug?.trim() ? input.slug.trim() : null,
			icon: input.icon,
			color: input.color,
			visibility: input.visibility
		};

		await (
			current
				? db
						.update(talentGroup)
						.set({ ...values, updatedAt: now })
						.where(eq(talentGroup.id, input.id))
				: db.insert(talentGroup).values({
						...values,
						id: input.id,
						createdById: user.id,
						createdAt: now,
						updatedAt: now
					})
		).catch(uniqueSlugException);

		for (const tag of [
			'talentGroups',
			...itemWriteTags(
				'talentGroups',
				{
					...values,
					id: input.id,
					createdById: current?.createdById ?? user.id
				},
				current
			)
		])
			updateTag(tag);
	}
});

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
			.map(group => ({
				id: group.id,
				name: group.name,
				icon: group.icon,
				slug: group.slug,
				color: group.color
			}));
	}
});
