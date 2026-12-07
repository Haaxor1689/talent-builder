CREATE TABLE `collectionGroup` (
	`collectionId` text(11) NOT NULL,
	`groupId` text(36) NOT NULL,
	`notes` text,
	`trees` text DEFAULT '' NOT NULL,
	CONSTRAINT `collectionGroup_pk` PRIMARY KEY(`collectionId`, `groupId`)
);
--> statement-breakpoint
-- Assigned trees were stored as {"groupId:tab": treeId}, missing tabs become empty list values
INSERT INTO `collectionGroup` (`collectionId`, `groupId`, `trees`)
WITH RECURSIVE `slots` AS (
	SELECT `collection`.`id` AS `collectionId`, substr(`key`, 1, instr(`key`, ':') - 1) AS `groupId`, CAST(substr(`key`, instr(`key`, ':') + 1) AS integer) AS `tab`, `value` AS `treeId`
	FROM `collection`, json_each(`collection`.`assignedTrees`)
	WHERE instr(`key`, ':') > 1 AND substr(`key`, instr(`key`, ':') + 1) != '' AND substr(`key`, instr(`key`, ':') + 1) NOT GLOB '*[^0-9]*' AND `type` = 'text' AND `value` != ''
), `groups` AS (
	SELECT `collectionId`, `groupId`, max(`tab`) AS `maxTab` FROM `slots` GROUP BY `collectionId`, `groupId`
), `build` (`collectionId`, `groupId`, `tab`, `maxTab`, `trees`) AS (
	SELECT `g`.`collectionId`, `g`.`groupId`, 0, `g`.`maxTab`, COALESCE((SELECT `treeId` FROM `slots` `s` WHERE `s`.`collectionId` = `g`.`collectionId` AND `s`.`groupId` = `g`.`groupId` AND `s`.`tab` = 0), '') FROM `groups` `g`
	UNION ALL
	SELECT `b`.`collectionId`, `b`.`groupId`, `b`.`tab` + 1, `b`.`maxTab`, `b`.`trees` || ',' || COALESCE((SELECT `treeId` FROM `slots` `s` WHERE `s`.`collectionId` = `b`.`collectionId` AND `s`.`groupId` = `b`.`groupId` AND `s`.`tab` = `b`.`tab` + 1), '') FROM `build` `b` WHERE `b`.`tab` < `b`.`maxTab`
)
SELECT `collectionId`, `groupId`, `trees` FROM `build` WHERE `tab` = `maxTab`;--> statement-breakpoint
INSERT INTO `collectionGroup` (`collectionId`, `groupId`, `notes`)
SELECT `collection`.`id`, `key`, `value` FROM `collection`, json_each(`collection`.`classNotes`)
WHERE `type` = 'text' AND `value` != ''
ON CONFLICT (`collectionId`, `groupId`) DO UPDATE SET `notes` = excluded.`notes`;--> statement-breakpoint
ALTER TABLE `collection` DROP COLUMN `assignedTrees`;--> statement-breakpoint
ALTER TABLE `collection` DROP COLUMN `classNotes`;