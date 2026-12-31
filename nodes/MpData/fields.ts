import type { INodeProperties } from 'n8n-workflow';

const WITHOUT_SPACES = "={{ String($value).replace(/\\s/g, '') }}";

const productOf = (resource: string, link: string, regex: string): INodeProperties => ({
	displayName: 'Product',
	name: 'productId',
	type: 'resourceLocator',
	default: { mode: 'id', value: '' },
	required: true,
	description:
		'Enter the numeric ID from the <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">product URL</a> or choose By URL to paste the link',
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
						errorMessage: 'Enter one product ID with up to 19 digits and no leading zeros',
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
		description: 'Enter a Russian search term, such as наушники (headphones)',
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
			'Enter up to 12 <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">product IDs</a>, separated by commas',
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
			'Enter up to 5 <a href="https://mpdata.dev/en/docs/start/#use-your-own-products">product IDs</a>, separated by commas',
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
			'Enter up to 20 seller IDs, separated by commas. Find <code>seller_id</code> in the simplified product details.',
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
					'Enter comma-separated value IDs from <a href="https://mpdata.dev/en/docs/api/filters/">/filters</a>. Products must match at least one value for each filter.',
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
					'Choose an ID from the <a href="https://mpdata.dev/en/docs/api/categories/">category tree</a> instead of entering a query. If a Wildberries section has no products of its own, choose a subcategory.',
				routing: { send: { type: 'query', property: 'category_id' } },
			},
			{
				displayName: 'Maximum Price',
				name: 'priceMax',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description:
					'Enter a whole number of rubles. Each page costs 1 credit, even if no products match. <a href="https://mpdata.dev/en/docs/data/prices/#price-range-in-search">Which products may be missing?</a>',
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
					'Enter a whole number of rubles. Each page costs 1 credit, even if no products match. <a href="https://mpdata.dev/en/docs/data/prices/#price-range-in-search">Which products may be missing?</a>',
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
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { operation: ['searchProducts'] } },
		options: [
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'popular',
				description:
					'When sorting by price, Wildberries uses <code>price</code> and Ozon uses <code>special_price</code>',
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
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['ozon'], operation: ['getPrices'] } },
		options: [
			{
				displayName: 'Include Seller',
				name: 'includeSeller',
				type: 'boolean',
				default: false,
				description: 'Whether to include seller information with each price check',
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
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { operation: ['getReviews'] } },
		options: [
			{
				displayName: 'Include Seller Replies',
				name: 'includeSellerReplies',
				type: 'boolean',
				default: false,
				description:
					'Whether to include seller replies and comments. Each request costs 3 credits and returns up to 20 reviews.',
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
					'Include reviews with this many stars or fewer. On Ozon, choose Lowest Rating First or leave Sort unset.',
				routing: { send: { type: 'query', property: 'max_rating' } },
			},
			{
				displayName: 'Only This Variant',
				name: 'variantOnly',
				type: 'boolean',
				default: false,
				description:
					'Whether to include only reviews for this product ID. On Wildberries, one ID covers all sizes of the same color.',
				routing: { send: { type: 'query', property: 'variant_only' } },
			},
			{
				displayName: 'Reviews With Text Only',
				name: 'withText',
				type: 'boolean',
				default: false,
				description:
					'Whether to exclude ratings without text. On Ozon, excluded ratings still count toward the cost.',
				routing: { send: { type: 'query', property: 'with_text' } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'rating_asc',
				description: "Leave Sort unset for Ozon's default mix of recent and helpful reviews",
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
				description: 'Wildberries shows the newest reviews first by default',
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
