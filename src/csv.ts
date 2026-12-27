import { covered, type ClientSummary } from "./api";

const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(client: ClientSummary): string {
  const header = [
    "Month", "Guaranteed (remaining)", "Leverage", "Contingent", "Contingent leverage",
    "Total covered", "Forecast", "Target min", "Target max",
  ];
  const rows = client.summary.map((m) => [
    m.month, m.guaranteedAmount, m.guaranteedLeverage, m.contingentAmount, m.contingentLeverage,
    covered(m), m.forecastAmount, m.targetMinAmount, m.targetMaxAmount,
  ]);
  return [header, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";
}

/** e.g. ABCGoodsLtd_USD-CAD_2027-01_to_2027-12.csv */
export function csvFileName(client: ClientSummary) {
  const name = client.clientName.replace(/[^A-Za-z0-9]/g, "") || "Client";
  const first = client.summary[0]?.month ?? "start";
  const last = client.summary.at(-1)?.month ?? "end";
  return `${name}_${client.fxCurrency}-${client.settlementCurrency}_${first}_to_${last}.csv`;
}

export function download(href: string, fileName: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  a.click();
}

export function downloadCsv(client: ClientSummary) {
  const url = URL.createObjectURL(new Blob([toCsv(client)], { type: "text/csv;charset=utf-8" }));
  download(url, csvFileName(client));
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
