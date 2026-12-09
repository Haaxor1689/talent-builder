import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

import TalentCalculator from '#components/calculator/TalentCalculator.tsx';
import PageTitle from '#components/layout/PageTitle.tsx';
import { env } from '#env.js';
import { getTalentGroup } from '#server/api/talentGroup.ts';
import { getTalentTree } from '#server/api/talentTree.ts';
import { CalculatorParams } from '#server/schemas.ts';
import { getIconPath, invoke } from '#utils/index.ts';

type Props = PageProps<'/calculator'>;

export const generateMetadata = async ({
	searchParams
}: Props): Promise<Metadata> => {
	const rawSearchParams = await searchParams;
	const hasCustomState = Object.keys(rawSearchParams).length > 0;
	const parsed = CalculatorParams.safeParse(rawSearchParams);
	if (!parsed.success)
		return {
			title: 'Talent Calculator',
			description:
				'Plan a custom build using up to three talent trees in the Talent Calculator.',
			robots: { index: false, follow: false },
			alternates: { canonical: '/calculator' }
		};

	const trees = await Promise.all(
		(parsed.data.trees ?? []).map(slugOrId =>
			slugOrId ? invoke(getTalentTree({ slugOrId })) : undefined
		)
	);

	const classInfo = await invoke(
		getTalentGroup({ slugOrId: trees.find(tree => tree?.groupId)?.groupId })
	);
	const className = classInfo ? `${classInfo.name} ` : '';
	const treeNames = trees
		.map(t => t?.name)
		.filter((name): name is string => Boolean(name));
	return {
		title: `${className} Talent Calculator`,
		description: treeNames.length
			? `Custom ${className}talent tree calculator with trees: ${treeNames.join(', ')}`
			: `Custom ${className}talent tree calculator`,
		robots: { index: !hasCustomState, follow: !hasCustomState },
		icons: [{ rel: 'icon', url: getIconPath(classInfo?.icon, env.DEPLOY_URL) }],
		alternates: { canonical: '/calculator' }
	};
};

const Page = async ({ searchParams }: Props) => {
	const parsed = CalculatorParams.safeParse(await searchParams);
	if (!parsed.success) return notFound();

	const treeIds = (parsed.data.trees ?? []).map(id => id ?? '');
	const trees = await Promise.all(
		treeIds.map(slugOrId =>
			slugOrId ? invoke(getTalentTree({ slugOrId })) : undefined
		)
	);

	return (
		<>
			<PageTitle title="Talent Calculator" />
			<TalentCalculator
				trees={trees}
				treeIds={treeIds}
				initialSearch={parsed.data}
				isNew
			/>
		</>
	);
};

export default Page;
