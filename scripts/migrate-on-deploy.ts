// Applies pending drizzle migrations before `next build`.
// On Vercel, run only for production and dev-branch deployments.
import { spawnSync } from 'node:child_process';

if (
	process.env.VERCEL &&
	process.env.VERCEL_ENV !== 'production' &&
	process.env.VERCEL_GIT_COMMIT_REF !== 'dev'
) {
	console.log(
		`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV}, VERCEL_GIT_COMMIT_REF=${process.env.VERCEL_GIT_COMMIT_REF})`
	);
	process.exit(0);
}

const result = spawnSync('npx', ['drizzle-kit', 'migrate'], {
	stdio: 'inherit',
	shell: true
});
process.exit(result.status ?? 1);
