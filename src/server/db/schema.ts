import { sql } from 'drizzle-orm';
import {
	customType,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text
} from 'drizzle-orm/sqlite-core';
import { nanoid } from 'nanoid';

import { type Talent, type Talents } from '#server/schemas.ts';

// Auth tables

export const UserRoles = ['user', 'supporter', 'admin'] as [
	'user',
	'supporter',
	'admin'
];
export type UserRole = (typeof UserRoles)[number];

export const user = sqliteTable(
	'user',
	{
		id: text('id').primaryKey(),
		name: text('name').notNull(),
		email: text('email').notNull(),
		emailVerified: integer('emailVerified', { mode: 'boolean' }).notNull(),
		image: text('image'),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull(),
		role: text('role', { enum: UserRoles }).default('user').notNull()
	},
	t => [index('user_name_idx').on(t.name)]
);

export const account = sqliteTable(
	'account',
	{
		id: text('id').primaryKey(),
		userId: text('userId').notNull(),
		accountId: text('accountId').notNull(),
		providerId: text('providerId').notNull(),
		providerAccountId: text('providerAccountId'),
		accessToken: text('accessToken'),
		refreshToken: text('refreshToken'),
		accessTokenExpiresAt: integer('accessTokenExpiresAt', {
			mode: 'timestamp'
		}),
		refreshTokenExpiresAt: integer('refreshTokenExpiresAt', {
			mode: 'timestamp'
		}),
		scope: text('scope'),
		idToken: text('idToken'),
		password: text('password'),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [index('account_userId_idx').on(t.userId)]
);

export const session = sqliteTable(
	'session',
	{
		id: text('id').primaryKey(),
		userId: text('userId').notNull(),
		token: text('token').notNull(),
		expiresAt: integer('expiresAt', { mode: 'timestamp' }).notNull(),
		ipAddress: text('ipAddress'),
		userAgent: text('userAgent'),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [index('session_userId_idx').on(t.userId)]
);

export const verification = sqliteTable(
	'verification',
	{
		id: text('id').primaryKey(),
		identifier: text('identifier').notNull(),
		value: text('value').notNull(),
		expiresAt: integer('expiresAt', { mode: 'timestamp' }).notNull(),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [
		index('verification_identifier_idx').on(t.identifier),
		index('verification_identifier_expiresAt_idx').on(t.identifier, t.expiresAt)
	]
);

export const kofiSupporter = sqliteTable('kofiSupporter', {
	discordId: text('discordId').primaryKey(),
	createdAt: integer('createdAt', { mode: 'timestamp' }).notNull()
});

// Content tables

export const ItemVisibility = ['public', 'private'] as const;
export type ItemVisibilityType = (typeof ItemVisibility)[number];

export const talentTree = sqliteTable(
	'talentTree',
	{
		id: text('id', { length: 36 })
			.primaryKey()
			.$default(() => nanoid(10)),
		name: text('name', { length: 255 }).notNull(),
		slug: text('slug', { length: 255 }).unique(),
		visibility: text('visibility', { enum: ItemVisibility })
			.default('public')
			.notNull(),
		notes: text('notes'),
		groupId: text('groupId', { length: 36 }).default('').notNull(),
		icon: text('icon', { length: 255 })
			.default('inv_misc_questionmark')
			.notNull(),
		rows: integer('rows').default(7).notNull(),
		talents: text('talents', { mode: 'json' })
			.default('{}')
			.notNull()
			.$type<Talents>(),
		spellbook: text('spellbook', { mode: 'json' })
			.default('[]')
			.notNull()
			.$type<Talent[]>(),
		createdById: text('createdById', { length: 255 }).notNull(),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [
		index('trees_createdById_idx').on(t.createdById),
		index('trees_name_idx').on(t.name),
		index('trees_visibility_idx').on(t.visibility),
		index('trees_rows_idx').on(t.rows),
		index('trees_groupId_idx').on(t.groupId),
		index('trees_visibility_createdById_updatedAt_idx').on(
			t.visibility,
			t.createdById,
			t.updatedAt
		),
		index('trees_createdById_updatedAt_idx').on(t.createdById, t.updatedAt)
	]
);

export const talentGroup = sqliteTable(
	'talentGroup',
	{
		id: text('id', { length: 36 })
			.primaryKey()
			.$default(() => nanoid(10)),
		name: text('name', { length: 255 }).notNull(),
		slug: text('slug', { length: 255 }).unique(),
		visibility: text('visibility', { enum: ItemVisibility })
			.default('public')
			.notNull(),
		notes: text('notes'),
		icon: text('icon', { length: 255 })
			.default('inv_misc_questionmark')
			.notNull(),
		color: text('color', { length: 32 }),
		createdById: text('createdById', { length: 255 }).notNull(),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [
		index('groups_createdById_idx').on(t.createdById),
		index('groups_name_idx').on(t.name),
		index('groups_visibility_idx').on(t.visibility)
	]
);

export const collectionTree = sqliteTable(
	'collectionTree',
	{
		collectionId: text('collectionId', { length: 11 }).notNull(),
		treeId: text('treeId', { length: 36 }).notNull()
	},
	t => [
		primaryKey({ columns: [t.collectionId, t.treeId] }),
		index('collectionTrees_collectionId_idx').on(t.collectionId),
		index('collectionTrees_treeId_idx').on(t.treeId)
	]
);

export const collection = sqliteTable(
	'collection',
	{
		id: text('id', { length: 11 })
			.primaryKey()
			.$default(() => nanoid(10)),
		name: text('name', { length: 255 }).notNull(),
		slug: text('slug', { length: 255 }).unique(),
		visibility: text('visibility', { enum: ItemVisibility })
			.default('public')
			.notNull(),
		notes: text('notes'),
		maxPoints: integer('maxPoints'),
		icon: text('icon', { length: 255 })
			.default('inv_misc_questionmark')
			.notNull(),
		groupIds: text('groupIds', { mode: 'json' })
			.default('[]')
			.notNull()
			.$type<string[]>(),
		createdById: text('createdById', { length: 255 }).notNull(),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [
		index('collections_createdById_idx').on(t.createdById),
		index('collections_name_idx').on(t.name),
		index('collections_visibility_idx').on(t.visibility),
		index('collections_updatedAt_idx').on(t.updatedAt)
	]
);

/** Comma separated list of ids, where an empty value marks a skipped slot. */
const idList = customType<{ data: string[]; driverData: string }>({
	dataType: () => 'text',
	toDriver: value => {
		const list = [...value];
		while (list.length && !list[list.length - 1]) list.pop();
		return list.join(',');
	},
	fromDriver: value => (value ? value.split(',') : [])
});

export const collectionGroup = sqliteTable(
	'collectionGroup',
	{
		collectionId: text('collectionId', { length: 11 }).notNull(),
		groupId: text('groupId', { length: 36 }).notNull(),
		position: integer('position').default(0).notNull(),
		notes: text('notes'),
		trees: idList('trees')
			.default(sql`''`)
			.notNull()
	},
	t => [primaryKey({ columns: [t.collectionId, t.groupId] })]
);

export const savedBuild = sqliteTable(
	'savedBuild',
	{
		id: text('id', { length: 10 })
			.primaryKey()
			.$default(() => nanoid(10)),
		name: text('name', { length: 255 }).notNull(),
		slug: text('slug', { length: 255 }).unique(),
		class: text('class', { length: 255 }).notNull(),
		maxPoints: integer('maxPoints'),
		treeIds: text('treeIds', { mode: 'json' }).$type<string[]>().notNull(),
		talents: text('talents').notNull(),
		createdById: text('createdById', { length: 255 }).notNull(),
		createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull()
	},
	t => [
		index('builds_createdById_idx').on(t.createdById),
		index('builds_createdById_updatedAt_idx').on(t.createdById, t.updatedAt)
	]
);
