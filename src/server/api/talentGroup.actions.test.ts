import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

import { relations } from '#server/db/relations.ts';

const client = createClient({ url: 'file::memory:' });
await client.batch([
	`CREATE TABLE user (
		id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
		emailVerified INTEGER NOT NULL, image TEXT, createdAt INTEGER NOT NULL,
		updatedAt INTEGER NOT NULL, role TEXT NOT NULL
	)`,
	`CREATE TABLE talentGroup (
		id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT, visibility TEXT NOT NULL,
		notes TEXT, icon TEXT NOT NULL, color TEXT, createdById TEXT NOT NULL,
		createdAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL
	)`,
	`INSERT INTO user VALUES
		('alice', 'Alice', 'alice@example.test', 1, NULL, 1, 1, 'user'),
		('bob', 'Bob', 'bob@example.test', 1, NULL, 1, 1, 'user')`,
	`INSERT INTO talentGroup VALUES
		('a', 'Arcane', 'arcane', 'public', NULL, 'icon', NULL, 'alice', 1, 1),
		('b', 'Arcane Secret', NULL, 'private', NULL, 'icon', NULL, 'bob', 1, 1),
		('c', 'Arcane Own', NULL, 'private', NULL, 'icon', NULL, 'alice', 1, 1),
		('d', 'Warrior', NULL, 'public', NULL, 'icon', NULL, 'bob', 1, 1)`
]);

let user: { id: string; role: 'user' | 'admin' } | null = null;
// @ts-expect-error bun:test has no type declarations in this project
const bunTest = (await import('bun:test')) as {
	mock: { module: (name: string, factory: () => object) => void };
};
bunTest.mock.module('server-only', () => ({}));
bunTest.mock.module('#server/db/index.ts', () => ({
	db: drizzle({ client, relations })
}));
bunTest.mock.module('#auth/server.ts', () => ({
	getSession: async () => (user ? { user } : null)
}));

const { listInfiniteTalentGroups, getTalentGroupForPicker } =
	await import('./talentGroup.actions');

const list = async (input: {
	name?: string;
	from?: string;
	cursor?: number;
	limit?: number;
}) => {
	const result = await listInfiniteTalentGroups({
		name: '',
		from: '',
		...input
	});
	assert.equal(result.ok, true);
	if (!result.ok) throw new Error('Class query failed');
	return result.data;
};

await test('paginates visible classes after applying name and author filters', async () => {
	user = null;
	const first = await list({ name: 'Arcane', limit: 1 });
	assert.deepEqual(
		first.items.map(item => item.id),
		['a']
	);
	assert.equal(first.nextCursor, undefined);
	assert.deepEqual((await list({ from: 'missing' })).items, []);

	user = { id: 'alice', role: 'user' };
	const ownFirst = await list({ name: 'Arcane', from: 'Ali', limit: 1 });
	assert.deepEqual(
		ownFirst.items.map(item => item.id),
		['a']
	);
	assert.equal(ownFirst.nextCursor, 1);
	const ownSecond = await list({
		name: 'Arcane',
		from: 'Ali',
		limit: 1,
		cursor: 1
	});
	assert.deepEqual(
		ownSecond.items.map(item => item.id),
		['c']
	);
	assert.equal(ownSecond.items[0]?.editable, true);
	assert.equal(ownSecond.nextCursor, undefined);

	user = { id: 'alice', role: 'admin' };
	assert.deepEqual(
		(await list({ from: 'Bob' })).items.map(item => item.id),
		['b', 'd']
	);
});

await test('selected class lookup respects visibility and supports slugs', async () => {
	user = null;
	const publicClass = await getTalentGroupForPicker({ slugOrId: 'arcane' });
	assert.ok(publicClass.ok && publicClass.data?.id === 'a');
	const privateClass = await getTalentGroupForPicker({ slugOrId: 'c' });
	assert.ok(privateClass.ok && privateClass.data === null);

	user = { id: 'alice', role: 'user' };
	const ownClass = await getTalentGroupForPicker({ slugOrId: 'c' });
	assert.ok(ownClass.ok && ownClass.data?.id === 'c');
});

await test('orders pages by most recently updated class with stable ties', async () => {
	await client.execute(
		`UPDATE talentGroup SET updatedAt = CASE id
			WHEN 'a' THEN 2 WHEN 'b' THEN 9 ELSE 5 END`
	);
	user = { id: 'alice', role: 'admin' };
	const first = await list({ limit: 2 });
	assert.deepEqual(
		first.items.map(item => item.id),
		['b', 'c']
	);
	assert.equal(first.nextCursor, 2);
	const second = await list({ limit: 2, cursor: first.nextCursor });
	assert.deepEqual(
		second.items.map(item => item.id),
		['d', 'a']
	);
	assert.equal(second.nextCursor, undefined);
});
