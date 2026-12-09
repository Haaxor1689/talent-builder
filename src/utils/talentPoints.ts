export const defaultMaxPoints = (rows: number) => rows * 5 + 16;

export const remainingTalentPoints = (
	rows: number,
	maxPoints: number | null,
	spent: number
) => (maxPoints ?? defaultMaxPoints(rows)) - spent;
