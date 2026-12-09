ALTER TABLE `collectionGroup` ADD `position` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
WITH `ordered` AS (
	SELECT `collectionId`, `groupId`, ROW_NUMBER() OVER (
		PARTITION BY `collectionId`
		ORDER BY CASE `groupId`
			WHEN 'warrior' THEN 0
			WHEN 'paladin' THEN 1
			WHEN 'hunter' THEN 2
			WHEN 'rogue' THEN 3
			WHEN 'priest' THEN 4
			WHEN 'death-knight' THEN 5
			WHEN 'shaman' THEN 6
			WHEN 'mage' THEN 7
			WHEN 'warlock' THEN 8
			WHEN 'druid' THEN 9
			ELSE 10
		END, `groupId`
	) - 1 AS `position`
	FROM `collectionGroup`
)
UPDATE `collectionGroup`
SET `position` = (
	SELECT `ordered`.`position` FROM `ordered`
	WHERE `ordered`.`collectionId` = `collectionGroup`.`collectionId`
		AND `ordered`.`groupId` = `collectionGroup`.`groupId`
);