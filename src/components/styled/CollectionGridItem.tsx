'use client';

import { EyeOff, LibraryBig } from 'lucide-react';
import Link from 'next/link';

import RelativeTime from '#components/styled/RelativeTime.tsx';
import Tooltip from '#components/styled/Tooltip.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import { type CollectionForm } from '#server/schemas.ts';
import { formatDateTime } from '#utils/index.ts';

import SpellIcon from './SpellIcon';
import TextButton from './TextButton';

type Props = {
	item: Omit<CollectionForm, 'groups'>;
	href: string;
};

const CollectionGridItem = ({ item, href }: Props) => {
	const date = item.updatedAt ?? item.createdAt;
	return (
		<Tooltip
			tooltip={() => (
				<>
					<h4 className="haax-color text-xl">{item.name}</h4>
					{item.visibility === 'private' && (
						<span className="flex items-center gap-1 text-sm text-warm-green">
							<EyeOff size={14} />
							Private
						</span>
					)}
					{date && (
						<div className="whitespace-nowrap text-blue-gray">
							Last updated: <span>{formatDateTime(date.toISOString())}</span>
						</div>
					)}
					{item.createdBy && (
						<div className="flex items-center gap-1.5 text-blue-gray">
							Author: <UserAvatar image={item.createdBy.image} />{' '}
							<UserRoleText role={item.createdBy.role}>
								{item.createdBy.name}
							</UserRoleText>
						</div>
					)}
				</>
			)}
			actions={() => (
				<TextButton icon={<LibraryBig />} type="link" href={href}>
					Open collection
				</TextButton>
			)}
		>
			{props => (
				<Link
					href={href}
					prefetch={false}
					className="-mb-2 flex shrink items-center gap-3 p-2 hocus:haax-highlight"
					{...props}
				>
					<SpellIcon icon={item.icon} showDefault />

					<div className="flex shrink grow flex-col gap-1 text-inherit">
						<div className="flex items-center gap-1.5">
							<p className="shrink truncate overflow-hidden text-lg whitespace-nowrap text-inherit">
								{item.name}
							</p>
						</div>
						<div className="flex items-center gap-1.5 text-blue-gray">
							<UserAvatar image={item.createdBy?.image} />

							<span className="shrink truncate overflow-hidden whitespace-nowrap text-inherit">
								{date ? (
									<RelativeTime
										date={date.toISOString()}
										className="text-inherit"
									/>
								) : (
									'Local only'
								)}
							</span>

							{item.visibility === 'private' && (
								<>
									•
									<span className="flex items-center gap-1 text-warm-green">
										<EyeOff size={14} className="m-1 mr-0 size-4" />
										Private
									</span>
								</>
							)}
						</div>
					</div>
				</Link>
			)}
		</Tooltip>
	);
};

export default CollectionGridItem;
