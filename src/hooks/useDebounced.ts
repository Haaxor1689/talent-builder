import { debounce, isEqual } from 'es-toolkit';
import { useEffect, useState } from 'react';

const useDebounced = <T>(value: T, wait = 300) => {
	const [state, setState] = useState(value);
	const [debounced] = useState(() => debounce(setState, wait));
	useEffect(() => {
		if (isEqual(value, state)) return;
		debounced(value);
	}, [value, state, debounced]);
	return state;
};

export default useDebounced;
