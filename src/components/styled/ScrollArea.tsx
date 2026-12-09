import { ScrollArea as Base } from '@base-ui/react/scroll-area';
import cls from 'classnames';

type Props = {
	ref?: React.RefObject<HTMLDivElement | null>;
	containerClassName?: string;
	viewportClassName?: string;
	contentClassName?: string;
	contentStyle?: React.CSSProperties;
	children: React.ReactNode;
};

const Scrollbar = (props: { orientation: 'vertical' | 'horizontal' }) => (
	<Base.Scrollbar orientation={props.orientation} className="group/scrollbar">
		<Base.Thumb
			className={cls(
				'cursor-pointer p-1 transition-colors group-hover/scroll:bg-blue-gray/50 group-hover/scrollbar:bg-blue-gray/80'
			)}
		/>
	</Base.Scrollbar>
);

const ScrollArea = ({
	ref,
	children,
	containerClassName,
	viewportClassName,
	contentClassName,
	contentStyle
}: Props) => (
	<Base.Root
		className={cls(
			'group/scroll flex shrink flex-col overflow-hidden',
			containerClassName
		)}
	>
		<Base.Viewport className={cls('shrink grow', viewportClassName)} ref={ref}>
			<Base.Content className={contentClassName} style={contentStyle}>
				{children}
			</Base.Content>
		</Base.Viewport>
		<Scrollbar orientation="vertical" />
		<Scrollbar orientation="horizontal" />
		<Base.Corner />
	</Base.Root>
);

export default ScrollArea;
