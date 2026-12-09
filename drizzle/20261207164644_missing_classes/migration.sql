INSERT INTO `talentGroup` (`id`, `name`, `slug`, `visibility`, `icon`, `color`, `createdById`, `createdAt`, `updatedAt`)
SELECT `id`, `name`, `id`, 'public', `icon`, `color`, '63ecb211-ef62-46a2-8688-06f4e999cfe0',
	`baseTime` + `ord`, `baseTime` + `ord`
FROM (
	SELECT 'monk' AS `id`, 'Monk' AS `name`, 'https://wow.zamimg.com/images/wow/icons/large/class_monk.jpg' AS `icon`, '#00FF98' AS `color`, 1 AS `ord`
	UNION ALL SELECT 'demon-hunter', 'Demon Hunter', 'https://wow.zamimg.com/images/wow/icons/large/class_demonhunter.jpg', '#A330C9', 2
	UNION ALL SELECT 'evoker', 'Evoker', 'https://wow.zamimg.com/images/wow/icons/large/class_evoker.jpg', '#33937F', 3
), (
	SELECT MAX(CAST(strftime('%s', 'now') AS integer), COALESCE(MAX(`createdAt`), 0)) AS `baseTime`
	FROM `talentGroup`
);