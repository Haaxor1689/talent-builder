import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const scriptUrl = new URL('./migrate-on-deploy.ts', import.meta.url).href;
const mockRunner = `
	import childProcess from 'node:child_process';
	import { syncBuiltinESMExports } from 'node:module';
	childProcess.spawnSync = () => {
		console.log('migration invoked');
		return { status: process.env.MOCK_STATUS === 'null' ? null : Number(process.env.MOCK_STATUS) };
	};
	syncBuiltinESMExports();
	await import(${JSON.stringify(scriptUrl)});
`;

const run = (env: Record<string, string | undefined>, status = '0') =>
	spawnSync(
		'node',
		['--experimental-strip-types', '--input-type=module', '-e', mockRunner],
		{
			encoding: 'utf8',
			env: {
				...process.env,
				VERCEL: undefined,
				VERCEL_ENV: undefined,
				VERCEL_GIT_COMMIT_REF: undefined,
				...env,
				MOCK_STATUS: status
			}
		}
	);

await test('runs migrations locally and on production or dev deployments', () => {
	for (const env of [
		{},
		{ VERCEL: '1', VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_REF: 'main' },
		{ VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'dev' }
	]) {
		const result = run(env);
		assert.equal(result.status, 0, result.stderr);
		assert.match(result.stdout, /migration invoked/);
	}
});

await test('skips other Vercel previews, including missing branch information', () => {
	for (const branch of ['feature', undefined]) {
		const result = run({
			VERCEL: '1',
			VERCEL_ENV: 'preview',
			VERCEL_GIT_COMMIT_REF: branch
		});
		assert.equal(result.status, 0, result.stderr);
		assert.match(result.stdout, /Skipping migrations/);
		assert.doesNotMatch(result.stdout, /migration invoked/);
	}
});

await test('propagates migration failures for dev deployments', () => {
	const env = {
		VERCEL: '1',
		VERCEL_ENV: 'preview',
		VERCEL_GIT_COMMIT_REF: 'dev'
	};
	assert.equal(run(env, '42').status, 42);
	assert.equal(run(env, 'null').status, 1);
});
