import { nanoid } from 'nanoid';
import { z } from 'zod';

import {
	trimTrailingEmpty,
	unpackPoints
} from '#components/calculator/utils.ts';
import { normalizeGroupId } from '#utils/classes.ts';

import { ItemVisibility, UserRoles } from './db/schema';

export const Talent = z.object({
	icon: z.string().default('inv_misc_questionmark'),
	name: z.string().default('New talent'),
	ranks: z.preprocess(
		val =>
			!val || isNaN(Number(val)) ? 1 : Math.max(Math.min(Number(val), 7), 0),
		z.number().min(0).max(7).default(1)
	),
	highlight: z.boolean().default(false),
	description: z.string().nullable().default(null),
	notes: z.string().nullable().default(null),
	requires: z.number().nullable().default(null),
	spellIds: z.string().nullable().default(null)
});
export type Talent = z.infer<typeof Talent>;

const isEmptyTalent = (t?: Talent) =>
	!t || (!t.name && !t.description && !t.ranks);

const Talents = z.preprocess(
	value => {
		if (!Array.isArray(value)) return value;
		// Migrate from array format to object format
		return Object.fromEntries(
			value
				.map((talent, idx) => [`${idx}`, talent] as const)
				.filter(([, talent]) => !isEmptyTalent(talent))
		);
	},
	z.record(z.string(), Talent.optional())
);
export type Talents = z.infer<typeof Talents>;

export const TalentForm = z.object({
	id: z.string().default(nanoid(10)),
	icon: z.string().default('inv_misc_questionmark'),
	name: z.string().default('New talent tree'),
	slug: z.string().nullable().default(null),
	groupId: z.preprocess(normalizeGroupId, z.string().default('')),
	rows: z.number().min(1).max(11).default(7),
	talents: Talents.default({}),
	spellbook: z.array(Talent).default([]),
	visibility: z.enum(ItemVisibility).nullable().default(null),
	notes: z.string().nullable().default(null),
	createdById: z.string().nullable().default(null),
	createdBy: z
		.object({
			name: z.string(),
			image: z.string().nullable(),
			role: z.enum(UserRoles)
		})
		.nullable()
		.default(null),
	createdAt: z.coerce.date().nullable().default(null),
	updatedAt: z.coerce.date().nullable().default(null)
});
export type TalentForm = z.infer<typeof TalentForm>;

export const TreesFilters = z.object({
	name: z.string().optional().default(''),
	from: z.string().optional().default(''),
	class: z.preprocess(normalizeGroupId, z.string().default('')),
	rows: z.coerce.number().optional()
});
export type TreesFilters = z.infer<typeof TreesFilters>;

export const CollectionForm = z.object({
	id: z.string().default(nanoid(10)),
	icon: z.string().default('inv_misc_questionmark'),
	name: z.string().default('New collection'),
	slug: z.string().nullable().default(null),
	visibility: z.enum(ItemVisibility).default('public'),
	notes: z.string().nullable().default(null),
	maxPoints: z.number().int().nonnegative().nullable().default(null),
	groups: z
		.record(
			z.string(),
			z.object({
				position: z.number().int().nonnegative().default(0),
				notes: z.string().nullable().default(null),
				// Tree ids by tab index, empty string marks an unassigned tab
				trees: z.array(z.string()).default([]),
				group: z
					.object({
						id: z.string(),
						name: z.string(),
						slug: z.string().nullable(),
						icon: z.string(),
						color: z.string().nullable()
					})
					.nullable()
					.optional()
			})
		)
		.default({}),
	createdById: z.string().nullable().default(null),
	createdBy: z
		.object({
			name: z.string(),
			image: z.string().nullable(),
			role: z.enum(UserRoles)
		})
		.nullable()
		.default(null),
	createdAt: z.coerce.date().nullable().default(null),
	updatedAt: z.coerce.date().nullable().default(null)
});
export type CollectionForm = z.infer<typeof CollectionForm>;

export const TalentGroupForm = z.object({
	id: z.string().default(() => nanoid(10)),
	icon: z.string().default('inv_misc_questionmark'),
	name: z.string().trim().min(1, 'Name is required').default('New class'),
	slug: z.string().nullable().default(null),
	color: z
		.string()
		.regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a #rrggbb hex value')
		.nullable()
		.default(null),
	visibility: z.enum(ItemVisibility).default('public'),
	createdById: z.string().nullable().default(null),
	createdBy: z
		.object({
			name: z.string(),
			image: z.string().nullable(),
			role: z.enum(UserRoles)
		})
		.nullable()
		.default(null),
	createdAt: z.coerce.date().nullable().default(null),
	updatedAt: z.coerce.date().nullable().default(null)
});
export type TalentGroupForm = z.infer<typeof TalentGroupForm>;

export const CollectionsFilters = z.object({
	name: z.string().optional().default(''),
	from: z.string().optional().default('')
});
export type CollectionsFilters = z.infer<typeof CollectionsFilters>;

export const ClassesFilters = CollectionsFilters;
export type ClassesFilters = z.infer<typeof ClassesFilters>;

export const CalculatorParams = z
	.object({
		trees: z.string().optional(),
		// Legacy per-tree params, merged into `trees`
		t0: z.string().optional(),
		t1: z.string().optional(),
		t2: z.string().optional(),
		t: z
			.string()
			.regex(/^\d*-\d*-\d*$/)
			.optional(),
		points: z.string().optional(),
		maxPoints: z.preprocess(
			value => (value === '' ? null : value),
			z.coerce.number().int().nonnegative().nullish()
		)
	})
	.transform(val => {
		// Unset legacy slots stay `undefined` so they can fall back to a saved build
		const legacyTrees = [val.t0, val.t1, val.t2];
		const trees =
			val.trees !== undefined
				? val.trees.split(',')
				: legacyTrees.some(id => id !== undefined)
					? legacyTrees
					: undefined;
		const rawPoints = val.points ?? val.t;
		return {
			// An empty string is an explicitly empty slot, `undefined` is an unspecified one
			trees: trees && trimTrailingEmpty(trees),
			points: rawPoints === undefined ? undefined : unpackPoints(rawPoints),
			maxPoints: val.maxPoints
		};
	});

export type CalculatorParams = z.infer<typeof CalculatorParams>;

export const BuildForm = z.object({
	id: z.string().default(() => nanoid(10)),
	name: z.string().default(''),
	slug: z.string().nullable().default(null),
	class: z.preprocess(normalizeGroupId, z.string().default('')),
	rows: z.number().min(1).max(11).default(7),
	maxPoints: z.number().int().nonnegative().nullable().default(null),
	points: z.array(z.array(z.number())).default([[], [], []]),
	createdById: z.string().nullable().default(null),
	createdBy: z
		.object({
			name: z.string(),
			image: z.string().nullable(),
			role: z.enum(UserRoles)
		})
		.nullable()
		.default(null),
	createdAt: z.coerce.date().nullable().default(null),
	updatedAt: z.coerce.date().nullable().default(null)
});
export type BuildForm = z.infer<typeof BuildForm>;
