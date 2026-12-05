'use server';

import { EmptyFilter, eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { z } from 'zod';

import { GameVersions } from '#components/styled/GameVersion.tsx';
import { itemWriteTags } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { talentTree } from '#server/db/schema.ts';
import { serverFunction } from '#server/helpers.ts';
import { TalentForm, TreesFilters } from '#server/schemas.ts';
import { canEdit } from '#utils/auth.ts';
import { Errors } from '#utils/errors.ts';

import { columns, createdBy, getUser, uniqueSlugException } from '.';

export const listInfiniteTalentTrees = serverFunction({
	input: TreesFilters.extend({
		limit: z.number().min(1).max(100).optional(),
		cursor: z.number().optional()
	}),
	session: () => getUser().then(u => ({ id: u?.id, role: u?.role })),
	query: async (input, user) => {
		const { limit = 32, cursor: offset = 0 } = input;

		const whereAcc = input.from
			? (
					await db.query.user.findMany({
						where: { name: { like: `%${input.from}%` } },
						...columns('id')
					})
				).map(a => a.id)
			: [];

		if (input.from && !whereAcc.length)
			return { items: [], nextCursor: undefined };

		const items = await db.query.talentTree.findMany({
			limit: limit + 1,
			offset,
			orderBy: { updatedAt: 'desc' },
			where: {
				AND: [
					{
						OR:
							user.role !== 'admin'
								? [
										{ visibility: 'public' },
										{ createdById: user.id ?? EmptyFilter }
									]
								: EmptyFilter
					},
					{ name: input.name ? { like: `%${input.name}%` } : EmptyFilter },
					{ createdById: whereAcc.length ? { in: whereAcc } : EmptyFilter },
					{ groupId: input.class || EmptyFilter },
					{
						rows:
							// -1 represents "custom" version that is everything except known versions
							input.rows === -1
								? { NOT: { in: GameVersions.map(v => v.rows) } }
								: (input.rows ?? EmptyFilter)
					}
				]
			},
			with: createdBy
		});

		const hasMore = items.length > limit;
		if (hasMore) items.pop();
		return {
			items,
			nextCursor: hasMore ? offset + items.length : undefined
		};
	}
});

export const upsertTalentTree = serverFunction({
	input: TalentForm,
	session: () => getUser('user').then(u => ({ id: u?.id, role: u?.role })),
	query: async (input, user) => {
		const current = await db.query.talentTree.findFirst({
			where: { id: input.id }
		});

		if (input.slug && ['new', 'local'].includes(input.slug))
			throw Errors.generic({
				message:
					'Provided custom URL is already in use. Please choose a different one.'
			});

		const now = new Date();
		if (!current) {
			await db
				.insert(talentTree)
				.values({
					...input,
					visibility: input.visibility ?? 'public',
					createdById: user.id,
					createdAt: now,
					updatedAt: now
				})
				.catch(uniqueSlugException);
		} else {
			if (!canEdit(user, current))
				throw Errors.unauthorized({
					message: 'You do not have permission to edit this tree'
				});

			await db
				.update(talentTree)
				.set({
					...input,
					visibility: input.visibility ?? current.visibility,
					createdById: current.createdById,
					createdAt: current.createdAt,
					updatedAt: now
				})
				.where(eq(talentTree.id, input.id))
				.catch(uniqueSlugException);
		}

		for (const tag of itemWriteTags(
			'talentTrees',
			{ ...input, createdById: current ? current.createdById : user.id },
			current
		))
			updateTag(tag);
	}
});

export const deleteTalentTree = serverFunction({
	input: z.object({ id: z.string() }),
	session: () => getUser('user').then(u => ({ id: u?.id, role: u?.role })),
	query: async (input, user) => {
		const current = await db.query.talentTree.findFirst({
			where: { id: input.id }
		});

		if (!canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to delete this tree'
			});

		await db.delete(talentTree).where(eq(talentTree.id, input.id));

		updateTag(`talentTrees:id:${input.id}`);
	}
});
