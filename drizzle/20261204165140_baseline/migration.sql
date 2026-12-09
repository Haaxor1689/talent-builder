CREATE TABLE IF NOT EXISTS `talent-builder_account` (
	`id` text PRIMARY KEY,
	`userId` text NOT NULL,
	`accountId` text NOT NULL,
	`providerId` text NOT NULL,
	`providerAccountId` text,
	`accessToken` text,
	`refreshToken` text,
	`accessTokenExpiresAt` integer,
	`refreshTokenExpiresAt` integer,
	`scope` text,
	`idToken` text,
	`password` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_collectionTree` (
	`collectionId` text(11) NOT NULL,
	`treeId` text(36) NOT NULL,
	CONSTRAINT `talent-builder_collectionTree_pk` PRIMARY KEY(`collectionId`, `treeId`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_collection` (
	`id` text(11) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`visibility` text DEFAULT 'public' NOT NULL,
	`notes` text,
	`icon` text(255) DEFAULT 'inv_misc_questionmark' NOT NULL,
	`assignedTrees` text DEFAULT '{}' NOT NULL,
	`classNotes` text DEFAULT '{}' NOT NULL,
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_kofiSupporter` (
	`discordId` text PRIMARY KEY,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_savedBuild` (
	`id` text(10) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`class` integer NOT NULL,
	`tree0Id` text(36) NOT NULL,
	`tree1Id` text(36) NOT NULL,
	`tree2Id` text(36) NOT NULL,
	`talents` text(86) NOT NULL,
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_session` (
	`id` text PRIMARY KEY,
	`userId` text NOT NULL,
	`token` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`ipAddress` text,
	`userAgent` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_talentTree` (
	`id` text(36) PRIMARY KEY,
	`name` text(255) NOT NULL,
	`slug` text(255) UNIQUE,
	`visibility` text DEFAULT 'public' NOT NULL,
	`notes` text,
	`class` integer DEFAULT 0 NOT NULL,
	`icon` text(255) DEFAULT 'inv_misc_questionmark' NOT NULL,
	`rows` integer DEFAULT 7 NOT NULL,
	`talents` text DEFAULT '{}' NOT NULL,
	`createdById` text(255) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_user` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`emailVerified` integer NOT NULL,
	`image` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`role` text DEFAULT 'user' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `talent-builder_verification` (
	`id` text PRIMARY KEY,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `account_userId_idx` ON `talent-builder_account` (`userId`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collectionTrees_collectionId_idx` ON `talent-builder_collectionTree` (`collectionId`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collectionTrees_treeId_idx` ON `talent-builder_collectionTree` (`treeId`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collections_createdById_idx` ON `talent-builder_collection` (`createdById`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collections_name_idx` ON `talent-builder_collection` (`name`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collections_visibility_idx` ON `talent-builder_collection` (`visibility`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `collections_updatedAt_idx` ON `talent-builder_collection` (`updatedAt`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `builds_createdById_idx` ON `talent-builder_savedBuild` (`createdById`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `builds_createdById_updatedAt_idx` ON `talent-builder_savedBuild` (`createdById`,`updatedAt`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `session_userId_idx` ON `talent-builder_session` (`userId`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_createdById_idx` ON `talent-builder_talentTree` (`createdById`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_name_idx` ON `talent-builder_talentTree` (`name`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_visibility_idx` ON `talent-builder_talentTree` (`visibility`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_rows_idx` ON `talent-builder_talentTree` (`rows`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_class_idx` ON `talent-builder_talentTree` (`class`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_visibility_createdById_updatedAt_idx` ON `talent-builder_talentTree` (`visibility`,`createdById`,`updatedAt`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `trees_createdById_updatedAt_idx` ON `talent-builder_talentTree` (`createdById`,`updatedAt`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_name_idx` ON `talent-builder_user` (`name`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `verification_identifier_idx` ON `talent-builder_verification` (`identifier`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `verification_identifier_expiresAt_idx` ON `talent-builder_verification` (`identifier`,`expiresAt`);