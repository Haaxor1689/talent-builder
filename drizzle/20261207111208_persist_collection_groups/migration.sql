INSERT OR IGNORE INTO `collectionGroup` (`collectionId`, `groupId`)
SELECT `collection`.`id`, `selected`.`value`
FROM `collection`,
	json_each(
		CASE WHEN json_array_length(`collection`.`groupIds`) = 0
			THEN '["warrior","paladin","hunter","rogue","priest","death-knight","shaman","mage","warlock","druid"]'
			ELSE `collection`.`groupIds`
		END
	) AS `selected`
WHERE `selected`.`type` = 'text';