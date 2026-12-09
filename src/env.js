import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
	/**
	 * Specify your server-side environment variables schema here. This way you can ensure the app
	 * isn't built with invalid env vars.
	 */
	server: {
		DATABASE_URL: z.url(),
		DATABASE_AUTH_TOKEN: process.env.DATABASE_URL?.startsWith('file:')
			? z.string()
			: z.string().min(1),
		NODE_ENV: z
			.enum(['development', 'test', 'production'])
			.default('development'),
		BETTER_AUTH_SECRET: z.string().min(1),
		AUTH_DISCORD_ID: z.string().min(1),
		AUTH_DISCORD_SECRET: z.string().min(1),
		DISCORD_BOT_TOKEN: z.string().min(1),
		KOFI_VERIFICATION_TOKEN: z.string().min(1),
		DEPLOY_URL: z.url()
	},

	/**
	 * Specify your client-side environment variables schema here. This way you can ensure the app
	 * isn't built with invalid env vars. To expose them to the client, prefix them with
	 * `NEXT_PUBLIC_`.
	 */
	client: {
		// NEXT_PUBLIC_CLIENTVAR: z.string(),
	},

	/**
	 * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
	 * middlewares) or client-side so we need to destruct manually.
	 */
	runtimeEnv: {
		DATABASE_URL: process.env.DATABASE_URL,
		DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN,
		NODE_ENV: process.env.NODE_ENV || undefined,
		BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
		AUTH_DISCORD_ID: process.env.AUTH_DISCORD_ID,
		AUTH_DISCORD_SECRET: process.env.AUTH_DISCORD_SECRET,
		DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN,
		KOFI_VERIFICATION_TOKEN: process.env.KOFI_VERIFICATION_TOKEN,
		DEPLOY_URL: process.env.DEPLOY_URL
	},
	/**
	 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
	 * useful for Docker builds.
	 */
	skipValidation: !!process.env.SKIP_ENV_VALIDATION,
	emptyStringAsUndefined: false
});
