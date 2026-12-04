ALTER TABLE `talent-builder_account` RENAME TO `account`;--> statement-breakpoint
ALTER TABLE `talent-builder_collection` RENAME TO `collection`;--> statement-breakpoint
ALTER TABLE `talent-builder_collectionTree` RENAME TO `collectionTree`;--> statement-breakpoint
ALTER TABLE `talent-builder_kofiSupporter` RENAME TO `kofiSupporter`;--> statement-breakpoint
ALTER TABLE `talent-builder_savedBuild` RENAME TO `savedBuild`;--> statement-breakpoint
ALTER TABLE `talent-builder_session` RENAME TO `session`;--> statement-breakpoint
ALTER TABLE `talent-builder_talentTree` RENAME TO `talentTree`;--> statement-breakpoint
ALTER TABLE `talent-builder_user` RENAME TO `user`;--> statement-breakpoint
ALTER TABLE `talent-builder_verification` RENAME TO `verification`;
--> statement-breakpoint
-- Tables from other projects that shared this database
DROP TABLE IF EXISTS `archive_user`;--> statement-breakpoint
DROP TABLE IF EXISTS `humble-steam-sync_apps`;--> statement-breakpoint
DROP TABLE IF EXISTS `humble-steam-sync_suggestions`;
