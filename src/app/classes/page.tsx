import { type Metadata } from 'next';

import ClassDialog from '#components/class/ClassDialog.tsx';
import PageTitle from '#components/layout/PageTitle.tsx';

import ClassesFiltersSection from './ClassesFiltersSection';
import ClassesGrid from './ClassesGrid';

export const metadata: Metadata = {
	title: 'Classes',
	description: 'Browse classes available in talent collections',
	alternates: { canonical: '/classes' }
};

const Page = () => (
	<>
		<PageTitle title="Classes">
			<ClassDialog />
		</PageTitle>
		<ClassesFiltersSection />
		<ClassesGrid />
	</>
);

export default Page;
