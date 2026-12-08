DELETE FROM `collectionGroup`
WHERE trim(
	COALESCE(`notes`, ''),
	char(9) || char(10) || char(11) || char(12) || char(13) || ' '
) = ''
	AND replace(`trees`, ',', '') = '';
