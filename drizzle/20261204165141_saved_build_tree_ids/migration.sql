PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_talent-builder_savedBuild` (
	`id` text(10) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`class` integer NOT NULL,
	`treeIds` text NOT NULL,
	`talents` text NOT NULL,
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_talent-builder_savedBuild`(`id`, `name`, `slug`, `class`, `treeIds`, `talents`, `createdById`, `createdAt`, `updatedAt`) SELECT `id`, `name`, `slug`, `class`, json_array(`tree0Id`, `tree1Id`, `tree2Id`), `talents`, `createdById`, `createdAt`, `updatedAt` FROM `talent-builder_savedBuild`;--> statement-breakpoint
DROP TABLE `talent-builder_savedBuild`;--> statement-breakpoint
ALTER TABLE `__new_talent-builder_savedBuild` RENAME TO `talent-builder_savedBuild`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `builds_createdById_idx` ON `talent-builder_savedBuild` (`createdById`);--> statement-breakpoint
CREATE INDEX `builds_createdById_updatedAt_idx` ON `talent-builder_savedBuild` (`createdById`,`updatedAt`);