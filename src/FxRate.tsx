import { useEffect, useMemo, useState } from "react";
import { fxRateOption } from "./fxRateOption";
import { tokens, type Mode } from "./theme";
import { useEChart } from "./useEChart";

const RANGES = [
  { key: "1M", days: 30 },
  { key: "3M", days: 91 },
  { key: "6M", days: 182 },
  { key: "1Y", days: 0 },
] as const;
type RangeKey = (typeof RANGES)[number]["key"];

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const day = (iso: string) => dayFmt.format(new Date(`${iso}T00:00:00Z`));

export default function FxRate({ pair, data, mode }: { pair: string; data: [string, number][]; mode: Mode }) {
  const t = tokens[mode];
  const [narrow, setNarrow] = useState(false);
  // null = a custom zoom from the slider, wheel or pinch.
  const [range, setRange] = useState<RangeKey | null>("1Y");
  const option = useMemo(() => fxRateOption(pair, data, t, narrow), [pair, data, t, narrow]);

  // Keep the range buttons in sync when the user drags the slider or zooms.
  const { elRef, chartRef, width } = useEChart(option, (chart) => {
    chart.on("datazoom", () => setRange(null));
  });
  useEffect(() => {
    if (width) setNarrow(width < 560);
  }, [width]);

  const applyRange = (key: RangeKey) => {
    const chart = chartRef.current;
    if (!chart) return;
    const r = RANGES.find((x) => x.key === key)!;
    const end = new Date(`${data.at(-1)![0]}T00:00:00Z`).getTime();
    // Anchor the window's right edge with end: 100 (an exact endValue can drop the last day).
    if (r.days) chart.dispatchAction({ type: "dataZoom", startValue: end - r.days * 864e5, end: 100 });
    else chart.dispatchAction({ type: "dataZoom", start: 0, end: 100 });
    setRange(key); // after dispatch, which fires "datazoom" and clears it
  };

  // A new option (theme or pair change) resets the zoom: re-apply the preset, or fall back to 1Y.
  useEffect(() => {
    if (range === null) setRange("1Y");
    else if (range !== "1Y") applyRange(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option]);

  const first = data[0];
  const last = data.at(-1)!;
  const change = ((last[1] - first[1]) / first[1]) * 100;
  const hi = data.reduce((a, b) => (b[1] > a[1] ? b : a));
  const lo = data.reduce((a, b) => (b[1] < a[1] ? b : a));
  const [base, quote] = pair.split("/");

  return (
    <section className="card panel" aria-labelledby="fx-title">
      <div className="panel-head">
        <div>
          <h2 id="fx-title">{pair} daily rate</h2>
          <p className="muted">
            {quote} per 1 {base}, {day(first[0])} – {day(last[0])} 2026. Drag the slider, scroll or pinch to zoom.
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button key={r.key} aria-pressed={range === r.key} onClick={() => applyRange(r.key)}>
              {r.key}
            </button>
          ))}
        </div>
      </div>

      <dl className="fx-stats">
        <div><dt>Latest</dt><dd>{last[1].toFixed(4)}</dd><p>{day(last[0])}</p></div>
        <div>
          <dt>1-year change</dt>
          <dd>{change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%</dd>
          <p>from {first[1].toFixed(4)}</p>
        </div>
        <div><dt>High</dt><dd>{hi[1].toFixed(4)}</dd><p>{day(hi[0])}</p></div>
        <div><dt>Low</dt><dd>{lo[1].toFixed(4)}</dd><p>{day(lo[0])}</p></div>
      </dl>

      <div
        ref={elRef}
        className="chart fx-chart"
        role="img"
        aria-label={`Line chart of the ${pair} daily rate over 2026, from ${first[1].toFixed(4)} to ${last[1].toFixed(4)}, high ${hi[1].toFixed(4)} on ${day(hi[0])}, low ${lo[1].toFixed(4)} on ${day(lo[0])}.`}
      />
    </section>
  );
}
