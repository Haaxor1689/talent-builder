import { ArrowLeft } from 'lucide-react';
import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

import TalentCalculator from '#components/calculator/TalentCalculator.tsx';
import ClassNotes from '#components/collection/ClassNotes.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import { env } from '#env.js';
import { getCollection } from '#server/api/collection.ts';
import { getTalentGroup } from '#server/api/talentGroup.ts';
import { getTalentTree } from '#server/api/talentTree.ts';
import { CalculatorParams } from '#server/schemas.ts';
import { getCollectionGroupIds } from '#utils/classes.ts';
import { getGroupTabCount } from '#utils/collection.ts';
import { getIconPath, invoke } from '#utils/index.ts';

type Props = PageProps<'/collections/[collection]/[class]'>;

/** Resolves the route's group slug to a group that is part of the collection. */
const resolveGroup = async (params: { collection: string; class: string }) => {
	const [collection, group] = await Promise.all([
		invoke(getCollection({ slugOrId: params.collection })),
		invoke(getTalentGroup({ slugOrId: decodeURIComponent(params.class) }))
	]);
	if (!collection || !group) return undefined;
	if (!getCollectionGroupIds(collection.groupIds).includes(group.id))
		return undefined;
	return { collection, group };
};

export const generateMetadata = async ({
	params
}: Props): Promise<Metadata> => {
	const resolved = await resolveGroup(await params);
	if (!resolved) return notFound();
	const { collection, group } = resolved;

	return {
		title: `${collection.name} ${group.name}`,
		description: `Talent calculator from collection ${collection.name}.`,
		icons: [{ rel: 'icon', url: getIconPath(group.icon, env.DEPLOY_URL) }],
		alternates: {
			canonical: `/collections/${collection.slug ?? collection.id}/${group.slug ?? group.id}`
		}
	};
};

const TalentTreePage = async ({ params, searchParams }: Props) => {
	const routeParams = await params;
	const search = CalculatorParams.safeParse(await searchParams);
	const initialSearch = search.success
		? search.data
		: CalculatorParams.parse({});

	const resolved = await resolveGroup(routeParams);
	if (!resolved) return notFound();
	const { collection, group } = resolved;

	const tabCount = getGroupTabCount(collection.assignedTrees, group.id);
	const treeIds = Array.from(
		{ length: tabCount },
		(_, index) => collection.assignedTrees[`${group.id}:${index}`] ?? ''
	);
	const trees = await Promise.all(
		treeIds.map(id =>
			id ? invoke(getTalentTree({ slugOrId: id })) : undefined
		)
	);
	const groupIds = getCollectionGroupIds(collection.groupIds).filter(
		id => getGroupTabCount(collection.assignedTrees, id) > 0
	);

	return (
		<>
			<TextButton
				type="link"
				href={`/collections/${routeParams.collection}`}
				icon={<ArrowLeft />}
				className="-mb-3 self-start"
			>
				Back to {collection.name ?? 'collection'}
			</TextButton>
			<TalentCalculator
				urlBase={`/collections/${routeParams.collection}/`}
				groupIds={groupIds}
				trees={trees}
				treeIds={treeIds}
				initialSearch={initialSearch}
				values={{
					class: group.id,
					maxPoints: collection.maxPoints,
					rows: Math.max(
						...(trees.length ? trees : [undefined]).map(t => t?.rows ?? 7)
					)
				}}
				footer={<ClassNotes collection={collection} groupId={group.id} />}
			/>
		</>
	);
};

export default TalentTreePage;
