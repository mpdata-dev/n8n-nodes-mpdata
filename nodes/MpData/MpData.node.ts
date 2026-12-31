import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { fields } from './fields';
import { ozonOperation, wildberriesOperation } from './operations';

export class MpData implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'MPData',
		name: 'mpData',
		icon: { light: 'file:../../icons/mpdata.svg', dark: 'file:../../icons/mpdata.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Prices, stock, and reviews from the Russian marketplaces Ozon and Wildberries',
		defaults: { name: 'MPData' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'mpDataApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.mpdata.dev',
			headers: { Accept: 'application/json' },
			ignoreHttpStatusErrors: true,
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Ozon', value: 'ozon' },
					{ name: 'Wildberries (WB)', value: 'wb' },
				],
				default: 'ozon',
			},
			ozonOperation,
			wildberriesOperation,
			...fields,
		],
	};
}
