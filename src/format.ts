const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
const longMonthFmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const compactFmt = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const toDate = (isoMonth: string) => new Date(`${isoMonth}-01T00:00:00Z`);

/** "2027-01" -> "Jan ’27" */
export const shortMonth = (isoMonth: string) => monthFmt.format(toDate(isoMonth)).replace(" ", " ’");
/** "2027-01" -> "January 2027" */
export const longMonth = (isoMonth: string) => longMonthFmt.format(toDate(isoMonth));
/** 2500000 -> "2.5M" */
export const compact = (n: number) => compactFmt.format(n);

const moneyCache = new Map<string, Intl.NumberFormat>();
/** 2500000, "USD" -> "$2,500,000" */
export function money(n: number, currency: string) {
  let f = moneyCache.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
    moneyCache.set(currency, f);
  }
  return f.format(n);
}
