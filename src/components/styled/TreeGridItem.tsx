'use client';

import cls from 'classnames';
import { CloudOff, EyeOff, Workflow } from 'lucide-react';
import Link from 'next/link';

import RelativeTime from '#components/styled/RelativeTime.tsx';
import SpellIcon from '#components/styled/SpellIcon.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import Tooltip from '#components/styled/Tooltip.tsx';
import { UserAvatar, UserRoleText } from '#components/styled/User.tsx';
import useTalentGroups from '#hooks/useTalentGroups.tsx';
import { type TalentForm } from '#server/schemas.ts';
import { styleColor } from '#utils/classes.ts';
import { formatDateTime, getTalentSum } from '#utils/index.ts';

import { GameVersionLogo } from './GameVersion';

type Item = {
	item: TalentForm;
	href: string;
	label?: string;
	active?: boolean;
	hideTooltip?: boolean;
	hideExtra?: boolean;
	onClick?: (e: React.MouseEvent) => void;
	onDragStart?: (e: React.DragEvent) => void;
};

const TreeGridItem = ({
	item,
	href,
	label,
	active,
	hideTooltip,
	hideExtra,
	onClick,
	onDragStart
}: Item) => {
	const { getGroup } = useTalentGroups();
	const classInfo = getGroup(item.groupId);
	const date = item.updatedAt ?? item.createdAt;
	return (
		<Tooltip
			hidden={hideTooltip}
			tooltip={() => (
				<>
					<h4 className="haax-color text-xl">{item.name}</h4>
					{item.visibility === 'private' && (
						<span className="flex items-center gap-1 text-sm text-warm-green">
							<EyeOff size={14} />
							Private
						</span>
					)}
					<div className="text-blue-gray">
						Points: <span>{getTalentSum(item.talents, item.rows)}</span>
					</div>
					<div className="flex items-center gap-1.5 text-blue-gray">
						Version:
						<GameVersionLogo rows={item.rows} />
						<span>{item.rows} rows</span>
					</div>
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
					{classInfo && (
						<div className="flex items-center gap-1 text-blue-gray">
							Class:{' '}
							<SpellIcon icon={classInfo.icon} showDefault className="size-6" />{' '}
							<span style={styleColor(classInfo.color)}>{classInfo.name}</span>
						</div>
					)}
				</>
			)}
			actions={() => (
				<TextButton
					icon={<Workflow />}
					type="link"
					href={href}
					onClick={onClick}
				>
					{label ?? 'Open tree'}
				</TextButton>
			)}
		>
			{props => (
				<Link
					href={href}
					prefetch={false}
					onClick={onClick}
					onDragStart={onDragStart}
					className={cls(
						'-mb-2 flex items-center gap-3 p-2 hocus:haax-highlight',
						{ 'text-warm-green': active }
					)}
					{...props}
				>
					<SpellIcon
						icon={item.icon}
						showDefault
						extraContent={
							!hideExtra && (
								<>
									{classInfo && (
										<SpellIcon
											icon={classInfo.icon}
											className="absolute! -right-2 -bottom-2 size-6"
										/>
									)}
									<GameVersionLogo
										rows={item.rows}
										className="absolute -top-2"
									/>
								</>
							)
						}
					/>

					<div className="flex shrink grow flex-col gap-1 text-inherit">
						<div className="flex items-center gap-1.5">
							<p className="shrink truncate overflow-hidden text-lg whitespace-nowrap text-inherit">
								{item.name}
							</p>
						</div>
						<div className="flex items-center gap-1.5 text-blue-gray">
							{item.createdBy ? (
								<UserAvatar image={item.createdBy.image} />
							) : (
								<CloudOff className="size-5 text-blue-gray" />
							)}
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

export default TreeGridItem;
