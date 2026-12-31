# n8n-nodes-mpdata

This is an n8n community node. It lets you use [MPData](https://mpdata.dev/en/?utm_source=github&utm_medium=readme&utm_content=n8n-nodes-mpdata) in your n8n workflows.

MPData is an API with data from Ozon and Wildberries, two Russian marketplaces: products, prices, stock, and reviews.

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

Choose **Ozon** or **Wildberries (WB)** in **Resource**. Both have the same operations:

| Operation | What you get | Ozon | Wildberries |
|---|---|---|---|
| **Search Products** | Search by text, category, brand, or seller. Products come in the same order as on the marketplace | 1 credit per results page | 1 credit per results page |
| **Get Prices** | The regular price that any buyer pays, the lower price with a card or wallet, and stock for up to 12 products per request | 1 credit per product | 1 credit per product |
| **Get Products** | Full product details for up to 5 products per request | 2 credits per product | 1 credit per product |
| **Get Reviews** | Buyer ratings, review text, and seller replies | 1 credit per 20 reviews, 3 credits with seller replies | 1 credit per 50 reviews |
| **Get Questions** | Buyers' questions and the answers | 1 credit per 20 questions | 1 credit per request |
| **Get Sellers** | Average rating and company details for up to 20 sellers per request | 1 credit per seller | 1 credit per seller |

A page of search results has about 8 products on Ozon or up to 100 on Wildberries.

With **Minimum Price** or **Maximum Price**, you get only products in the price range, but every page read costs 1 credit, even if no product on it fits. One request reads up to 20 pages that have no matching products. After a response without products, the node stops.

With **Only With Text**, you also pay for the skipped Ozon reviews that have no text.

The node also works as a tool for the n8n AI Agent.

## Credentials

You need an MPData API key. One key works for both Ozon and Wildberries. You get 1,000 free credits in the first month, then 200 a month. No card required.

1. [Get an API key](https://app.mpdata.dev/keys?new=1&utm_source=github&utm_medium=readme&utm_content=n8n-nodes-mpdata).
2. In n8n, create an **MPData API** credential and paste the key into **API Key**.
3. Click **Save**. n8n checks the key, and the check costs no credits.

## Compatibility

This node needs n8n 2.46.1 or later. Tested with n8n 3.7.9.

## Usage

**Product ID.** The product ID is the number in the product URL: `ozon.ru/product/futbolka-happyfox-1173395288/`, `wildberries.ru/catalog/152540730/detail.aspx`. In **Get Reviews** and **Get Questions**, you can also paste the link itself. The same number stands for different products on the two marketplaces.

**Which price to compare.** `price` is the regular price that any buyer pays. `special_price` is the price if you use the payment method in `special_price_for`: `partner_banks` is an Ozon Card or a partner bank's card, `wb_wallet` is WB Wallet. If a product has a card discount, Ozon search shows only the discounted price: use **Get Prices** to get the regular one.

**Search queries** need to be in Russian, for example `наушники` (headphones). Product names, characteristics, and reviews come in Russian too.

**Simplify.** With **Simplify** on, you get one item per product, review, question, or seller, with the main fields. If a product has no `price`, `unknown_price` says why: `not_loaded` means that **Get Prices** can get it, and `failed` means that it couldn't be fetched this time: wait at least a minute and request it again in **Get Prices**. Turn **Simplify** off to get the whole [response](https://mpdata.dev/en/docs/response/), with all the fields.

**Items with `error`.** An item with `error` stands for data you didn't get:

| `error` | What it means |
|---|---|
| `not_found`, `invalid_request`, and [other codes](https://mpdata.dev/en/docs/errors/#errors-for-single-products) with an `id` | There's no data for this ID |
| `not_read` | The data for this ID couldn't be fetched this time. Request it again |
| `not_shown` | The marketplace doesn't show any more of this list |
| `not_loaded` | The search in a price range stopped after a response without products |
| `failed` | Part of the list couldn't be fetched. Request the list again |
| `reordered` | The list on the marketplace changed while it was read. Rows may be missing |
| `rate_limited`, `insufficient_credits`, and [other errors](https://mpdata.dev/en/docs/errors/) | The next page of the list returned an error. The items before it are what the node had already read |

**Long lists.** Set **Limit** to the number of products, reviews, or questions you need, or turn on **Return All**. The node requests the next pages for you. [How many the marketplace shows in total](https://mpdata.dev/en/docs/lists/#how-many-rows-per-endpoint).

**Many input items.** The node sends a request for each input item, and all of them go out at once. To stay within the [rate limit](https://mpdata.dev/en/docs/limits/), open **Settings** → **Request Options** → **Add Option** → **Batching**. The Free plan allows 2 requests per second: for **Get Prices**, set **Items per Batch** to 2 and **Batch Interval (ms)** to 1000. Set **On Error** to **Continue** so that one error doesn't discard the results for the other items.

**Retry On Fail** runs the node again for all input items, and you pay again for the ones that had already succeeded.

## Example workflows

Copy the file's contents and paste them into the n8n editor, then select your credential.

- [Track prices](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/examples/track-prices.json): record prices in a Google Sheet every day and see what changed.
- [Download reviews](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/examples/download-reviews.json): export reviews to a spreadsheet and find out what buyers complain about.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [MPData documentation](https://mpdata.dev/en/docs/)
* [Pricing](https://mpdata.dev/en/pricing/?utm_source=github&utm_medium=readme&utm_content=n8n-nodes-mpdata)
* Support: [support@mpdata.dev](mailto:support@mpdata.dev)

## License

[MIT](https://github.com/mpdata-dev/n8n-nodes-mpdata/blob/main/LICENSE)
