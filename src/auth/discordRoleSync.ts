import { defineRequestState, hasRequestState } from '@better-auth/core/context';

import { type UserRole } from '#server/db/schema.ts';

// Protected fields are filtered from OAuth mappings before user hooks run.
const discordRole = defineRequestState<UserRole | undefined>(() => undefined);

export const setDiscordRole = (role: UserRole) => discordRole.set(role);

export const applyDiscordRole = async () => {
	if (!(await hasRequestState())) return;
	const role = await discordRole.get();
	if (role !== undefined) return { data: { role } };
};
