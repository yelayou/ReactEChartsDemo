// Generates the made-up sample data in public/data. Deterministic: same output every run.
//   node scripts/generate-data.mjs
import { writeFileSync } from "node:fs";

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const round = (n, step) => Math.round(n / step) * step;

// ---- Monthly positions for three fictional clients -------------------------
const months = Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);

function client(id, name, fx, settle, base, season, ratio) {
  const summary = months.map((month, i) => {
    const forecast = round(base * (1 + season * Math.sin((i / 12) * 2 * Math.PI) + (rand() - 0.5) * 0.12), 50000);
    const decay = Math.max(0, 1 - i / 13); // further out = less hedged
    const guaranteed = round(forecast * ratio * decay * (0.85 + rand() * 0.3), 25000);
    const leverage = round(guaranteed * (i < 6 ? 0.5 : 0.25), 25000);
    const contingent = round(forecast * 0.18 * (0.6 + rand() * 0.8), 25000);
    const contingentLeverage = round(contingent * 0.3, 25000);
    const maxPct = Math.max(0.35, 1 - i * 0.05);
    const minPct = Math.max(0.1, 0.6 - i * 0.05);
    return {
      month,
      forecastAmount: forecast,
      guaranteedAmount: guaranteed,
      guaranteedLeverage: leverage,
      contingentAmount: contingent,
      contingentLeverage,
      targetMinAmount: round(forecast * minPct, 50000),
      targetMaxAmount: round(forecast * maxPct, 50000),
    };
  });
  return { clientId: id, clientName: name, fxCurrency: fx, settlementCurrency: settle, fxDirection: "Buy", summary };
}

const clients = [
  client(101, "ABC Goods Ltd.", "USD", "CAD", 3000000, 0.15, 0.42),
  client(102, "Harbourfront Foods Inc.", "EUR", "CAD", 1800000, 0.3, 0.55),
  client(103, "Lakeview Outfitters Co.", "GBP", "USD", 900000, 0.4, 0.1),
];

// ---- Daily FX rates (random walk), business days over the past year --------
function days(from, to) {
  const out = [];
  for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function walk(start, annualVol, drift) {
  const sigma = annualVol / Math.sqrt(252);
  let r = start;
  return days("2026-01-01", "2026-12-24").map((date) => {
    // Box–Muller for a normal shock.
    const z = Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
    r = r * Math.exp(drift / 252 + sigma * z);
    return [date, Math.round(r * 10000) / 10000];
  });
}

const rates = {
  "USD/CAD": walk(1.3685, 0.06, -0.02),
  "EUR/CAD": walk(1.4920, 0.07, 0.03),
  "GBP/USD": walk(1.2710, 0.08, 0.01),
};

writeFileSync(new URL("../public/data/clients.json", import.meta.url), JSON.stringify(clients, null, 2) + "\n");
writeFileSync(new URL("../public/data/rates.json", import.meta.url), JSON.stringify(rates) + "\n");
console.log("wrote clients.json and rates.json");
