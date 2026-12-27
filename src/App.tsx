import { useCallback, useEffect, useMemo, useState } from "react";
import { covered, fetchClients, targetStatus, type ClientSummary } from "./api";
import { buildOption } from "./chartOption";
import { download, downloadCsv } from "./csv";
import DataTable from "./DataTable";
import { money, shortMonth } from "./format";
import { tokens } from "./theme";
import { useEChart } from "./useEChart";
import { useTheme } from "./useTheme";

type Load =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; clients: ClientSummary[] };

export default function App() {
  const { mode, toggle } = useTheme();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [clientId, setClientId] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    setLoad({ state: "loading" });
    fetchClients(ac.signal)
      .then((clients) => {
        setLoad({ state: "ready", clients });
        setClientId((id) => id ?? clients[0]?.clientId ?? null);
      })
      .catch((e: unknown) => {
        if (!ac.signal.aborted) setLoad({ state: "error", message: e instanceof Error ? e.message : String(e) });
      });
    return () => ac.abort();
  }, [attempt]);

  const client = load.state === "ready" ? load.clients.find((c) => c.clientId === clientId) ?? null : null;

  return (
    <div className="page">
      <header className="top">
        <div>
          <p className="eyebrow">React · TypeScript · Apache ECharts</p>
          <h1>Position summary</h1>
        </div>
        <button className="ghost" onClick={toggle} aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}>
          {mode === "dark" ? "☀︎ Light" : "☾ Dark"}
        </button>
      </header>

      {load.state === "loading" && <div className="card status" role="status">Loading sample data…</div>}

      {load.state === "error" && (
        <div className="card status" role="alert">
          <p>{load.message}</p>
          <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </div>
      )}

      {load.state === "ready" && client && (
        <>
          <div className="controls">
            <label>
              <span>Client</span>
              <select value={client.clientId} onChange={(e) => setClientId(Number(e.target.value))}>
                {load.clients.map((c) => (
                  <option key={c.clientId} value={c.clientId}>
                    {c.clientName} · {c.fxCurrency}/{c.settlementCurrency}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Stats client={client} />
          <ChartCard client={client} mode={mode} showTable={showTable} onToggleTable={() => setShowTable((v) => !v)} />
        </>
      )}

      <footer>
        Sample data for fictional clients. Built by{" "}
        <a href="https://www.yelayou.co">Yelayou Endale</a> ·{" "}
        <a href="https://github.com/yelayou/ReactEChartsDemo">Source on GitHub</a>
      </footer>
    </div>
  );
}

function Stats({ client }: { client: ClientSummary }) {
  const cur = client.fxCurrency;
  const forecast = client.summary.reduce((a, m) => a + m.forecastAmount, 0);
  const cover = client.summary.reduce((a, m) => a + covered(m), 0);
  const pct = forecast ? Math.round((cover / forecast) * 100) : 0;
  const below = client.summary.filter((m) => targetStatus(m) === "below").length;
  const above = client.summary.filter((m) => targetStatus(m) === "above").length;
  const outside = below + above;
  const detail = [below && `${below} below min`, above && `${above} above max`].filter(Boolean).join(", ");
  return (
    <dl className="stats">
      <div className="card stat">
        <dt>12-month forecast</dt>
        <dd>{money(forecast, cur)}</dd>
        <p>{client.fxDirection} {client.fxCurrency}, settle in {client.settlementCurrency}</p>
      </div>
      <div className="card stat">
        <dt>Covered</dt>
        <dd>{money(cover, cur)}</dd>
        <p>{pct}% of forecast</p>
      </div>
      <div className="card stat">
        <dt>Months outside target range</dt>
        <dd>{outside} of {client.summary.length}</dd>
        <p>{outside ? detail : "All months in range"}</p>
      </div>
    </dl>
  );
}

function ChartCard({
  client, mode, showTable, onToggleTable,
}: { client: ClientSummary; mode: "light" | "dark"; showTable: boolean; onToggleTable: () => void }) {
  const t = tokens[mode];
  // Width drives the layout; the option only depends on whether we're narrow.
  const [narrow, setNarrow] = useState(false);
  const option = useMemo(() => buildOption(client, t, narrow), [client, t, narrow]);
  const { elRef, chartRef, width } = useEChart(option);
  useEffect(() => {
    if (width) setNarrow(width < 560);
  }, [width]);

  const savePng = useCallback(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: t.surface });
    download(url, `${client.clientName.replace(/[^A-Za-z0-9]/g, "")}_position-summary.png`);
  }, [chartRef, client, t.surface]);

  const outside = client.summary.filter((m) => targetStatus(m) !== "in").length;
  const label =
    `Stacked bar chart of monthly cover for ${client.clientName} from ${shortMonth(client.summary[0].month)} ` +
    `to ${shortMonth(client.summary.at(-1)!.month)}, with forecast and target range lines. ` +
    `${outside} of ${client.summary.length} months are outside the target range. Use the data table for exact values.`;

  return (
    <section className="card chart-card" aria-labelledby="chart-title">
      <div className="chart-head">
        <div>
          <h2 id="chart-title">{client.clientName}</h2>
          <p className="muted">
            {client.fxCurrency} → {client.settlementCurrency} · monthly cover vs forecast and target range
          </p>
        </div>
        <div className="actions">
          <button className="ghost" onClick={onToggleTable} aria-expanded={showTable} aria-controls="data-table">
            {showTable ? "Hide table" : "Show table"}
          </button>
          <button className="ghost" onClick={() => downloadCsv(client)}>Export CSV</button>
          <button className="ghost" onClick={savePng}>Save PNG</button>
        </div>
      </div>
      <div ref={elRef} className="chart" role="img" aria-label={label} />
      {showTable && (
        <div id="data-table">
          <DataTable client={client} />
        </div>
      )}
    </section>
  );
}
