import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';

import {
	collectionTags,
	missingTag,
	tagDependencies,
	treeTags
} from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { serverFunction } from '#server/helpers.ts';
import { TalentForm } from '#server/schemas.ts';

import { columns, createdBy, slugOrId } from '.';

const findCollectionByIdOrSlug = (value: string) =>
	db.query.collection.findFirst({
		where: slugOrId(value),
		...columns('id', 'createdById'),
		with: { groups: columns('trees') }
	});

export const getCollection = serverFunction({
	input: z.object({ slugOrId: z.string() }),
	query: async input => {
		'use cache';
		cacheLife('weeks');

		const r = await db.query.collection.findFirst({
			where: slugOrId(input.slugOrId),
			with: {
				...createdBy,
				groups: {
					...columns('groupId', 'position', 'notes', 'trees'),
					orderBy: { position: 'asc', groupId: 'asc' },
					with: {
						group: columns('id', 'name', 'slug', 'icon', 'color')
					}
				}
			}
		});
		if (!r) {
			cacheTag(missingTag('collections', input.slugOrId));
			return undefined;
		}
		tagDependencies([
			...collectionTags(r),
			...r.groups.flatMap(({ groupId }) => [
				`talentGroups:id:${groupId}`,
				missingTag('talentGroups', groupId)
			])
		]);
		return {
			...r,
			groups: Object.fromEntries(
				r.groups.map(({ groupId, ...group }) => [groupId, group])
			)
		};
	}
});

export const getCollectionTrees = serverFunction({
	input: z.object({ slugOrId: z.string() }),
	query: async input => {
		'use cache';
		cacheLife('weeks');

		const collection = await findCollectionByIdOrSlug(input.slugOrId);
		if (!collection) {
			cacheTag(missingTag('collections', input.slugOrId));
			return [];
		}
		tagDependencies(collectionTags(collection));

		const items = await db.query.collectionTree.findMany({
			where: { collectionId: collection.id },
			with: { tree: { with: createdBy } }
		});
		for (const item of items) {
			cacheTag(
				`collections:id:${item.collectionId}`,
				`talentTrees:id:${item.treeId}`
			);
			if (item.tree) tagDependencies(treeTags(item.tree));
			else cacheTag(missingTag('talentTrees', item.treeId));
		}
		return items
			.filter(item => item.tree)
			.map(item => TalentForm.parse(item.tree));
	}
});
