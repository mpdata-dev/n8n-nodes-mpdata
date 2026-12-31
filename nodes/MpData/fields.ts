import type { INodeProperties } from 'n8n-workflow';

const WITHOUT_SPACES = "={{ String($value).replace(/\\s/g, '') }}";

const productOf = (resource: string, link: string, regex: string): INodeProperties => ({
	displayName: 'Product',
	name: 'productId',
	type: 'resourceLocator',
	default: { mode: 'id', value: '' },
	required: true,
	description:
		'You can find the product ID <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">in the product link</a>',
	displayOptions: {
		show: { resource: [resource], operation: ['getReviews', 'getQuestions'] },
	},
	routing: {
		request: {
			method: 'GET',
			url: `=/v1/${resource}/products/{{ toPathSegment($value) }}/{{ $parameter.operation === 'getReviews' ? 'reviews' : 'questions' }}`,
		},
	},
	modes: [
		{
			displayName: 'By ID',
			name: 'id',
			type: 'string',
			placeholder: `e.g. ${new RegExp(regex).exec(link)?.[1]}`,
			validation: [
				{
					type: 'regex',
					properties: {
						regex: '[1-9][0-9]{0,18}',
						errorMessage: 'Enter IDs only: up to 19 digits each, no leading zeros',
					},
				},
			],
		},
		{
			displayName: 'By URL',
			name: 'url',
			type: 'string',
			placeholder: `e.g. ${link}`,
			extractValue: { type: 'regex', regex },
			validation: [
				{
					type: 'regex',
					properties: {
						regex: `${regex}.*`,
						errorMessage: `Enter a product link, such as ${link}`,
					},
				},
			],
		},
	],
});

export const fields: INodeProperties[] = [
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		default: '',
		description: 'The text to search for, in Russian',
		displayOptions: { show: { operation: ['searchProducts'] } },
		routing: { send: { type: 'query', property: 'query', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'Product IDs',
		name: 'productIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 1173395288,6216642010',
		description:
			'Up to 12 product IDs, separated by commas. You can find an ID <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">in the product link</a>.',
		displayOptions: { show: { operation: ['getPrices'] } },
		routing: { send: { type: 'query', property: 'product_ids', value: WITHOUT_SPACES } },
	},
	{
		displayName: 'Product IDs',
		name: 'productIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 6216642010,1173395288',
		description:
			'Up to 5 product IDs, separated by commas. You can find an ID <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">in the product link</a>.',
		displayOptions: { show: { operation: ['getProducts'] } },
	},
	productOf(
		'ozon',
		'https://www.ozon.ru/product/futbolka-happyfox-1173395288/',
		'(?:https?:\\/\\/)?(?:www\\.)?ozon\\.ru\\/product\\/(?:[^\\/?#]*-)?([0-9]+)',
	),
	productOf(
		'wb',
		'https://www.wildberries.ru/catalog/152540730/detail.aspx',
		'(?:https?:\\/\\/)?(?:www\\.)?wildberries\\.ru\\/catalog\\/([0-9]+)',
	),
	{
		displayName: 'Seller IDs',
		name: 'sellerIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 50771,65691',
		description:
			'Up to 20 seller IDs, separated by commas. You get them with a product, in <code>seller_id</code>.',
		displayOptions: { show: { operation: ['getSellers'] } },
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: { show: { operation: ['searchProducts', 'getReviews', 'getQuestions'] } },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: {
			show: { operation: ['searchProducts', 'getReviews', 'getQuestions'], returnAll: [false] },
		},
	},
	{
		displayName: 'Simplify',
		name: 'simplify',
		type: 'boolean',
		default: true,
		description: 'Whether to return a simplified version of the response instead of the raw data',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { operation: ['searchProducts'] } },
		options: [
			{
				displayName: 'Attribute IDs',
				name: 'attributeIds',
				type: 'string',
				default: '',
				description:
					'Value IDs from <a href="https://mpdata.dev/en/docs/api/filters/">/filters</a>, separated by commas. A product must match at least one of the values you pass for each filter.',
				routing: { send: { type: 'query', property: 'attribute_ids', value: WITHOUT_SPACES } },
			},
			{
				displayName: 'Brand IDs',
				name: 'brandIds',
				type: 'string',
				default: '',
				description:
					'Brand IDs from <a href="https://mpdata.dev/en/docs/api/filters/">/filters</a>, separated by commas',
				routing: { send: { type: 'query', property: 'brand_ids', value: WITHOUT_SPACES } },
			},
			{
				displayName: 'Category ID',
				name: 'categoryId',
				type: 'string',
				default: '',
				description:
					'ID from the <a href="https://mpdata.dev/en/docs/api/categories/">category tree</a>. Pass either this or \'Query\'. If a Wildberries section has no product list of its own, use one of the categories inside it.',
				routing: { send: { type: 'query', property: 'category_id' } },
			},
			{
				displayName: 'Maximum Price',
				name: 'priceMax',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description:
					'Maximum price, in whole rubles. You get only products in the price range. Every page read costs 1 credit, even if no product on it fits.',
				routing: {
					request: { qs: { price_max: '={{ $value || undefined }}', price_strict: true } },
				},
			},
			{
				displayName: 'Minimum Price',
				name: 'priceMin',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description:
					'Minimum price, in whole rubles. You get only products in the price range. Every page read costs 1 credit, even if no product on it fits. <a href="https://mpdata.dev/en/docs/data/prices/#price-range-in-search">Which products may be missing</a>.',
				routing: { request: { qs: { price_min: '={{ $value }}', price_strict: true } } },
			},
			{
				displayName: 'Seller IDs',
				name: 'sellerIds',
				type: 'string',
				default: '',
				description:
					'Seller IDs from <a href="https://mpdata.dev/en/docs/api/filters/">/filters</a>, separated by commas',
				routing: { send: { type: 'query', property: 'seller_ids', value: WITHOUT_SPACES } },
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: { operation: ['searchProducts'] } },
		options: [
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'popular',
				description:
					'Order of the products. When you sort by price, Wildberries uses <code>price</code> and Ozon uses <code>special_price</code>.',
				options: [
					{ name: 'Cheapest First', value: 'price_asc' },
					{ name: 'Highest Rated First', value: 'rating_desc' },
					{ name: 'Most Expensive First', value: 'price_desc' },
					{ name: 'Most Popular First', value: 'popular' },
					{ name: 'Newest First', value: 'newest' },
				],
				routing: { send: { type: 'query', property: 'sort' } },
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: { resource: ['ozon'], operation: ['getPrices'] } },
		options: [
			{
				displayName: 'Include Seller',
				name: 'includeSeller',
				type: 'boolean',
				default: false,
				description: 'Whether to include the seller',
				routing: {
					send: {
						type: 'query',
						property: 'include',
						value: "={{ $value ? 'seller' : undefined }}",
					},
				},
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: { operation: ['getReviews'] } },
		options: [
			{
				displayName: 'Include Seller Replies',
				name: 'includeSellerReplies',
				type: 'boolean',
				default: false,
				description:
					'Whether to include seller replies and comments. The request then costs 3 credits and returns up to 20 reviews.',
				displayOptions: { show: { '/resource': ['ozon'] } },
				routing: {
					send: {
						type: 'query',
						property: 'include',
						value: "={{ $value ? 'seller_reply' : undefined }}",
					},
				},
			},
			{
				displayName: 'Maximum Rating',
				name: 'maxRating',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 5 },
				default: 3,
				description:
					'Only reviews with this rating or lower. On Ozon, you can combine it only with the <code>rating_asc</code> sort order.',
				routing: { send: { type: 'query', property: 'max_rating' } },
			},
			{
				displayName: 'Only This Variant',
				name: 'variantOnly',
				type: 'boolean',
				default: false,
				description:
					'Whether to return only reviews of the variant with this product ID, not of other colors or sizes. On Wildberries, all sizes of a color share one ID, so you get the reviews of that color.',
				routing: { send: { type: 'query', property: 'variant_only' } },
			},
			{
				displayName: 'Only With Text',
				name: 'withText',
				type: 'boolean',
				default: false,
				description:
					'Whether to return only reviews that include text, not just a rating. On Ozon, you also pay for the skipped reviews that have no text.',
				routing: { send: { type: 'query', property: 'with_text' } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'rating_asc',
				description: 'Order of the reviews. By default, Ozon puts new and helpful reviews first.',
				displayOptions: { show: { '/resource': ['ozon'] } },
				options: [
					{ name: 'Highest Rating First', value: 'rating_desc' },
					{ name: 'Lowest Rating First', value: 'rating_asc' },
				],
				routing: { send: { type: 'query', property: 'sort' } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'newest',
				description: 'Order of the reviews. By default, Wildberries puts new ones first.',
				displayOptions: { show: { '/resource': ['wb'] } },
				options: [
					{ name: 'Highest Rating First', value: 'rating_desc' },
					{ name: 'Lowest Rating First', value: 'rating_asc' },
					{ name: 'Newest First', value: 'newest' },
				],
				routing: { send: { type: 'query', property: 'sort' } },
			},
		],
	},
];
