# n8n-nodes-mpdata

Use the [MPData](https://mpdata.dev/en/?utm_source=github&utm_medium=referral&utm_campaign=readme&utm_content=n8n-nodes-mpdata) community node to search Ozon and Wildberries, compare prices, check stock, and read buyer reviews in your n8n workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

![Get prices from Ozon in n8n](https://raw.githubusercontent.com/mpdata-dev/n8n-nodes-mpdata/main/assets/prices.png)

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Example workflows](#example-workflows)
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-mpdata`.

## Operations

Under **Resource**, choose **Ozon** or **Wildberries (WB)**. Both support the following operations:

| Operation | What you get | Ozon | Wildberries |
|---|---|---|---|
| **Search Products** | Find products by search term, category, brand, or seller. Results follow the marketplace's sort order | 1 credit per results page | 1 credit per results page |
| **Get Prices** | Compare regular and discounted prices and check stock for up to 12 products per request | 1 credit per product | 1 credit per product |
| **Get Products** | Full product details for up to 5 products per request | 2 credits per product | 1 credit per product |
| **Get Reviews** | Buyer ratings, review text, and seller replies | 1 credit per 20 reviews, or 3 credits per 20 with seller replies | 1 credit per 50 reviews |
| **Get Questions** | Buyer questions and answers across product variants | 1 credit per 20 questions | 1 credit per request |
| **Get Sellers** | Average rating and company details for up to 20 sellers per request | 1 credit per seller | 1 credit per seller |

A page of search results has about 8 products on Ozon or up to 100 on Wildberries.

**Price filters.** Each page costs 1 credit, even if no products match your price range. A single request can read up to 20 pages without a match. If a request returns no products, the node stops.

**Reviews With Text Only.** On Ozon, ratings without text still count toward the cost, even when you exclude them.

The node also works as a tool for the n8n AI Agent.

## Credentials

One MPData API key works for both marketplaces. You get 1,000 free credits in your first month and 200 each month after that. No card required.

1. [Get an API key](https://app.mpdata.dev/keys?new=1&utm_source=github&utm_medium=referral&utm_campaign=readme&utm_content=n8n-nodes-mpdata).
2. In n8n, create an **MPData API** credential and paste the key into **API Key**.
3. Click **Save**. n8n checks the key at no charge.

## Compatibility

This node needs n8n 2.46.1 or later. Tested with n8n 3.7.9.

## Usage

**Product ID.** Look for the number in the product URL: `ozon.ru/product/futbolka-happyfox-1173395288/` or `wildberries.ru/catalog/152540730/detail.aspx`. For **Get Reviews** and **Get Questions**, you can paste the URL instead. The same ID can refer to different products on Ozon and Wildberries.

**Which price should I use?** `price` is the regular price. `special_price` applies only when you use the payment method in `special_price_for`: `partner_banks` means an Ozon Card or a partner bank's card, and `wb_wallet` means WB Wallet. If Ozon search shows only the discounted price, use **Get Prices** to find the regular price.

**Search terms.** Enter a Russian term, such as `наушники` (headphones). Product names, specifications, and reviews are in Russian.

**Simplify.** Leave this on for one item per product, review, question, or seller with the main fields. Turn it off for the full [response](https://mpdata.dev/en/docs/response/).

**Missing price.** If `price` is missing, check `unknown_price`. For `not_loaded`, use **Get Prices**. For `failed`, wait at least a minute before trying **Get Prices** again.

**Missing results.** Check the item's `error` field:

| `error` | What it means |
|---|---|
| `not_found`, `invalid_request`, and [other codes](https://mpdata.dev/en/docs/errors/#errors-for-single-products) with an `id` | There's no data for this ID |
| `not_read` | Could not retrieve data for this ID. Try the ID again |
| `not_shown` | The marketplace does not show the rest of the list |
| `not_loaded` | The search stopped when a request returned no products in your price range |
| `failed` | Could not retrieve part of the list. Request the list again |
| `reordered` | The order changed during the request. Some items may be missing |
| `rate_limited`, `insufficient_credits`, and [other errors](https://mpdata.dev/en/docs/errors/) | The next page failed to load. You still have the items from earlier pages |

**Long lists.** Set **Limit** to the number of results you need or turn on **Return All**. The node fetches subsequent pages automatically. [Marketplace limits](https://mpdata.dev/en/docs/lists/#how-many-rows-per-endpoint)

**Batch requests.** By default, n8n sends a request for each input item at the same time. To stay within the [rate limit](https://mpdata.dev/en/docs/limits/), open **Settings → Request Options → Add Option → Batching**. The Free plan allows 2 requests per second. For **Get Prices**, set **Items per Batch** to `2` and **Batch Interval (ms)** to `1000`.

**If one item fails**, set **On Error** to **Continue** to keep the other results. **Retry On Fail** reruns every input item. You'll pay again for items that already succeeded.

## Example workflows

Copy the contents of a workflow file, paste them into the n8n editor, and select your MPData credential.

- [Track prices](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/examples/track-prices.json): record prices in a Google Sheet every day and see what changed.
- [Download reviews](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/examples/download-reviews.json): export reviews to a spreadsheet and find out what buyers complain about.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [MPData documentation](https://mpdata.dev/en/docs/)
* [Pricing](https://mpdata.dev/en/pricing/?utm_source=github&utm_medium=referral&utm_campaign=readme&utm_content=n8n-nodes-mpdata)
* Support: [support@mpdata.dev](mailto:support@mpdata.dev)

## License

[MIT](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/LICENSE)
