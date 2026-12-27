export interface MonthlySummary {
  /** ISO month, e.g. "2027-01" */
  month: string;
  forecastAmount: number;
  guaranteedAmount: number;
  guaranteedLeverage: number;
  contingentAmount: number;
  contingentLeverage: number;
  targetMinAmount: number;
  targetMaxAmount: number;
}

export interface ClientSummary {
  clientId: number;
  clientName: string;
  fxCurrency: string;
  settlementCurrency: string;
  fxDirection: string;
  summary: MonthlySummary[];
}

/** Everything that counts toward cover in a month. */
export const covered = (m: MonthlySummary) =>
  m.guaranteedAmount + m.guaranteedLeverage + m.contingentAmount + m.contingentLeverage;

// Sample data for fictional clients, served as a static file next to the app.
const DATA_URL = `${import.meta.env.BASE_URL}data/clients.json`;

export async function fetchClients(signal?: AbortSignal): Promise<ClientSummary[]> {
  const res = await fetch(DATA_URL, { signal });
  if (!res.ok) throw new Error(`Couldn't load data (HTTP ${res.status})`);
  return (await res.json()) as ClientSummary[];
}

export type TargetStatus = "below" | "above" | "in";

/** Where a month's cover sits against its target range. */
export function targetStatus(m: MonthlySummary): TargetStatus {
  const c = covered(m);
  if (c < m.targetMinAmount) return "below";
  if (c > m.targetMaxAmount) return "above";
  return "in";
}

/** Daily closing rates per currency pair, e.g. { "USD/CAD": [["2026-01-02", 1.3644], ...] } */
export type RateSeries = Record<string, [date: string, rate: number][]>;

export async function fetchRates(signal?: AbortSignal): Promise<RateSeries> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/rates.json`, { signal });
  if (!res.ok) throw new Error(`Couldn't load rates (HTTP ${res.status})`);
  return (await res.json()) as RateSeries;
}

export const pairOf = (c: ClientSummary) => `${c.fxCurrency}/${c.settlementCurrency}`;
