'use server';

import { eq } from 'drizzle-orm';
import { omit } from 'es-toolkit';
import { updateTag } from 'next/cache';
import { z } from 'zod';

import { bitPack, unpackPoints } from '#components/calculator/utils.ts';
import { itemWriteTags } from '#server/cacheTags.ts';
import { db } from '#server/db/index.ts';
import { savedBuild } from '#server/db/schema.ts';
import { serverFunction } from '#server/helpers.ts';
import { BuildForm } from '#server/schemas.ts';
import { canEdit } from '#utils/auth.ts';
import { Errors } from '#utils/errors.ts';

import { createdBy, getUser, uniqueSlugException } from './index';

export const upsertSavedBuild = serverFunction({
	input: BuildForm.extend({ treeIds: z.array(z.string()).min(1) }),
	session: () => getUser('user').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const { points, ...restInput } = input;

		const entry = await db.query.savedBuild.findFirst({
			where: { id: restInput.id }
		});

		if (!entry) {
			await db
				.insert(savedBuild)
				.values({
					...restInput,
					maxPoints: input.maxPoints ?? null,
					talents: bitPack(points),
					createdById: user.id,
					createdAt: new Date(),
					updatedAt: new Date()
				})
				.catch(uniqueSlugException);
		} else {
			if (!canEdit(user, entry))
				throw Errors.unauthorized({
					message: 'You do not have permission to edit this build'
				});

			await db
				.update(savedBuild)
				.set({
					...omit(restInput, ['createdBy', 'createdById', 'createdAt']),
					maxPoints: input.maxPoints ?? null,
					talents: bitPack(points),
					updatedAt: new Date()
				})
				.where(eq(savedBuild.id, restInput.id))
				.catch(uniqueSlugException);
		}

		for (const tag of itemWriteTags(
			'savedBuilds',
			{ ...restInput, createdById: entry ? entry.createdById : user.id },
			entry
		))
			updateTag(tag);

		const build = await db.query.savedBuild.findFirst({
			where: { id: restInput.id },
			with: createdBy
		});
		if (!build)
			throw Errors.generic({ message: 'Saved build could not be retrieved' });

		return {
			...build,
			maxPoints: build.maxPoints ?? undefined,
			points: unpackPoints(build.talents)
		};
	}
});

export const deleteSavedBuild = serverFunction({
	input: z.object({ id: z.string() }),
	session: () => getUser('user').then(u => ({ id: u.id, role: u.role })),
	query: async (input, user) => {
		const entry = await db.query.savedBuild.findFirst({
			where: { id: input.id }
		});

		if (!canEdit(user, entry))
			throw Errors.unauthorized({
				message: 'You do not have permission to delete this build'
			});

		await db.delete(savedBuild).where(eq(savedBuild.id, input.id));
		updateTag(`savedBuilds:id:${input.id}`);
	}
});
