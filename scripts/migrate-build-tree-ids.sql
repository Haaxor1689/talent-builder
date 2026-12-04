-- Run before `bun db:push` so existing builds keep their trees when the
-- tree0Id/tree1Id/tree2Id columns are replaced by a single JSON treeIds column.
ALTER TABLE "talent-builder_savedBuild" ADD COLUMN treeIds text NOT NULL DEFAULT '[]';
UPDATE "talent-builder_savedBuild" SET treeIds = json_array(tree0Id, tree1Id, tree2Id);
