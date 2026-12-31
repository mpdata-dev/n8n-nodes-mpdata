import {
	NodeApiError,
	type DeclarativeRestApiSettings,
	type IDataObject,
	type IExecutePaginationFunctions,
	type IExecuteSingleFunctions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type INodePropertyRouting,
	type JsonObject,
} from 'n8n-workflow';

const MOST_ROWS = 500;

const HOW_TO_FIX: Record<string, string> = {
	unauthorized:
		'If the key was revoked, create a new one: https://app.mpdata.dev/keys?new=1&utm_source=n8n&utm_medium=referral',
	insufficient_credits: 'Top up credits or upgrade your plan: https://app.mpdata.dev/billing',
	not_found:
		'Check the ID and the marketplace: on the other marketplace, the same number belongs to a different product.',
	age_restricted:
		"Product details aren't available for this 18+ product on Ozon. Request the price and average rating from 'Get Prices' instead: it returns them for some of these products.",
	filter_not_applied:
		"The marketplace doesn't recognize the ID in the filter or didn't apply the filter.",
};

interface List {
	name: 'products' | 'reviews' | 'questions' | 'sellers';
	fields: string[];
}

function wrongParams(problem: IDataObject): string[] {
	return ((problem.params ?? []) as IDataObject[]).map(({ param, code, allowed, min, max }) =>
		[
			`${param}: ${code}`,
			allowed && `allowed ${(allowed as string[]).join(', ')}`,
			min !== undefined && `min ${min}`,
			max !== undefined && `max ${max}`,
		]
			.filter(Boolean)
			.join(', '),
	);
}

async function refuseProblem(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) return items;
	const problem = response.body as IDataObject;
	const seconds = problem.retry_after_seconds;
	throw new NodeApiError(this.getNode(), problem as JsonObject, {
		httpCode: String(response.statusCode),
		message: problem.detail as string | undefined,
		description: [
			HOW_TO_FIX[problem.code as string],
			...wrongParams(problem),
			seconds !== undefined && `Wait ${seconds} seconds and retry.`,
		]
			.filter(Boolean)
			.join('\n'),
		itemIndex: this.getItemIndex(),
	});
}

function valueAt(row: IDataObject, path: string): IDataObject[string] {
	return path
		.split('.')
		.reduce<
			IDataObject[string]
		>((value, key) => (value ? (value as IDataObject)[key] : value), row);
}

function simplified(answer: IDataObject, { name, fields }: List): IDataObject[] {
	const rows = answer[name] as IDataObject[];
	const errors = (answer.errors ?? []) as IDataObject[];
	const notRead = (answer.not_read ?? []) as string[];
	return [
		...rows.map((row) => {
			const simple: IDataObject = {};
			for (const path of fields) {
				const value = valueAt(row, path);
				if (value !== undefined) simple[path.replace('.', '_')] = value;
			}
			return simple;
		}),
		...errors.map(({ id, code }) => ({ id, error: code })),
		...notRead.map((id) => ({ id, error: 'not_read' })),
	];
}

function itemsOf(
	this: IExecuteSingleFunctions,
	answer: INodeExecutionData,
	list: List,
): INodeExecutionData[] {
	if (!this.getNodeParameter('simplify')) return [answer];
	return simplified(answer.json, list).map((json) => ({ json }));
}

export function rowsOfIds(list: List): INodePropertyRouting {
	return {
		output: {
			postReceive: [
				refuseProblem,
				async function (this: IExecuteSingleFunctions, [answer]: INodeExecutionData[]) {
					return itemsOf.call(this, answer, list);
				},
			],
		},
	};
}

export function rowsOfPages(list: List): INodePropertyRouting {
	async function everyPage(
		this: IExecutePaginationFunctions,
		request: DeclarativeRestApiSettings.ResultOptions,
	): Promise<INodeExecutionData[]> {
		const found: INodeExecutionData[] = [];
		let left = this.getNodeParameter('returnAll')
			? Infinity
			: (this.getNodeParameter('limit') as number);
		let cursor: string | null = null;
		do {
			const qs: IDataObject = { ...request.options.qs, limit: Math.min(left, MOST_ROWS) };
			if (cursor) qs.cursor = cursor;
			const [answer] = await this.makeRoutingRequest({
				...request,
				options: { ...request.options, qs },
			});
			found.push(...itemsOf.call(this, answer, list));
			left -= answer.json.returned_count as number;
			cursor = answer.json.next_cursor as string | null;
		} while (cursor && left > 0);
		return found;
	}

	return {
		send: { paginate: true },
		operations: { pagination: everyPage },
		output: { postReceive: [refuseProblem] },
	};
}
