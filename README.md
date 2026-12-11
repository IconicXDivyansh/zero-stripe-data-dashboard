# Store Order History Dashboard

An agent answers questions about store orders from May through October 2025. It calls metric functions with a start and end date, and those results are what the dashboard renders.

The functions are in `src/lib/metrics.ts`. The CSV loader is in `src/lib/orders.ts`. The agent and the dashboard UI are not built yet. `src/app/page.tsx` is still the Next.js starter page.

## Data

`data/Store Order History, May to October 2025.csv`

One row is one line item. Several lines can share an `order_id`. `order_date`, `customer_id`, `is_repeat_customer`, and `sales_channel` are the same on every line of an order. Product, price, fulfillment, and return fields belong to the line.

The file has 28 line items, 20 orders, 18 customers, and 11 products. Order dates run from 2025-05-06 through 2025-10-27.

Columns: `order_id`, `line_item_id`, `order_date`, `customer_id`, `is_repeat_customer`, `product_id`, `product_title`, `product_category`, `variant`, `quantity`, `unit_price`, `discount_amount`, `line_total`, `sales_channel`, `fulfillment_status`, `returned`, `return_date`, `return_reason`, `refund_amount`.

`line_total` is `quantity * unit_price - discount_amount`. `return_date`, `return_reason`, and `refund_amount` are empty when `returned` is `false`.

## Clock

`currentDate` in `src/lib/metrics.ts` is `2025-10-31`. The agent turns phrases such as "this week" and "this month" into dates from that day, then passes `YYYY-MM-DD` strings to the functions. Both ends are inclusive.

## Metric functions

Each function takes `startDate` and `endDate`. The result includes those dates and also `queriedStartDate` and `queriedEndDate`: the same range clipped to 1 May 2025–31 October 2025. The count uses the clipped range. A request already inside that window comes back with both pairs equal.

| Function | What it returns |
| --- | --- |
| `numberOfSales` | Count of distinct `order_id` values with `order_date` in the range. Lines that share an order count once. |
| `topProductCategory` | `product_category` with the most line items. A tie goes to the name that comes first A–Z. |
| `topReturnReasons` | `return_reason` values on returned lines, filtered by `return_date`, ranked by count and then A–Z. |
| `numberOfRepeatCustomers` | Customers with 2 or more distinct orders in the range, counted from `customer_id` and `order_id`. |

## Run

```bash
pnpm install
pnpm dev
```

The app is at [http://localhost:3000](http://localhost:3000). Next.js 16, React 19, TypeScript, Tailwind CSS 4, pnpm.
