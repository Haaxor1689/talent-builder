import { defineRelations } from 'drizzle-orm';

import * as schema from './schema';

export const relations = defineRelations(schema, r => ({
	account: {},
	session: {},
	verification: {},
	kofiSupporter: {},
	user: {
		trees: r.many.talentTree(),
		builds: r.many.savedBuild(),
		collections: r.many.collection(),
		groups: r.many.talentGroup()
	},
	talentGroup: {
		createdBy: r.one.user({
			from: r.talentGroup.createdById,
			to: r.user.id,
			optional: false
		})
	},
	talentTree: {
		createdBy: r.one.user({
			from: r.talentTree.createdById,
			to: r.user.id,
			optional: false
		}),
		collectionTrees: r.many.collectionTree()
	},
	collection: {
		createdBy: r.one.user({
			from: r.collection.createdById,
			to: r.user.id,
			optional: false
		}),
		collectionTrees: r.many.collectionTree(),
		groups: r.many.collectionGroup()
	},
	collectionGroup: {
		collection: r.one.collection({
			from: r.collectionGroup.collectionId,
			to: r.collection.id,
			optional: false
		}),
		group: r.one.talentGroup({
			from: r.collectionGroup.groupId,
			to: r.talentGroup.id
		})
	},
	collectionTree: {
		collection: r.one.collection({
			from: r.collectionTree.collectionId,
			to: r.collection.id,
			optional: false
		}),
		tree: r.one.talentTree({
			from: r.collectionTree.treeId,
			to: r.talentTree.id,
			optional: false
		})
	},
	savedBuild: {
		createdBy: r.one.user({
			from: r.savedBuild.createdById,
			to: r.user.id,
			optional: false
		})
	}
}));
