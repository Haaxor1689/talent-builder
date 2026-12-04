import { logger } from '#utils/index.ts';

/** Drops empty entries from the end of a list, keeping empty slots in between. */
export const trimTrailingEmpty = <T>(list: T[]) => {
	const copy = [...list];
	while (copy.length && !copy[copy.length - 1]) copy.pop();
	return copy;
};

export const bitPack = (raw: number[][]): string =>
	raw
		// oxlint-disable-next-line array-callback-return
		.map(tree => {
			// Trim trailing zeros for sparse arrays
			const trimmed = Array.isArray(tree) ? [...tree] : [];
			while (trimmed.length > 0 && trimmed[trimmed.length - 1] === 0) {
				trimmed.pop();
			}

			if (trimmed.length === 0) return '';

			let binaryString = trimmed
				.map(num => (num ?? 0).toString(2).padStart(3, '0'))
				.join('');

			// Pad binary string to multiple of 8
			if (binaryString.length % 8 !== 0) {
				binaryString = binaryString.padEnd(
					binaryString.length + (8 - (binaryString.length % 8)),
					'0'
				);
			}

			const byteArray = (binaryString.match(/.{1,8}/g) ?? []).map(byte =>
				parseInt(byte, 2)
			);

			return btoa(String.fromCharCode(...byteArray)).replace(/=+$/, '');
		})
		.join('-')
		.replace(/-+$/, '');

const LEGACY_POINTS = /^[0-7]*(-[0-7]*)*$/;

// Old format: ranks written as plain digits, one group per tree ("0123-45-")
const legacyBitUnpack = (str: string): number[][] =>
	str.split('-').map(t => Array.from(t, Number));

const bitUnpack = (raw: string): number[][] =>
	raw.split('-').map(tree => {
		if (!tree) return [];

		// Properly pad Base64 string before decoding
		const padded = tree.padEnd(
			tree.length + ((4 - (tree.length % 4)) % 4),
			'='
		);

		try {
			// Convert Base64 string to binary string
			const binaryString = Array.from(atob(padded), char =>
				char.charCodeAt(0).toString(2).padStart(8, '0')
			).join('');

			// Convert binary string to raw values (exact 3-bit groups only)
			return (binaryString.match(/.{3}/g) ?? []).map(bits => parseInt(bits, 2));
		} catch (err) {
			logger.error({ message: 'Error decoding Base64 string:', err });
			return []; // Return empty array on decoding error
		}
	});

/**
 * Unpacks points written by `bitPack` or in the old digit format. A string made
 * only of the digits 0-7 and dashes is treated as the old format; a packed
 * string would need every character to land in that range, which real builds
 * practically never do.
 */
export const unpackPoints = (raw: string): number[][] => {
	if (!raw) return [[], [], []];
	return LEGACY_POINTS.test(raw) ? legacyBitUnpack(raw) : bitUnpack(raw);
};
