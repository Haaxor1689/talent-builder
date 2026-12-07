import { type Metadata } from 'next';

import ClassDialog from '#components/class/ClassDialog.tsx';
import PageTitle from '#components/layout/PageTitle.tsx';

import ClassesGrid from './ClassesGrid';

export const metadata: Metadata = {
	title: 'Collection Classes',
	description: 'Browse classes available in talent collections',
	alternates: { canonical: '/collections/classes' }
};

const Page = () => (
	<>
		<PageTitle title="Collection Classes">
			<ClassDialog />
		</PageTitle>
		<ClassesGrid />
	</>
);

export default Page;
