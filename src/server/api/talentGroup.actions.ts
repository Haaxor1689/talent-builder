'use server';

import { EmptyFilter, eq } from 'drizzle-orm';
import { cacheLife, cacheTag, updateTag } from 'next/cache';
import { z } from 'zod';

import { itemWriteTags } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { talentGroup } from '#server/db/schema.ts';
import { serverFunction } from '#server/helpers.ts';
import { ClassesFilters, TalentGroupForm } from '#server/schemas.ts';
import { canEdit, canView } from '#utils/auth.ts';
import { Errors } from '#utils/errors.ts';

import { columns, createdBy, getUser, slugOrId, uniqueSlugException } from '.';

export const listInfiniteTalentGroups = serverFunction({
	input: ClassesFilters.extend({
		limit: z.number().int().min(1).max(100).optional(),
		cursor: z.number().int().min(0).optional()
	}),
	session: () => getUser().then(u => (u ? { id: u.id, role: u.role } : null)),
	query: async (input, user) => {
		const { limit = 32, cursor: offset = 0 } = input;
		const authors = input.from
			? (
					await db.query.user.findMany({
						where: { name: { like: `%${input.from}%` } },
						...columns('id')
					})
				).map(author => author.id)
			: [];
		if (input.from && !authors.length)
			return { items: [], nextCursor: undefined };

		const items = await db.query.talentGroup.findMany({
			limit: limit + 1,
			offset,
			orderBy: { updatedAt: 'desc', id: 'asc' },
			where: {
				AND: [
					{
						OR:
							user?.role !== 'admin'
								? [
										{ visibility: 'public' },
										{ createdById: user?.id ?? EmptyFilter }
									]
								: EmptyFilter
					},
					{ name: input.name ? { like: `%${input.name}%` } : EmptyFilter },
					{ createdById: authors.length ? { in: authors } : EmptyFilter }
				]
			},
			with: createdBy
		});
		const hasMore = items.length > limit;
		if (hasMore) items.pop();
		return {
			items: items.map(({ notes: _notes, ...group }) => ({
				...group,
				editable: canEdit(user, group)
			})),
			nextCursor: hasMore ? offset + items.length : undefined
		};
	}
});

export const getTalentGroupForPicker = serverFunction({
	input: z.object({ slugOrId: z.string() }),
	session: () => getUser().then(u => (u ? { id: u.id, role: u.role } : null)),
	query: async (input, user) => {
		const group = await db.query.talentGroup.findFirst({
			where: slugOrId(input.slugOrId),
			...columns(
				'id',
				'slug',
				'name',
				'icon',
				'color',
				'visibility',
				'createdById'
			)
		});
		if (!group || !canView(user, group)) return null;
		return {
			id: group.id,
			slug: group.slug,
			name: group.name,
			icon: group.icon,
			color: group.color
		};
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
