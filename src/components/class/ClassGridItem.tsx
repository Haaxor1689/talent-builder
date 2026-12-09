'use client';

import cls from 'classnames';
import { EyeOff, Workflow } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode } from 'react';

import RelativeTime from '#components/styled/RelativeTime.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import Tooltip from '#components/styled/Tooltip.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import { type TalentGroupForm } from '#server/schemas.ts';
import { styleColor } from '#utils/classes.ts';
import { formatDateTime } from '#utils/index.ts';

type Props = {
	item: TalentGroupForm;
	action?: ReactNode;
	onPick?: () => void;
	selected?: boolean;
};

const ClassGridItem = ({ item, action, onPick, selected }: Props) => {
	const href = `/trees?class=${encodeURIComponent(item.id)}`;
	const date = item.updatedAt ?? item.createdAt;
	const content = (
		<>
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
		</>
	);
	const className = cls(
		'-mb-2 flex shrink grow cursor-pointer items-center gap-3 p-2 text-left hocus:haax-highlight',
		{ 'haax-highlight': selected }
	);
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
				actions={() =>
					onPick ? (
						<TextButton icon={<Workflow />} onClick={onPick}>
							Pick class
						</TextButton>
					) : (
						<TextButton icon={<Workflow />} type="link" href={href}>
							Browse trees
						</TextButton>
					)
				}
			>
				{props =>
					onPick ? (
						<button
							type="button"
							aria-pressed={selected}
							{...props}
							onClick={props.onClick ?? onPick}
							className={className}
						>
							{content}
						</button>
					) : (
						<Link href={href} prefetch={false} className={className} {...props}>
							{content}
						</Link>
					)
				}
			</Tooltip>
			{action}
		</div>
	);
};

export default ClassGridItem;
