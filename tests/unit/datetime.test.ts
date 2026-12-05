import { describe, expect, it } from "vitest";
import { endOfShopDayIso, formatDateTime, formatPhone, isIsoDateOnly, startOfShopDayIso } from "@/lib/datetime";
import { isNextDayDeliveryOrder } from "@/lib/delivery-window";

describe("datetime helpers", () => {
  it("formats an ISO timestamp for India locale", () => {
    expect(formatDateTime("2026-10-13T08:30:00.000Z")).toMatch(/2026/);
  });

  it("formats a 10-digit mobile number", () => {
    expect(formatPhone("9876543210")).toBe("+91 9876543210");
    expect(formatPhone(null)).toMatch(/no phone/i);
  });

  it("accepts only YYYY-MM-DD shop dates", () => {
    expect(isIsoDateOnly("2026-10-14")).toBe(true);
    expect(isIsoDateOnly("14-10-2026")).toBe(false);
  });

  it("converts a shop calendar day to UTC midnight-equivalent", () => {
    expect(startOfShopDayIso("2026-10-14")).toBe("2026-10-13T18:30:00.000Z");
  });

  it("converts a shop calendar day to an inclusive UTC end", () => {
    expect(endOfShopDayIso("2026-10-14")).toBe("2026-10-14T18:29:59.999Z");
  });

  it("treats 3:00 PM through 11:59 PM in India as next-day delivery", () => {
    expect(isNextDayDeliveryOrder(new Date("2026-12-05T09:30:00+05:30"))).toBe(false);
    expect(isNextDayDeliveryOrder(new Date("2026-12-05T14:59:00+05:30"))).toBe(false);
    expect(isNextDayDeliveryOrder(new Date("2026-12-05T15:00:00+05:30"))).toBe(true);
    expect(isNextDayDeliveryOrder(new Date("2026-12-05T23:59:00+05:30"))).toBe(true);
    expect(isNextDayDeliveryOrder(new Date("2026-12-06T00:00:00+05:30"))).toBe(false);
  });
});
