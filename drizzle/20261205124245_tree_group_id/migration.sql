ALTER TABLE `talentTree` ADD `groupId` text(36) DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE `talentTree` SET `groupId` = CASE `class` WHEN 1 THEN 'warrior' WHEN 2 THEN 'paladin' WHEN 4 THEN 'hunter' WHEN 8 THEN 'rogue' WHEN 16 THEN 'priest' WHEN 32 THEN 'death-knight' WHEN 64 THEN 'shaman' WHEN 128 THEN 'mage' WHEN 256 THEN 'warlock' WHEN 1024 THEN 'druid' ELSE '' END;--> statement-breakpoint
DROP INDEX `trees_class_idx`;--> statement-breakpoint
CREATE INDEX `trees_groupId_idx` ON `talentTree` (`groupId`);--> statement-breakpoint
ALTER TABLE `talentTree` DROP COLUMN `class`;