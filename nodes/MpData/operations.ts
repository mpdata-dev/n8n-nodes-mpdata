import type { INodeProperties, INodePropertyOptions, INodePropertyRouting } from 'n8n-workflow';
import { rowsOfIds, rowsOfPages } from './output';

const ROUTING: Record<string, INodePropertyRouting> = {
	searchProducts: {
		request: { method: 'GET', url: '=/v1/{{ $parameter.resource }}/products' },
		...rowsOfPages({
			name: 'products',
			fields: [
				'id',
				'title',
				'price',
				'unknown.price',
				'special_price',
				'stock',
				'rating',
				'review_count',
				'position',
				'sponsored',
				'url',
			],
		}),
	},
	getPrices: {
		request: { method: 'GET', url: '=/v1/{{ $parameter.resource }}/prices' },
		...rowsOfIds({
			name: 'products',
			fields: [
				'id',
				'title',
				'price',
				'unknown.price',
				'special_price',
				'special_price_for',
				'stock',
				'stock_precision',
				'availability',
				'seller.name',
				'url',
			],
		}),
	},
	getProducts: {
		request: {
			method: 'GET',
			url: `=/v1/{{ $parameter.resource }}/products/{{ toPathSegment(String($parameter.productIds).replace(/\\s/g, '')) }}`,
		},
		...rowsOfIds({
			name: 'products',
			fields: [
				'id',
				'title',
				'price',
				'unknown.price',
				'special_price',
				'stock',
				'description',
				'characteristics',
				'seller.id',
				'seller.name',
				'url',
			],
		}),
	},
	getReviews: {
		...rowsOfPages({
			name: 'reviews',
			fields: [
				'id',
				'product_id',
				'label',
				'rating',
				'date',
				'author',
				'text',
				'pros',
				'cons',
				'seller_reply.text',
			],
		}),
	},
	getQuestions: {
		...rowsOfPages({
			name: 'questions',
			fields: [
				'id',
				'product_id',
				'date',
				'author',
				'text',
				'answer.text',
				'answer.date',
				'answer.author_type',
			],
		}),
	},
	getSellers: {
		request: {
			method: 'GET',
			url: `=/v1/{{ $parameter.resource }}/sellers/{{ toPathSegment(String($parameter.sellerIds).replace(/\\s/g, '')) }}`,
		},
		...rowsOfIds({
			name: 'sellers',
			fields: [
				'id',
				'name',
				'rating',
				'review_count',
				'orders',
				'items_sold',
				'legal_name',
				'inn',
				'ogrn',
				'url',
			],
		}),
	},
};

function operationOf(resource: string, options: INodePropertyOptions[]): INodeProperties {
	return {
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: [resource] } },
		options: options.map((option) => ({ ...option, routing: ROUTING[option.value as string] })),
		default: 'searchProducts',
	};
}

export const ozonOperation = operationOf('ozon', [
	{
		name: 'Get Prices',
		value: 'getPrices',
		action: 'Get prices from Ozon',
		description: 'With and without an Ozon Card. Up to 12 products per request.',
	},
	{
		name: 'Get Products',
		value: 'getProducts',
		action: 'Get products from Ozon',
		description: 'Both prices, description, characteristics, and photos',
	},
	{
		name: 'Get Questions',
		value: 'getQuestions',
		action: 'Get questions from Ozon',
		description: 'What buyers ask and what answers they get',
	},
	{
		name: 'Get Reviews',
		value: 'getReviews',
		action: 'Get reviews from Ozon',
		description: "Ratings, review text, and buyers' photos and videos",
	},
	{
		name: 'Get Sellers',
		value: 'getSellers',
		action: 'Get sellers from Ozon',
		description: 'Rating, company, and registration number (OGRN)',
	},
	{
		name: 'Search Products',
		value: 'searchProducts',
		action: 'Search products on Ozon',
		description: 'By search query, category, brand, or seller',
	},
]);

export const wildberriesOperation = operationOf('wb', [
	{
		name: 'Get Prices',
		value: 'getPrices',
		action: 'Get prices from Wildberries',
		description: 'With and without WB Wallet. Up to 12 products per request.',
	},
	{
		name: 'Get Products',
		value: 'getProducts',
		action: 'Get products from Wildberries',
		description: 'Description, characteristics, photos, and size chart',
	},
	{
		name: 'Get Questions',
		value: 'getQuestions',
		action: 'Get questions from Wildberries',
		description: 'What buyers ask and what answers they get',
	},
	{
		name: 'Get Reviews',
		value: 'getReviews',
		action: 'Get reviews from Wildberries',
		description: 'Review text, pros and cons, and seller replies',
	},
	{
		name: 'Get Sellers',
		value: 'getSellers',
		action: 'Get sellers from Wildberries',
		description: 'Rating, company, tax ID (INN), and registration number (OGRN)',
	},
	{
		name: 'Search Products',
		value: 'searchProducts',
		action: 'Search products on Wildberries',
		description: 'By search query, category, brand, or seller. Shows which results are sponsored.',
	},
]);
