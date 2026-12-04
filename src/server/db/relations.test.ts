import assert from 'node:assert/strict';
import { test } from 'node:test';

import { schemaCheckFor } from '@better-auth/core/db/internal';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { drizzle } from 'drizzle-orm/libsql';

import { relations } from './relations';
import { UserRoles } from './schema';

const db = drizzle.mock({ relations });

await test('builds relational queries for tables without relationships', () => {
	const supporter = db.query.kofiSupporters
		.findFirst({ where: { discordId: 'discord-id' } })
		.toSQL();
	const account = db.query.account
		.findFirst({ where: { providerId: 'discord', accountId: 'discord-id' } })
		.toSQL();

	assert.ok(supporter.params.includes('discord-id'));
	assert.ok(account.params.includes('discord'));
	assert.ok(account.params.includes('discord-id'));
});

await test('builds nested content and profile queries', () => {
	const collectionTrees = db.query.collectionTrees
		.findMany({
			where: { collectionId: 'collection-id' },
			with: { tree: { with: { createdBy: true } } }
		})
		.toSQL();
	const profile = db.query.user
		.findFirst({
			where: { id: 'user-id' },
			with: { trees: true, builds: true, collections: true }
		})
		.toSQL();

	assert.ok(collectionTrees.params.includes('collection-id'));
	assert.ok(profile.params.includes('user-id'));
});

await test('validates Better Auth adapter schema from relation metadata', async () => {
	const adapter = drizzleAdapter(db, { provider: 'sqlite' })({
		user: {
			additionalFields: {
				role: { type: UserRoles, defaultValue: 'user', input: false }
			}
		}
	});
	const check = schemaCheckFor(adapter);
	assert.ok(check);
	await check();
});
