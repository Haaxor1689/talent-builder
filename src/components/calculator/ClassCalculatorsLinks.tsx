'use client';

import Link from 'next/link';

import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { getCollectionGroupIds } from '#utils/classes.ts';

import ScrollArea from '../styled/ScrollArea';
import SpellIcon from '../styled/SpellIcon';

type Props = {
	urlBase?: string;
	groupIds?: readonly string[];
};

const ClassCalculatorsLinks = ({ urlBase, groupIds }: Props) => {
	const { getGroup } = useTalentGroups();
	const visibleGroupIds = groupIds ?? getCollectionGroupIds();
	return (
		<ScrollArea
			containerClassName="haax-surface-0"
			contentClassName="flex flex-row justify-evenly"
		>
			{visibleGroupIds.map(id => {
				const group = getGroup(id);
				if (!group) return null;
				return (
					<Link
						key={group.id}
						href={`${urlBase}${group.slug ?? group.id}`}
						className="flex flex-col items-center gap-1 p-4 pb-2 hocus:haax-highlight"
					>
						<SpellIcon icon={group.icon} className="size-12" />
						<span style={{ color: group.color ?? undefined }}>
							{group.name}
						</span>
					</Link>
				);
			})}
		</ScrollArea>
	);
};

export default ClassCalculatorsLinks;
