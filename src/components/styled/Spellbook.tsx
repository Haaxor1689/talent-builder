import cls from 'classnames';
import { Pointer } from 'lucide-react';
import { type RefObject } from 'react';

import { type Talent } from '#server/schemas.ts';

import { closeDialog } from './Dialog';
import ScrollArea from './ScrollArea';
import SpellIcon from './SpellIcon';
import { TalentDescription } from './TalentDescription';
import TextButton from './TextButton';
import Tooltip from './Tooltip';

type Props = {
	ref?: RefObject<HTMLDivElement | null>;
	spells: Talent[];
	rows: number;
	selected?: number;
	onSelect?: (index: number) => void;
};

const Spellbook = ({ ref, spells, rows, selected, onSelect }: Props) => (
	<ScrollArea
		ref={ref}
		containerClassName="@container h-full"
		viewportClassName={
			onSelect
				? '[mask-image:linear-gradient(to_bottom,transparent,black_calc(var(--spacing)*12),black_calc(100%_-_var(--spacing)*12),transparent)] md:[mask-image:linear-gradient(to_bottom,transparent,black_calc(var(--spacing)*18),black_calc(100%_-_var(--spacing)*18),transparent)]'
				: undefined
		}
		contentClassName={cls(
			'container grid grid-cols-1 gap-6 @[460px]:grid-cols-2',
			onSelect ? 'px-3 py-12 md:px-10 md:py-18' : 'p-3'
		)}
	>
		{spells.map((spell, index) => (
			<Tooltip
				key={index}
				tooltip={
					<>
						<p className="haax-color h4">{spell.name || '[Unnamed spell]'}</p>
						{spell.ranks > 0 && <p className="font-bold">Rank {spell.ranks}</p>}
						<TalentDescription field={spell} />
					</>
				}
				actions={
					onSelect && selected !== index
						? () => (
								<TextButton
									icon={<Pointer />}
									onClick={e => {
										onSelect(index);
										closeDialog(e);
									}}
								>
									Select
								</TextButton>
							)
						: undefined
				}
			>
				{props => (
					<button
						type="button"
						{...props}
						onClick={props.onClick ?? (() => onSelect?.(index))}
						className={cls(
							'group/spell flex min-w-0 shrink cursor-pointer items-center gap-3 text-left md:cursor-auto',
							{ 'haax-highlight': selected === index }
						)}
					>
						<SpellIcon
							icon={spell.icon}
							showDefault
							className="shrink-0"
							extraContent={
								<>
									<img
										src="/icon_hover.png"
										alt="hover"
										className="pointer-events-none absolute inset-0 hidden size-full p-[5%] [image-rendering:pixelated] group-hover/spell:block group-focus/spell:block"
									/>
									{spell.highlight && (
										<img
											src="/icon_hover.png"
											alt="highlight"
											className="pointer-events-none absolute inset-0 size-full scale-125 animate-pulse -hue-rotate-90"
										/>
									)}
								</>
							}
						/>
						<div className="flex min-w-0 shrink grow flex-col overflow-hidden">
							<p className="haax-color shrink truncate text-lg">
								{spell.name || '[Unnamed spell]'}
							</p>
							{spell.ranks > 0 && (
								<p className="shrink truncate text-blue-gray">
									Rank {spell.ranks}
								</p>
							)}
						</div>
						<span className="sr-only">
							<TalentDescription field={spell} />
						</span>
					</button>
				)}
			</Tooltip>
		))}
		{Array.from(
			{
				length: Math.max(
					0,
					Math.max(rows, 7) * (onSelect ? 2 : 1) - spells.length
				)
			},
			(_, index) => (
				<div
					key={`empty-${index}`}
					aria-hidden="true"
					className="hidden md:block"
				>
					<SpellIcon className="opacity-20" />
				</div>
			)
		)}
	</ScrollArea>
);

export default Spellbook;
