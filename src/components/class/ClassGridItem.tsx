'use client';

import { EyeOff, Workflow } from 'lucide-react';
import Link from 'next/link';

import ClassDialog from '#components/class/ClassDialog.tsx';
import RelativeTime from '#components/styled/RelativeTime.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import Tooltip from '#components/styled/Tooltip.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import { type TalentGroupForm } from '#server/schemas.ts';
import { styleColor } from '#utils/classes.ts';
import { formatDateTime } from '#utils/index.ts';

type Props = { item: TalentGroupForm; editable?: boolean };

const ClassGridItem = ({ item, editable }: Props) => {
	const href = `/trees?class=${encodeURIComponent(item.id)}`;
	const date = item.updatedAt ?? item.createdAt;
	return (
		<div className="flex items-center justify-between gap-1">
			<Tooltip
				tooltip={() => (
					<>
						<h4 className="text-xl" style={styleColor(item.color)}>
							{item.name}
						</h4>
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
					<TextButton icon={<Workflow />} type="link" href={href}>
						Browse trees
					</TextButton>
				)}
			>
				{props => (
					<Link
						href={href}
						prefetch={false}
						className="-mb-2 flex shrink grow items-center gap-3 p-2 hocus:haax-highlight"
						{...props}
					>
						<SpellIcon icon={item.icon} showDefault />

						<div className="flex shrink grow flex-col gap-1 text-inherit">
							<p
								className="shrink truncate overflow-hidden text-lg whitespace-nowrap"
								style={styleColor(item.color)}
							>
								{item.name}
							</p>
							<div className="flex items-center gap-1.5 text-blue-gray">
								<UserAvatar image={item.createdBy?.image} />
								<span className="shrink truncate overflow-hidden whitespace-nowrap text-inherit">
									{date && (
										<RelativeTime
											date={date.toISOString()}
											className="text-inherit"
										/>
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
			{editable && <ClassDialog group={item} />}
		</div>
	);
};

export default ClassGridItem;
