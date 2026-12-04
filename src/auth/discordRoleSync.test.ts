import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

import { runWithRequestState } from '@better-auth/core/context';

import { applyDiscordRole, setDiscordRole } from './discordRoleSync';

await test('applies the trusted Discord role to user writes', async () => {
	await runWithRequestState(new WeakMap(), async () => {
		assert.equal(await applyDiscordRole(), undefined);
		await setDiscordRole('supporter');
		assert.deepEqual(await applyDiscordRole(), { data: { role: 'supporter' } });
	});
	assert.equal(await applyDiscordRole(), undefined);
});

await test('keeps roles isolated between concurrent requests', async () => {
	const roles = await Promise.all(
		(['admin', 'user'] as const).map(role =>
			runWithRequestState(new WeakMap(), async () => {
				await setDiscordRole(role);
				await delay(0);
				return await applyDiscordRole();
			})
		)
	);
	assert.deepEqual(roles, [
		{ data: { role: 'admin' } },
		{ data: { role: 'user' } }
	]);
});
