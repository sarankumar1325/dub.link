import { getBillingStartDate } from "@dub/utils/src/functions/datetime/billing-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const startDate = (billingCycleStart: number, today: Date) => {
  vi.setSystemTime(today);
  const date = getBillingStartDate(billingCycleStart);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()];
};

describe("getBillingStartDate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns this month's cycle start once it has passed", () => {
    expect(startDate(10, new Date(2026, 9, 20))).toEqual([2026, 10, 10]);
  });

  it("returns last month's cycle start before this month's", () => {
    expect(startDate(20, new Date(2026, 9, 10))).toEqual([2026, 9, 20]);
  });

  it("starts the new cycle on the billing cycle start day itself", () => {
    expect(startDate(15, new Date(2026, 9, 15))).toEqual([2026, 10, 15]);
  });

  it("rolls back into December in January", () => {
    expect(startDate(20, new Date(2026, 0, 10))).toEqual([2025, 12, 20]);
  });

  it("clamps day 31 to the length of the previous month, not the current one", () => {
    // Feb 2026 has 28 days
    expect(startDate(31, new Date(2026, 2, 15))).toEqual([2026, 2, 28]);
    // Jan has 31 days
    expect(startDate(31, new Date(2026, 1, 15))).toEqual([2026, 1, 31]);
  });

  it("uses Feb 29 in a leap year", () => {
    expect(startDate(31, new Date(2028, 2, 15))).toEqual([2028, 2, 29]);
  });

  it("clamps the cycle start in a short month once it has passed", () => {
    expect(startDate(31, new Date(2026, 1, 28))).toEqual([2026, 2, 28]);
  });
});
