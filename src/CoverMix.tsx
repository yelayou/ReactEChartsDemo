import { useMemo } from "react";
import { covered, targetStatus, type ClientSummary } from "./api";
import { BAR_SERIES } from "./chartOption";
import { coverMixOption } from "./coverMixOption";
import { compact, longMonth, money } from "./format";
import { tokens, type Mode } from "./theme";
import { useEChart } from "./useEChart";

export default function CoverMix({
  client, selected, onSelect, mode,
}: { client: ClientSummary; selected: number; onSelect: (i: number) => void; mode: Mode }) {
  const t = tokens[mode];
  const m = client.summary[selected];
  const cur = client.fxCurrency;
  const total = covered(m);
  const status = targetStatus(m);
  const option = useMemo(() => coverMixOption(m, cur, t, false), [m, cur, t]);
  const { elRef } = useEChart(option);

  const label =
    `Donut chart of cover for ${longMonth(m.month)}: ` +
    BAR_SERIES.map((s) => `${s.name} ${Math.round((m[s.key] / total) * 100)}%`).join(", ") + ".";

  return (
    <section className="card panel" aria-labelledby="mix-title">
      <div className="panel-head">
        <div>
          <h2 id="mix-title">Cover mix</h2>
          <p className="muted">How the month&apos;s cover splits by type. Click a month in the chart above, or pick one here.</p>
        </div>
        <label className="inline-select">
          <span className="sr-only">Month</span>
          <select value={selected} onChange={(e) => onSelect(Number(e.target.value))}>
            {client.summary.map((s, i) => (
              <option key={s.month} value={i}>{longMonth(s.month)}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mix">
        <div className="donut-wrap">
          <div ref={elRef} className="donut" role="img" aria-label={label} />
          <div className="donut-center" aria-hidden="true">
            <span>Total</span>
            <strong>{compact(total)}</strong>
            <span>{cur}</span>
          </div>
        </div>

        <div className="mix-side">
          <ul className="mix-list">
            {BAR_SERIES.map((s, i) => (
              <li key={s.key}>
                <span className="swatch" style={{ background: t.series[i] }} />
                <span className="name">{s.name}</span>
                <span className="num">{money(m[s.key], cur)}</span>
                <span className="pct">{Math.round((m[s.key] / total) * 100)}%</span>
              </li>
            ))}
          </ul>
          <dl className="mix-facts">
            <div><dt>Total covered</dt><dd>{money(total, cur)}</dd></div>
            <div><dt>Forecast</dt><dd>{money(m.forecastAmount, cur)}</dd></div>
            <div><dt>Target range</dt><dd>{compact(m.targetMinAmount)} – {compact(m.targetMaxAmount)}</dd></div>
            <div>
              <dt>Status</dt>
              <dd>
                {status === "in" ? "In range" : (
                  <span className={`flag ${status}`}>{status === "below" ? "Below min" : "Above max"}</span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
