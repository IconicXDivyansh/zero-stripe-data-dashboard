import { readFileSync } from "node:fs";
import path from "node:path";

export type LineItem = {
  orderId: string;
  lineItemId: string;
  orderDate: string;
  customerId: string;
  isRepeatCustomer: boolean;
  productId: string;
  productTitle: string;
  productCategory: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  lineTotal: number;
  salesChannel: string;
  fulfillmentStatus: string;
  returned: boolean;
  returnDate: string | null;
  returnReason: string | null;
  refundAmount: number | null;
};

const dataFile = path.join(
  process.cwd(),
  "data",
  "Store Order History, May to October 2025.csv",
);

let lineItems: LineItem[] | null = null;

export function getLineItems(): LineItem[] {
  if (!lineItems) {
    lineItems = parseOrderHistory(readFileSync(dataFile, "utf8"));
  }
  return lineItems;
}

export function parseOrderHistory(csv: string): LineItem[] {
  const rows = parseCsv(csv.replace(/^\uFEFF/, ""));
  const header = rows[0];
  if (!header) {
    throw new Error("Order history CSV is empty.");
  }

  const index = new Map(header.map((name, position) => [name, position]));
  const column = (row: string[], name: string): string => {
    const position = index.get(name);
    if (position === undefined) {
      throw new Error(`Order history CSV is missing the ${name} column.`);
    }
    return row[position] ?? "";
  };

  return rows.slice(1).map((row) => {
    const returned = column(row, "returned") === "true";
    const returnDate = column(row, "return_date");
    const returnReason = column(row, "return_reason");
    const refundAmount = column(row, "refund_amount");

    return {
      orderId: column(row, "order_id"),
      lineItemId: column(row, "line_item_id"),
      orderDate: column(row, "order_date"),
      customerId: column(row, "customer_id"),
      isRepeatCustomer: column(row, "is_repeat_customer") === "true",
      productId: column(row, "product_id"),
      productTitle: column(row, "product_title"),
      productCategory: column(row, "product_category"),
      variant: column(row, "variant"),
      quantity: Number(column(row, "quantity")),
      unitPrice: Number(column(row, "unit_price")),
      discountAmount: Number(column(row, "discount_amount")),
      lineTotal: Number(column(row, "line_total")),
      salesChannel: column(row, "sales_channel"),
      fulfillmentStatus: column(row, "fulfillment_status"),
      returned,
      returnDate: returned ? returnDate : null,
      returnReason: returned ? returnReason : null,
      refundAmount: returned ? Number(refundAmount) : null,
    };
  });
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === ",") {
      row.push(field);
      field = "";
      continue;
    }

    if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      field = "";
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}
