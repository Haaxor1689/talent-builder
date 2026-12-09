CREATE TABLE `talentGroup` (
	`id` text(36) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`visibility` text DEFAULT 'public' NOT NULL,
	`notes` text,
	`icon` text(255) DEFAULT 'inv_misc_questionmark' NOT NULL,
	`color` text(32),
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `collection` ADD `groupIds` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_savedBuild` (
	`id` text(10) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`class` text(255) NOT NULL,
	`maxPoints` integer,
	`treeIds` text NOT NULL,
	`talents` text NOT NULL,
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_savedBuild`(`id`, `name`, `slug`, `class`, `maxPoints`, `treeIds`, `talents`, `createdById`, `createdAt`, `updatedAt`) SELECT `id`, `name`, `slug`, CASE `class` WHEN 1 THEN 'warrior' WHEN 2 THEN 'paladin' WHEN 4 THEN 'hunter' WHEN 8 THEN 'rogue' WHEN 16 THEN 'priest' WHEN 32 THEN 'death-knight' WHEN 64 THEN 'shaman' WHEN 128 THEN 'mage' WHEN 256 THEN 'warlock' WHEN 1024 THEN 'druid' ELSE '' END, `maxPoints`, `treeIds`, `talents`, `createdById`, `createdAt`, `updatedAt` FROM `savedBuild`;--> statement-breakpoint
DROP TABLE `savedBuild`;--> statement-breakpoint
ALTER TABLE `__new_savedBuild` RENAME TO `savedBuild`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `builds_createdById_idx` ON `savedBuild` (`createdById`);--> statement-breakpoint
CREATE INDEX `builds_createdById_updatedAt_idx` ON `savedBuild` (`createdById`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `groups_createdById_idx` ON `talentGroup` (`createdById`);--> statement-breakpoint
CREATE INDEX `groups_name_idx` ON `talentGroup` (`name`);--> statement-breakpoint
CREATE INDEX `groups_visibility_idx` ON `talentGroup` (`visibility`);--> statement-breakpoint
-- Groups are listed by createdAt, so each built-in group is offset by a second to keep the class order
INSERT INTO `talentGroup` (`id`, `name`, `slug`, `visibility`, `icon`, `color`, `createdById`, `createdAt`, `updatedAt`) SELECT `id`, `name`, `id`, 'public', `icon`, `color`, '63ecb211-ef62-46a2-8688-06f4e999cfe0', CAST(strftime('%s', 'now') AS integer) + `ord`, CAST(strftime('%s', 'now') AS integer) + `ord` FROM (
	SELECT 'warrior' AS `id`, 'Warrior' AS `name`, 'class_warrior' AS `icon`, '#C79C6E' AS `color`, 0 AS `ord`
	UNION ALL SELECT 'paladin', 'Paladin', 'class_paladin', '#F58CBA', 1
	UNION ALL SELECT 'hunter', 'Hunter', 'class_hunter', '#ABD473', 2
	UNION ALL SELECT 'rogue', 'Rogue', 'class_rogue', '#FFF569', 3
	UNION ALL SELECT 'priest', 'Priest', 'class_priest', '#FFFFFF', 4
	UNION ALL SELECT 'death-knight', 'Death Knight', 'class_deathknight', '#C41F3A', 5
	UNION ALL SELECT 'shaman', 'Shaman', 'class_shaman', '#0070DE', 6
	UNION ALL SELECT 'mage', 'Mage', 'class_mage', '#40C7EB', 7
	UNION ALL SELECT 'warlock', 'Warlock', 'class_warlock', '#8787ED', 8
	UNION ALL SELECT 'druid', 'Druid', 'class_druid', '#FF7D0A', 9
);--> statement-breakpoint
UPDATE `collection` SET `assignedTrees` = COALESCE((SELECT json_group_object(CASE substr(`key`, 1, instr(`key`, ':') - 1) WHEN '1' THEN 'warrior' WHEN '2' THEN 'paladin' WHEN '4' THEN 'hunter' WHEN '8' THEN 'rogue' WHEN '16' THEN 'priest' WHEN '32' THEN 'death-knight' WHEN '64' THEN 'shaman' WHEN '128' THEN 'mage' WHEN '256' THEN 'warlock' WHEN '1024' THEN 'druid' END || substr(`key`, instr(`key`, ':')), `value`) FROM json_each(`collection`.`assignedTrees`) WHERE instr(`key`, ':') > 0 AND substr(`key`, 1, instr(`key`, ':') - 1) IN ('1', '2', '4', '8', '16', '32', '64', '128', '256', '1024')), '{}');--> statement-breakpoint
UPDATE `collection` SET `classNotes` = COALESCE((SELECT json_group_object(CASE `key` WHEN '1' THEN 'warrior' WHEN '2' THEN 'paladin' WHEN '4' THEN 'hunter' WHEN '8' THEN 'rogue' WHEN '16' THEN 'priest' WHEN '32' THEN 'death-knight' WHEN '64' THEN 'shaman' WHEN '128' THEN 'mage' WHEN '256' THEN 'warlock' WHEN '1024' THEN 'druid' END, `value`) FROM json_each(`collection`.`classNotes`) WHERE `key` IN ('1', '2', '4', '8', '16', '32', '64', '128', '256', '1024')), '{}');--> statement-breakpoint
UPDATE `collection` SET `icon` = 'https://talent-builder.haaxor1689.dev/turtle.png' WHERE `createdById` = '63ecb211-ef92-46a2-8688-06f4e999cfe0';