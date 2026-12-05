import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

import TalentCalculator from '#components/calculator/TalentCalculator.tsx';
import { env } from '#env.js';
import { getSavedBuild } from '#server/api/savedBuilds.ts';
import { getTalentGroup } from '#server/api/talentGroup.ts';
import { getTalentTree } from '#server/api/talentTree.ts';
import { CalculatorParams } from '#server/schemas.ts';
import { getIconPath, invoke } from '#utils/index.ts';

type Props = PageProps<'/calculator/[id]'>;

export const generateMetadata = async ({
	params
}: Props): Promise<Metadata> => {
	const { id } = await params;
	const savedBuild = await invoke(getSavedBuild({ id }));
	if (!savedBuild)
		return {
			title: 'Build Not Found',
			description: 'This talent build could not be found.',
			robots: { index: false, follow: false }
		};
	const cls = await invoke(getTalentGroup({ slugOrId: savedBuild.class }));
	const authorName = savedBuild.createdBy.name || 'unknown creator';
	return {
		title: `${savedBuild.name || cls?.name}`,
		description: `Talent build created by ${authorName}`,
		icons: [{ rel: 'icon', url: getIconPath(cls?.icon, env.DEPLOY_URL) }],
		alternates: {
			canonical: `/calculator/${savedBuild.slug ?? savedBuild.id}`
		}
	};
};

const Page = async ({ params, searchParams }: Props) => {
	const { id } = await params;
	const parsed = CalculatorParams.safeParse(await searchParams);
	if (!parsed.success) return notFound();

	if (!id || id === 'undefined') return notFound();
	const savedBuild = await invoke(getSavedBuild({ id }));
	if (!savedBuild) return notFound();

	const paramTrees = parsed.data.trees ?? [];
	const treeIds = Array.from(
		{ length: Math.max(paramTrees.length, savedBuild.treeIds.length) },
		(_, i) => paramTrees[i] ?? savedBuild.treeIds[i] ?? ''
	);
	const trees = await Promise.all(
		treeIds.map(slugOrId =>
			slugOrId ? invoke(getTalentTree({ slugOrId })) : undefined
		)
	);

	return (
		<TalentCalculator
			trees={trees}
			treeIds={treeIds}
			values={savedBuild}
			initialSearch={parsed.data}
		/>
	);
};

export default Page;
