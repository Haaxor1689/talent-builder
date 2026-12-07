'use client';

import { useRef, useState } from 'react';

import Input from './Input';

type Hsv = { h: number; s: number; v: number };

const HEX = /^#[0-9a-f]{6}$/i;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const hsvToHex = ({ h, s, v }: Hsv) => {
	const f = (n: number) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return `#${[f(5), f(3), f(1)]
		.map(c =>
			Math.round(c * 255)
				.toString(16)
				.padStart(2, '0')
		)
		.join('')}`;
};

const hexToHsv = (hex: string): Hsv => {
	const r = parseInt(hex.slice(1, 3), 16) / 255;
	const g = parseInt(hex.slice(3, 5), 16) / 255;
	const b = parseInt(hex.slice(5, 7), 16) / 255;
	const max = Math.max(r, g, b);
	const d = max - Math.min(r, g, b);
	let h = 0;
	if (d) {
		if (max === r) h = ((g - b) / d + 6) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
	}
	return { h: h * 60, s: max ? d / max : 0, v: max };
};

type DragProps = {
	className?: string;
	style?: React.CSSProperties;
	onDrag: (x: number, y: number) => void;
	children: React.ReactNode;
};

const DragArea = ({ className, style, onDrag, children }: DragProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const update = (e: React.PointerEvent) => {
		const rect = ref.current?.getBoundingClientRect();
		if (!rect) return;
		onDrag(
			clamp((e.clientX - rect.left) / rect.width),
			clamp((e.clientY - rect.top) / rect.height)
		);
	};
	return (
		<div
			ref={ref}
			className={`relative touch-none select-none ${className ?? ''}`}
			style={style}
			onPointerDown={e => {
				e.currentTarget.setPointerCapture(e.pointerId);
				update(e);
			}}
			onPointerMove={e => {
				if (e.currentTarget.hasPointerCapture(e.pointerId)) update(e);
			}}
		>
			{children}
		</div>
	);
};

const Thumb = ({ x, y }: { x: number; y: number }) => (
	<div
		className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_2px_2px_rgba(0,0,0,0.6)]"
		style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
	/>
);

type Props = {
	value: string | null;
	onChange: (value: string | null) => void;
	disabled?: boolean;
};

const ColorPicker = ({ value, onChange, disabled }: Props) => {
	const [hsv, setHsv] = useState<Hsv>(() =>
		value && HEX.test(value) ? hexToHsv(value) : { h: 0, s: 0, v: 1 }
	);
	const [raw, setRaw] = useState(value ?? '');

	const apply = (next: Hsv) => {
		const hex = hsvToHex(next);
		setHsv(next);
		setRaw(hex);
		onChange(hex);
	};

	const hex = value && HEX.test(value) ? value : hsvToHex(hsv);

	return (
		<div
			className={`flex flex-col gap-2 ${disabled ? 'pointer-events-none opacity-50' : ''}`}
		>
			<p>Color:</p>
			<DragArea
				className="h-32 w-full cursor-crosshair"
				style={{
					backgroundColor: `hsl(${hsv.h} 100% 50%)`,
					backgroundImage:
						'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)'
				}}
				onDrag={(x, y) => apply({ ...hsv, s: x, v: 1 - y })}
			>
				<Thumb x={hsv.s} y={1 - hsv.v} />
			</DragArea>
			<DragArea
				className="h-4 w-full cursor-pointer"
				style={{
					backgroundImage:
						'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)'
				}}
				onDrag={x => apply({ ...hsv, h: Math.min(x, 0.9999) * 360 })}
			>
				<Thumb x={hsv.h / 360} y={0.5} />
			</DragArea>
			<Input
				value={raw}
				placeholder="No color"
				maxLength={7}
				disabled={disabled}
				onChange={e => {
					const text = e.target.value.trim();
					setRaw(text);
					if (!text) return onChange(null);
					const normalized = text.startsWith('#') ? text : `#${text}`;
					if (!HEX.test(normalized)) return;
					setHsv(hexToHsv(normalized));
					onChange(normalized.toLowerCase());
				}}
				before={
					<span
						className="size-5 shrink-0 border border-blue-gray"
						style={{ backgroundColor: value ? hex : 'transparent' }}
					/>
				}
				hint="Pick a color above or enter a hex value, e.g. #ff7d0a."
			/>
		</div>
	);
};

export default ColorPicker;
