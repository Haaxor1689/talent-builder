// Applies pending drizzle migrations before `next build`.
// Only runs for production deployments so preview builds never touch the prod DB.
import { spawnSync } from 'node:child_process';

if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
	console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV})`);
	process.exit(0);
}

const result = spawnSync('npx', ['drizzle-kit', 'migrate'], {
	stdio: 'inherit',
	shell: true
});
process.exit(result.status ?? 1);
