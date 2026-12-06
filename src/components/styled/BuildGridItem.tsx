'use client';

import { Workflow } from 'lucide-react';
import Link from 'next/link';

import RelativeTime from '#components/styled/RelativeTime.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { type savedBuild, type user } from '#server/db/schema.ts';
import { styleColor } from '#utils/classes.ts';
import { formatDateTime } from '#utils/index.ts';

import SpellIcon from '../styled/SpellIcon';
import TextButton from '../styled/TextButton';
import Tooltip from '../styled/Tooltip';

type Props = typeof savedBuild.$inferSelect & {
	href: string;
	createdBy: Pick<typeof user.$inferSelect, 'image' | 'name' | 'role'>;
};

const BuildGridItem = (item: Props) => {
	const { getGroup } = useTalentGroups();
	const classInfo = getGroup(item.class);
	const date = (item.updatedAt ?? item.createdAt).toISOString();
	return (
		<Tooltip
			tooltip={() => (
				<>
					<h4 className="haax-color text-lg">
						{item.name ? `${item.name} ` : ''}
						{classInfo?.name}
					</h4>
					<p className="whitespace-nowrap text-blue-gray">
						Last updated: <span>{formatDateTime(date)}</span>
					</p>
					<div className="flex items-center gap-1.5 text-blue-gray">
						Author: <UserAvatar image={item.createdBy.image} />{' '}
						<UserRoleText role={item.createdBy.role}>
							{item.createdBy.name}
						</UserRoleText>
					</div>
				</>
			)}
			actions={() => (
				<TextButton icon={<Workflow />} type="link" href={item.href}>
					Open build
				</TextButton>
			)}
		>
			{props => (
				<Link
					href={item.href}
					className="-mb-2 flex items-center gap-3 p-2 hocus:haax-highlight"
					prefetch={false}
					{...props}
				>
					<SpellIcon icon={classInfo?.icon} showDefault />
					<div className="flex flex-col gap-1 text-inherit">
						<p
							className="truncate text-lg text-inherit"
							style={styleColor(classInfo?.color)}
						>
							{item.name ? `${item.name} ` : ''}
							{classInfo?.name}
						</p>
						<div className="flex items-center gap-1.5 truncate text-blue-gray">
							<UserAvatar image={item.createdBy.image} />
							<RelativeTime date={date} className="text-inherit" />
						</div>
					</div>
				</Link>
			)}
		</Tooltip>
	);
};

export default BuildGridItem;
