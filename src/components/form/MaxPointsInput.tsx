'use client';

import Input from './Input';

type Props = {
	value?: number;
	onChange: (value: number | undefined) => void;
	placeholder: string;
	disabled?: boolean;
	className?: string;
};

const MaxPointsInput = ({
	value,
	onChange,
	placeholder,
	disabled,
	className
}: Props) => (
	<Input
		label="Maximum talent points"
		type="number"
		min={0}
		step={1}
		value={value ?? ''}
		placeholder={placeholder}
		onChange={event => {
			const raw = event.currentTarget.value;
			if (raw === '') onChange(undefined);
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
