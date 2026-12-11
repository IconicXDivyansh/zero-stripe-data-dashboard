# Store Order History Dashboard

Natural-language dashboard for the **Store Order History** dataset. A question is resolved to a date range, then one or more metric functions run over that range. The values those functions return are what the dashboard renders.

## Dataset

| | |
| --- | --- |
| File | `/data/Store Order History, May to October 2025.csv` |
| Format | CSV, header row, comma-separated |
| Grain | One row is one line item |
| Rows | 28 line items |
| Orders | 20 distinct `order_id` values |
| Customers | 18 distinct `customer_id` values |
| Products | 11 distinct `product_id` values |
| Order dates in the file | 2025-05-06 through 2025-10-27 |
| Coverage window | 1 May 2025 through 31 October 2025, inclusive |

Several line items share one order. `order_date`, `customer_id`, `is_repeat_customer`, and `sales_channel` are the same on every line of an order. Product, price, fulfillment, and return fields belong to the line.

A requested range is intersected with 1 May 2025–31 October 2025 before a metric runs. If the intersection is empty, the metric returns a zero or an empty list, and the result still includes the requested range and the range that was actually queried.

## Columns

| Column | Level | Type | Meaning |
| --- | --- | --- | --- |
| `order_id` | Order | string | Order id, such as `#1047`. One sale. |
| `line_item_id` | Line | string | Line id, such as `LI-500052`. Unique per row. |
| `order_date` | Order | `YYYY-MM-DD` | Date the order was placed. |
| `customer_id` | Order | string | Customer id, such as `C-10233`. |
| `is_repeat_customer` | Order | `true` or `false` | Flag stored on that order. `true` means this customer had ordered before this order. It can be `true` on a customer who appears only once in this file, and it can change between a customer's orders. |
| `product_id` | Line | string | Product id, such as `P-1006`. |
| `product_title` | Line | string | Product name. Stable for a `product_id`. |
| `product_category` | Line | string | Category of that product. |
| `variant` | Line | string | Size and color, such as `M / Black` or `One Size / Charcoal`. |
| `quantity` | Line | integer | Units on the line. In this file, 1–3. |
| `unit_price` | Line | decimal | Price per unit, two decimal places. |
| `discount_amount` | Line | decimal | Discount on the line, two decimal places. `0.00` when there is no discount. |
| `line_total` | Line | decimal | `quantity * unit_price - discount_amount`. |
| `sales_channel` | Order | string | Where the order was placed. |
| `fulfillment_status` | Line | string | Fulfillment of this line. Can differ across lines of the same order. |
| `returned` | Line | `true` or `false` | Whether this line was returned. |
| `return_date` | Line | `YYYY-MM-DD` or empty | Date of the return. Empty when `returned` is `false`. |
| `return_reason` | Line | string or empty | Why the line was returned. Empty when `returned` is `false`. |
| `refund_amount` | Line | decimal or empty | Amount refunded for the line. Empty when `returned` is `false`. It is not always equal to `line_total`. |

### Values in this file

`product_category`: Accessories, Bottoms, Knitwear, Outerwear, Tops.

`sales_channel`: Instagram, Online Store, Point of Sale, Shop app.

`fulfillment_status`: `fulfilled`, `partially_fulfilled`, `unfulfilled`.

`return_reason`, only on rows where `returned` is `true`: Changed mind, Defective, Not as pictured, Too large, Too small.

`product_id` and `product_title`:

| `product_id` | `product_title` | `product_category` |
| --- | --- | --- |
| `P-1001` | Alpine Down Parka | Outerwear |
| `P-1002` | Northridge Insulated Jacket | Outerwear |
| `P-1003` | Harbor Rain Shell | Outerwear |
| `P-1004` | Merino Crew Sweater | Knitwear |
| `P-1005` | Cable Knit Cardigan | Knitwear |
| `P-1006` | Organic Cotton Tee | Tops |
| `P-1007` | Linen Button Shirt | Tops |
| `P-1008` | Selvedge Slim Jeans | Bottoms |
| `P-1009` | Utility Chino | Bottoms |
| `P-1010` | Wool Beanie | Accessories |
| `P-1011` | Leather Gloves | Accessories |

Eight of the 28 lines are returns. Their `return_date` values run from 2025-07-08 through 2025-10-27.

## Clock

**Today is Friday, 31 October 2025.**

Phrases such as "this week", "this month", and "last 30 days" are calculated from that date. They do not follow the real current date.

Weeks are ISO-8601: Monday through Sunday. A period that would run past 31 October 2025 stops on that day.

| Phrase | Start | End |
| --- | --- | --- |
| today | 2025-10-31 | 2025-10-31 |
| yesterday | 2025-10-30 | 2025-10-30 |
| this week | 2025-10-27 | 2025-10-31 |
| last week | 2025-10-20 | 2025-10-26 |
| this month | 2025-10-01 | 2025-10-31 |
| last month | 2025-09-01 | 2025-09-30 |
| this quarter | 2025-10-01 | 2025-10-31 |
| last quarter | 2025-07-01 | 2025-09-30 |
| this year / year to date | 2025-05-01 | 2025-10-31 |
| last 7 days | 2025-10-25 | 2025-10-31 |
| last 30 days | 2025-10-02 | 2025-10-31 |
| May | 2025-05-01 | 2025-05-31 |
| June | 2025-06-01 | 2025-06-30 |
| July | 2025-07-01 | 2025-07-31 |
| August | 2025-08-01 | 2025-08-31 |
| September | 2025-09-01 | 2025-09-30 |
| October | 2025-10-01 | 2025-10-31 |
| all time / full history | 2025-05-01 | 2025-10-31 |

"Last N days" includes 31 October 2025. "This year" is the calendar year clipped to the dataset, so it starts on 1 May 2025.

Dates passed into metric functions are `YYYY-MM-DD` strings. Both ends are inclusive.

## How a question becomes a dashboard

1. Read the question.
2. Turn relative language into a `startDate` and an `endDate` using the table above.
3. Call the metric function that matches the question. A question that asks for several things calls several functions, each with the same or its own range.
4. Render each return value as a dashboard block: a single number, a single category, or a ranked list.

## Metric functions

Every function takes `startDate` and `endDate`.

Sales, category, and repeat-customer metrics keep a row when `order_date` is inside the range. Return reasons keep a row when `return_date` is inside the range.

### 1. Number of sales

Count of distinct `order_id` values whose `order_date` is in the range. Line items that share an `order_id` count as one sale.

```ts
function numberOfSales(startDate: string, endDate: string): {
  metric: "numberOfSales";
  startDate: string;
  endDate: string;
  queriedStartDate: string;
  queriedEndDate: string;
  count: number;
}
```

`count` is `0` when the range contains no orders.

Example: "How many sales this month?" calls `numberOfSales("2025-10-01", "2025-10-31")`.

### 2. Top product category

The `product_category` with the most line items in the range. Category is stored on the line, and one order can contain more than one category, so this counts rows (`line_item_id`), not orders.

```ts
function topProductCategory(startDate: string, endDate: string): {
  metric: "topProductCategory";
  startDate: string;
  endDate: string;
  queriedStartDate: string;
  queriedEndDate: string;
  category: string | null;
  sales: number;
}
```

`sales` is the number of line items in that category. `category` is `null` and `sales` is `0` when the range has no line items. If two categories have the same count, the one that comes first alphabetically wins.

Example: "What was the top product category last week?" calls `topProductCategory("2025-10-20", "2025-10-26")`.

### 3. Top return reasons

`return_reason` values ranked by how many returned lines cite them. A row counts only when `returned` is `true` and `return_date` is in the range. Rows with `returned` set to `false` have an empty `return_reason` and are ignored.

```ts
function topReturnReasons(startDate: string, endDate: string): {
  metric: "topReturnReasons";
  startDate: string;
  endDate: string;
  queriedStartDate: string;
  queriedEndDate: string;
  reasons: Array<{
    reason: string;
    count: number;
  }>;
}
```

`reasons` is sorted by `count` descending, then by `reason` A–Z. It is an empty array when the range has no returns. `count` is the number of line items with that reason.

Example: "What are the top return reasons in September?" calls `topReturnReasons("2025-09-01", "2025-09-30")`.

### 4. Number of repeat customers

Count of distinct `customer_id` values with 2 or more distinct `order_id` values whose `order_date` is in the range.

This does not read `is_repeat_customer`. That column is the flag on a single order. This metric counts customers who placed at least two orders inside the requested window.

```ts
function numberOfRepeatCustomers(startDate: string, endDate: string): {
  metric: "numberOfRepeatCustomers";
  startDate: string;
  endDate: string;
  queriedStartDate: string;
  queriedEndDate: string;
  count: number;
}
```

A customer with one order in the range is not counted. Orders outside the range do not count toward the two-order minimum. `count` is `0` when nobody qualifies.

Example: "How many repeat customers did we have this quarter?" calls `numberOfRepeatCustomers("2025-10-01", "2025-10-31")`.

## Project

Next.js App Router app, created with pnpm.

| | |
| --- | --- |
| Next.js | 16.5.1 |
| React | 19.3.1 |
| TypeScript | 5 |
| Tailwind CSS | 4.3.3 |
| Package manager | pnpm 10.33.2 |

```bash
pnpm install
pnpm dev
```

`pnpm dev` starts the app at [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Lint |

The page at `src/app/page.tsx` is still the starter page. The metric functions above are the contract for the query layer; they are not implemented in code yet.
