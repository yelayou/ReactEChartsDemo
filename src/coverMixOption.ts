import { covered, type MonthlySummary } from "./api";
import { BAR_SERIES } from "./chartOption";
import type { ChartOption } from "./echarts";
import { money } from "./format";
import type { Tokens } from "./theme";

/** Donut of one month's cover, split by type. Same colours as the stacked bars. */
export function coverMixOption(m: MonthlySummary, currency: string, t: Tokens, narrow: boolean): ChartOption {
  const total = covered(m);
  // Same rounding as the list beside the donut, so the numbers always match.
  const pct = (v: number) => `${Math.round((v / total) * 100)}%`;
  return {
    backgroundColor: "transparent",
    textStyle: { fontFamily: "inherit" },
    animationDuration: 400,
    tooltip: {
      trigger: "item",
      backgroundColor: t.surface,
      borderColor: t.grid,
      textStyle: { color: t.text, fontSize: 12 },
      extraCssText: "box-shadow:0 6px 24px rgba(0,0,0,.18);border-radius:8px;",
      formatter: (p) => {
        const { name, value } = p as unknown as { name: string; value: number };
        return `<div style="font-weight:600;margin-bottom:4px">${name}</div>${money(value, currency)} · ${pct(value)}`;
      },
    },
    series: [
      {
        type: "pie",
        radius: narrow ? ["46%", "68%"] : ["50%", "70%"],
        center: ["50%", "50%"],
        padAngle: 1.5,
        minAngle: 3,
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 4, borderColor: t.surface, borderWidth: 1 },
        label: {
            formatter: (p) => pct(Number(p.value)),
          overflow: "none",
          color: t.text,
          fontSize: 12,
          fontWeight: 600,
        },
        labelLine: { length: 8, length2: 8, lineStyle: { color: t.axis } },
        emphasis: { scaleSize: 4, label: { fontSize: 13 } },
        data: BAR_SERIES.map((s, i) => ({ name: s.name, value: m[s.key], itemStyle: { color: t.series[i] } })),
      },
    ],
  };
}
