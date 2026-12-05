export const defaultMaxPoints = (rows: number) => rows * 5 + 16;

export const remainingTalentPoints = (
	rows: number,
	maxPoints: number | undefined,
	spent: number
) => (maxPoints ?? defaultMaxPoints(rows)) - spent;
