const SHOP_TIME_ZONE = "Asia/Kolkata";

/** Hour in India (0–23). Midnight is 0, even if the runtime reports 24. */
function shopHour(date: Date): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOP_TIME_ZONE,
    hour: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(date)
    .find((part) => part.type === "hour")?.value;
  const value = Number(hour);
  if (!Number.isFinite(value) || value === 24) {
    return 0;
  }
  return value;
}

/** From 3:00 PM until midnight, delivery is the next day after 3:00 PM. */
export function isNextDayDeliveryOrder(date: Date): boolean {
  return shopHour(date) >= 15;
}
