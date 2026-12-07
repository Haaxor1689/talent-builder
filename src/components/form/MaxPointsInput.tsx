'use client';

import Input from './Input';

type Props = {
	value: number | null;
	onChange: (value: number | null) => void;
	placeholder: string;
	disabled?: boolean;
	className?: string;
	inline?: boolean;
};

const MaxPointsInput = ({
	value,
	onChange,
	placeholder,
	disabled,
	className,
	inline
}: Props) => (
	<Input
		label={inline ? undefined : 'Maximum talent points'}
		aria-label={inline ? 'Maximum talent points' : undefined}
		after={inline ? <span>max points</span> : undefined}
		type="number"
		min={0}
		step={1}
		value={value ?? ''}
		placeholder={placeholder}
		onChange={event => {
			const raw = event.currentTarget.value;
			if (raw === '') onChange(null);
			else {
				const number = Number(raw);
				if (Number.isSafeInteger(number) && number >= 0) onChange(number);
			}
		}}
		disabled={disabled}
		className={className}
	/>
);

export default MaxPointsInput;
