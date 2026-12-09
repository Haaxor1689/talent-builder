'use server';

import { and, EmptyFilter, eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { z } from 'zod';

import { itemWriteTags } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import {
	collection,
	collectionGroup,
	collectionTree
} from '#server/db/schema.ts';
import { serverFunction } from '#server/helpers.ts';
import { CollectionForm, CollectionsFilters } from '#server/schemas.ts';
import { canEdit, canView } from '#utils/auth.ts';
import { createCollectionGroups } from '#utils/collection.ts';
import { Errors } from '#utils/errors.ts';

import { columns, createdBy, getUser, uniqueSlugException } from '.';

export const listInfiniteCollections = serverFunction({
	input: CollectionsFilters.extend({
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

		const items = await db.query.collection.findMany({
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
					{ createdById: whereAcc.length ? { in: whereAcc } : EmptyFilter }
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

export const upsertCollection = serverFunction({
	input: CollectionForm,
	session: () => getUser('supporter').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const current = await db.query.collection.findFirst({
			where: { id: input.id }
		});

		const now = new Date();
		const { groups: inputGroups, ...values } = input;
		const groups = current ? inputGroups : createCollectionGroups(inputGroups);
		const groupRows = Object.entries(groups).map(([groupId, group]) => ({
			collectionId: input.id,
			groupId,
			position: group.position,
			notes: group.notes?.trim() ? group.notes : null,
			trees: group.trees
		}));

		if (current && !canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to edit this collection'
			});

		await db
			.transaction(async tx => {
				if (!current) {
					await tx.insert(collection).values({
						...values,
						createdById: user.id,
						createdAt: now,
						updatedAt: now
					});
				} else {
					await tx
						.update(collection)
						.set({
							...values,
							createdById: current.createdById,
							createdAt: current.createdAt,
							updatedAt: now
						})
						.where(eq(collection.id, input.id));
				}

				await tx
					.delete(collectionGroup)
					.where(eq(collectionGroup.collectionId, input.id));
				if (groupRows.length)
					await tx.insert(collectionGroup).values(groupRows);
			})
			.catch(uniqueSlugException);

		for (const tag of itemWriteTags(
			'collections',
			{ ...input, createdById: current ? current.createdById : user.id },
			current
		))
			updateTag(tag);
	}
});

export const deleteCollection = serverFunction({
	input: z.object({ id: z.string() }),
	session: () => getUser('supporter').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const current = await db.query.collection.findFirst({
			where: { id: input.id }
		});

		if (!canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to delete this collection'
			});

		await db.transaction(async tx => {
			await tx
				.delete(collectionTree)
				.where(eq(collectionTree.collectionId, input.id));
			await tx
				.delete(collectionGroup)
				.where(eq(collectionGroup.collectionId, input.id));
			await tx.delete(collection).where(eq(collection.id, input.id));
		});

		updateTag(`collections:id:${input.id}`);
	}
});

export const addCollectionTree = serverFunction({
	input: z.object({ collectionId: z.string(), treeId: z.string() }),
	session: () => getUser('user').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const current = await db.query.collection.findFirst({
			where: { id: input.collectionId }
		});
		if (!current) throw Errors.generic({ message: 'Collection not found' });
		if (!canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to edit this collection'
			});

		await db.transaction(async tx => {
			await tx.insert(collectionTree).values({
				collectionId: input.collectionId,
				treeId: input.treeId
			});

			await tx
				.update(collection)
				.set({ updatedAt: new Date() })
				.where(eq(collection.id, input.collectionId));
		});

		updateTag(`collections:id:${input.collectionId}`);
	}
});

export const removeCollectionTree = serverFunction({
	input: z.object({ collectionId: z.string(), treeId: z.string() }),
	session: () => getUser('user').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const current = await db.query.collection.findFirst({
			where: { id: input.collectionId }
		});
		if (!current) throw Errors.generic({ message: 'Collection not found' });
		if (!canEdit(user, current))
			throw Errors.unauthorized({
				message: 'You do not have permission to edit this collection'
			});

		// Clear the tree from any tab it is assigned to
		const groups = await db.query.collectionGroup.findMany({
			where: { collectionId: input.collectionId }
		});
		const affectedGroups = groups.filter(g => g.trees.includes(input.treeId));

		await db.transaction(async tx => {
			await tx
				.delete(collectionTree)
				.where(
					and(
						eq(collectionTree.collectionId, input.collectionId),
						eq(collectionTree.treeId, input.treeId)
					)
				);

			for (const group of affectedGroups) {
				const trees = group.trees.map(id => (id === input.treeId ? '' : id));
				await tx
					.update(collectionGroup)
					.set({ trees })
					.where(
						and(
							eq(collectionGroup.collectionId, group.collectionId),
							eq(collectionGroup.groupId, group.groupId)
						)
					);
			}

			await tx
				.update(collection)
				.set({ updatedAt: new Date() })
				.where(eq(collection.id, input.collectionId));
		});

		updateTag(`collections:id:${input.collectionId}`);
	}
});

export const listTreeCollections = serverFunction({
	input: z.object({ treeId: z.string() }),
	query: async input =>
		await db.query.collectionTree.findMany({
			where: { treeId: input.treeId },
			with: { collection: { with: createdBy } }
		}),
	transform: async items => {
		const user = await getUser();
		return items.filter(i => canView(user, i.collection));
	}
});

export const listEditableCollections = serverFunction({
	query: async () =>
		await db.query.collection.findMany({
			with: createdBy
		}),
	transform: async collections => {
		const user = await getUser('supporter');
		return collections.filter(c => canEdit(user, c));
	}
});
