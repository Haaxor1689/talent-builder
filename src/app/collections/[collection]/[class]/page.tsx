import { ArrowLeft } from 'lucide-react';
import { type Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import TalentCalculator from '#components/calculator/TalentCalculator.tsx';
import ClassNotes from '#components/collection/ClassNotes.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import { env } from '#env.js';
import { getCollection, getCollectionTree } from '#server/api/collection.ts';
import { CalculatorParams } from '#server/schemas.ts';
import { getClassTabCount } from '#utils/collection.ts';
import { classMask, getIconPath, invoke, maskToClass } from '#utils/index.ts';

type Props = PageProps<'/collections/[collection]/[class]'>;

const ParamsSchema = z.object({
	collection: z.string(),
	class: z.preprocess(v => {
		const name = decodeURIComponent(String(v)).replaceAll(' ', '-');
		return (
			Object.entries(classMask).find(
				m => m[1].name.toLocaleLowerCase().replaceAll(' ', '-') === name
			)?.[0] ?? 0
		);
	}, z.coerce.number())
});

export const generateMetadata = async ({
	params
}: Props): Promise<Metadata> => {
	const parsed = ParamsSchema.safeParse(await params);
	if (!parsed.success) return notFound();

	const info = maskToClass(parsed.data.class);
	if (!info) return notFound();

	const collection = await invoke(
		getCollection({ slugOrId: parsed.data.collection })
	);
	if (!collection) return notFound();

	return {
		title: `${collection.name} ${info.name}`,
		description: `Talent calculator from collection ${collection.name}.`,
		icons: [{ rel: 'icon', url: getIconPath(info.icon, env.DEPLOY_URL) }],
		alternates: {
			canonical: `/collections/${collection.slug ?? collection.id}/${info.name
				.toLowerCase()
				.replaceAll(' ', '-')}`
		}
	};
};

const TalentTreePage = async ({ params, searchParams }: Props) => {
	const parsed = ParamsSchema.safeParse(await params);
	if (!parsed.success) {
		return notFound();
	}
	const search = CalculatorParams.safeParse(await searchParams);
	const initialSearch = search.success
		? search.data
		: CalculatorParams.parse({});

	const collection = await invoke(
		getCollection({ slugOrId: parsed.data.collection })
	);
	if (!collection) return notFound();

	const tabCount = getClassTabCount(
		collection.assignedTrees,
		parsed.data.class
	);
	const treeIds = Array.from(
		{ length: tabCount },
		(_, index) =>
			collection.assignedTrees[`${parsed.data.class}:${index}`] ?? ''
	);
	const trees = await Promise.all(
		treeIds.map((id, index) =>
			id ? invoke(getCollectionTree({ ...parsed.data, index })) : undefined
		)
	);
	const classIds = Object.keys(classMask)
		.map(Number)
		.filter(classId => getClassTabCount(collection.assignedTrees, classId) > 0);

	return (
		<>
			<TextButton
				type="link"
				href={`/collections/${parsed.data.collection}`}
				icon={<ArrowLeft />}
				className="-mb-3 self-start"
			>
				Back to {collection.name ?? 'collection'}
			</TextButton>
			<TalentCalculator
				urlBase={`/collections/${parsed.data.collection}/`}
				classIds={classIds}
				trees={trees}
				treeIds={treeIds}
				initialSearch={initialSearch}
				values={{
					class: parsed.data.class,
					maxPoints: collection.maxPoints,
					rows: Math.max(
						...(trees.length ? trees : [undefined]).map(t => t?.rows ?? 7)
					)
				}}
				footer={
					<ClassNotes collection={collection} classId={parsed.data.class} />
				}
			/>
		</>
	);
};

export default TalentTreePage;
