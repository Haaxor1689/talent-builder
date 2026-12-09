'use client';

import ClassList from '#components/class/ClassList.tsx';
import useSearchParams from '#hooks/useSearchParams.ts';
import { ClassesFilters } from '#server/schemas.ts';

const ClassesGrid = () => {
	const { params, ready } = useSearchParams(ClassesFilters);
	return <ClassList filters={params} enabled={ready} />;
};

export default ClassesGrid;
