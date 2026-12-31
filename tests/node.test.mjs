import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { MpData } = require('../dist/nodes/MpData/MpData.node.js');

const { properties } = new MpData().description;
const routingOf = (resource, operation) =>
	properties
		.find(
			({ name, displayOptions }) =>
				name === 'operation' && displayOptions.show.resource[0] === resource,
		)
		.options.find(({ value }) => value === operation).routing;

const context = (parameters) => ({
	getNodeParameter: (name) => parameters[name],
	getNode: () => ({ name: 'MPData', type: 'mpData', typeVersion: 1, parameters: {} }),
	getItemIndex: () => 0,
});

async function received(routing, parameters, statusCode, body) {
	let items = [{ json: body }];
	for (const action of routing.output.postReceive) {
		items = await action.call(context(parameters), items, { statusCode, body, headers: {} });
	}
	return items.map(({ json }) => json);
}

test('every requested ID comes back, also one without data', async () => {
	const rows = await received(routingOf('ozon', 'getPrices'), { simplify: true }, 200, {
		products: [{ id: '1', price: 100, special_price: null, seller: { name: 'Shop' }, labels: [] }],
		errors: [{ id: '2', code: 'not_found' }],
		not_read: ['3'],
	});
	assert.deepEqual(rows, [
		{ id: '1', price: 100, special_price: null, seller_name: 'Shop' },
		{ id: '2', error: 'not_found' },
		{ id: '3', error: 'not_read' },
	]);
});

test('a list goes on through short and empty pages up to the limit', async () => {
	const pages = [
		{ returned_count: 2, reviews: [{ id: 'a' }, { id: 'b' }], next_cursor: 'one' },
		{ returned_count: 0, reviews: [], next_cursor: 'two' },
		{ returned_count: 1, reviews: [{ id: 'c' }], next_cursor: 'three' },
	];
	const asked = [];
	const rows = await routingOf('wb', 'getReviews').operations.pagination.call(
		{
			...context({ simplify: true, returnAll: false, limit: 3 }),
			makeRoutingRequest: async ({ options }) => {
				asked.push(options.qs);
				return [{ json: pages.shift() }];
			},
		},
		{ options: { qs: { sort: 'newest' } } },
	);
	assert.deepEqual(
		rows.map(({ json }) => json.id),
		['a', 'b', 'c'],
	);
	assert.deepEqual(asked, [
		{ sort: 'newest', limit: 3 },
		{ sort: 'newest', limit: 1, cursor: 'one' },
		{ sort: 'newest', limit: 1, cursor: 'two' },
	]);
});

test('a refusal names the parameter and how long to wait', async () => {
	const routing = routingOf('wb', 'searchProducts');
	await assert.rejects(
		received(routing, {}, 422, {
			status: 422,
			code: 'invalid_request',
			detail: 'One parameter is wrong.',
			params: [{ param: 'price_min', code: 'too_large', max: 1000 }],
		}),
		{
			message: 'One parameter is wrong.',
			description: 'price_min: too_large, max 1000',
			httpCode: '422',
		},
	);
	await assert.rejects(
		received(routing, {}, 429, {
			status: 429,
			code: 'rate_limited',
			detail: 'A rate limit is reached.',
			retry_after_seconds: 7,
		}),
		{
			message: 'A rate limit is reached.',
			description: 'Wait 7 seconds and retry.',
			httpCode: '429',
		},
	);
});
