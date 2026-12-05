import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';
import { z } from 'zod';

import { CalculatorParams } from '#server/schemas.ts';

import useSearchParams from './useSearchParams';

const schema = z.object({ name: z.string().default('') });

await test('search parameters remain unready during server rendering', () => {
	const Probe = () => {
		const {
			ready,
			params: { name }
		} = useSearchParams(schema);
		return <span>{`${ready}:${name}`}</span>;
	};

	assert.equal(renderToStaticMarkup(<Probe />), '<span>false:</span>');
});

await test('server rendering uses the parsed initial values directly', () => {
	const requiredSchema = z.object({ name: z.string() });
	const Probe = () => {
		const {
			ready,
			params: { name }
		} = useSearchParams(requiredSchema, { name: 'example' });
		return <span>{`${ready}:${name}`}</span>;
	};

	assert.equal(renderToStaticMarkup(<Probe />), '<span>true:example</span>');
});

await test('transformed calculator parameters retain their initial values', () => {
	const initial = CalculatorParams.parse({ class: '1', rows: '9', t: '5-0-0' });
	const Probe = () => {
		const {
			ready,
			params: { class: classId, rows, points }
		} = useSearchParams(CalculatorParams, initial);
		return <span>{`${ready}:${classId}:${rows}:${points?.[0]?.[0]}`}</span>;
	};

	assert.equal(
		renderToStaticMarkup(<Probe />),
		'<span>true:warrior:9:5</span>'
	);
});

await test('parameter names do not collide with hook metadata', () => {
	const collisionSchema = z.object({
		ready: z.string(),
		params: z.string(),
		update: z.string(),
		set: z.string(),
		reset: z.string(),
		values: z.string()
	});
	const initial = {
		ready: 'ready-value',
		params: 'params-value',
		update: 'update-value',
		set: 'set-value',
		reset: 'reset-value',
		values: 'values-value'
	};
	const Probe = () => {
		const {
			params: values,
			ready,
			update,
			set,
			reset
		} = useSearchParams(collisionSchema, initial);
		assert.equal(ready, true);
		assert.equal(typeof update, 'function');
		assert.equal(typeof set, 'function');
		assert.equal(typeof reset, 'function');
		assert.deepEqual(values, initial);
		return null;
	};
	renderToStaticMarkup(<Probe />);
});
