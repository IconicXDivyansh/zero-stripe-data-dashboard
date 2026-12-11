import { getLineItems, type LineItem } from "./orders";

/** Fixed "today" for this dataset. The agent resolves phrases such as "this week" from this date. */
export const currentDate = "2025-10-31";

const datasetStart = "2025-05-01";
const datasetEnd = currentDate;

type DateRange = {
  startDate: string;
  endDate: string;
  queriedStartDate: string;
  queriedEndDate: string;
};

export type NumberOfSalesResult = DateRange & {
  metric: "numberOfSales";
  count: number;
};

export type TopProductCategoryResult = DateRange & {
  metric: "topProductCategory";
  category: string | null;
  sales: number;
};

export type ReturnReasonCount = {
  reason: string;
  count: number;
};

export type TopReturnReasonsResult = DateRange & {
  metric: "topReturnReasons";
  reasons: ReturnReasonCount[];
};

export type RepeatCustomersResult = DateRange & {
  metric: "numberOfRepeatCustomers";
  count: number;
};

type QueryWindow = DateRange & {
  open: boolean;
};

export function numberOfSales(
  startDate: string,
  endDate: string,
): NumberOfSalesResult {
  const window = resolveWindow(startDate, endDate);
  const orderIds = new Set<string>();

  for (const line of linesInWindow(window, "orderDate")) {
    orderIds.add(line.orderId);
  }

  return {
    metric: "numberOfSales",
    ...rangeOf(window),
    count: orderIds.size,
  };
}

export function topProductCategory(
  startDate: string,
  endDate: string,
): TopProductCategoryResult {
  const window = resolveWindow(startDate, endDate);
  const counts = new Map<string, number>();

  for (const line of linesInWindow(window, "orderDate")) {
    counts.set(
      line.productCategory,
      (counts.get(line.productCategory) ?? 0) + 1,
    );
  }

  const top = [...counts.entries()].sort(byCountThenName)[0];

  return {
    metric: "topProductCategory",
    ...rangeOf(window),
    category: top?.[0] ?? null,
    sales: top?.[1] ?? 0,
  };
}

export function topReturnReasons(
  startDate: string,
  endDate: string,
): TopReturnReasonsResult {
  const window = resolveWindow(startDate, endDate);
  const counts = new Map<string, number>();

  for (const line of linesInWindow(window, "returnDate")) {
    if (!line.returned || !line.returnReason) {
      continue;
    }
    counts.set(line.returnReason, (counts.get(line.returnReason) ?? 0) + 1);
  }

  const reasons = [...counts.entries()]
    .sort(byCountThenName)
    .map(([reason, count]) => ({ reason, count }));

  return {
    metric: "topReturnReasons",
    ...rangeOf(window),
    reasons,
  };
}

export function numberOfRepeatCustomers(
  startDate: string,
  endDate: string,
): RepeatCustomersResult {
  const window = resolveWindow(startDate, endDate);
  const ordersByCustomer = new Map<string, Set<string>>();

  for (const line of linesInWindow(window, "orderDate")) {
    const orders = ordersByCustomer.get(line.customerId) ?? new Set<string>();
    orders.add(line.orderId);
    ordersByCustomer.set(line.customerId, orders);
  }

  let count = 0;
  for (const orders of ordersByCustomer.values()) {
    if (orders.size >= 2) {
      count++;
    }
  }

  return {
    metric: "numberOfRepeatCustomers",
    ...rangeOf(window),
    count,
  };
}

function linesInWindow(
  window: QueryWindow,
  field: "orderDate" | "returnDate",
): LineItem[] {
  if (!window.open) {
    return [];
  }

  return getLineItems().filter((line) => {
    const date = line[field];
    return (
      date !== null &&
      date >= window.queriedStartDate &&
      date <= window.queriedEndDate
    );
  });
}

function resolveWindow(startDate: string, endDate: string): QueryWindow {
  assertIsoDate(startDate, "startDate");
  assertIsoDate(endDate, "endDate");

  if (startDate > endDate) {
    return {
      startDate,
      endDate,
      queriedStartDate: startDate,
      queriedEndDate: endDate,
      open: false,
    };
  }

  const queriedStartDate = startDate > datasetStart ? startDate : datasetStart;
  const queriedEndDate = endDate < datasetEnd ? endDate : datasetEnd;

  return {
    startDate,
    endDate,
    queriedStartDate,
    queriedEndDate,
    open: queriedStartDate <= queriedEndDate,
  };
}

function rangeOf(window: QueryWindow): DateRange {
  return {
    startDate: window.startDate,
    endDate: window.endDate,
    queriedStartDate: window.queriedStartDate,
    queriedEndDate: window.queriedEndDate,
  };
}

function byCountThenName(
  left: [string, number],
  right: [string, number],
): number {
  if (right[1] !== left[1]) {
    return right[1] - left[1];
  }
  if (left[0] < right[0]) {
    return -1;
  }
  if (left[0] > right[0]) {
    return 1;
  }
  return 0;
}

function assertIsoDate(value: string, label: string): void {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error(`${label} must be a calendar date in YYYY-MM-DD form.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  const real =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!real) {
    throw new Error(`${label} must be a calendar date in YYYY-MM-DD form.`);
  }
}
