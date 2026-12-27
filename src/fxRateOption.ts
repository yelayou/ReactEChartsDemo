import {
  DataZoomInsideComponent, DataZoomSliderComponent, MarkLineComponent, MarkPointComponent,
} from "echarts/components";
import { echarts, type ChartOption } from "./echarts";

echarts.use([DataZoomInsideComponent, DataZoomSliderComponent, MarkLineComponent, MarkPointComponent]);
import type { Tokens } from "./theme";

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const axisFmt = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** Daily rate line with zoom (wheel/pinch + slider), high/low markers and an average line. */
export function fxRateOption(pair: string, data: [string, number][], t: Tokens, narrow: boolean): ChartOption {
  const color = t.series[0];
  const fmt = (v: number) => v.toFixed(4);
  return {
    backgroundColor: "transparent",
    textStyle: { fontFamily: "inherit", color: t.textMuted },
    animationDuration: 500,
    grid: { top: 28, left: 4, right: narrow ? 16 : 88, bottom: 52, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "line", lineStyle: { color: t.axis } },
      backgroundColor: t.surface,
      borderColor: t.grid,
      textStyle: { color: t.text, fontSize: 12 },
      extraCssText: "box-shadow:0 6px 24px rgba(0,0,0,.18);border-radius:8px;",
      formatter: (raw) => {
        const p = (Array.isArray(raw) ? raw[0] : raw) as unknown as { value: [string, number] };
        const [date, rate] = p.value;
        return `<div style="color:${t.textMuted};margin-bottom:2px">${dayFmt.format(new Date(`${date}T00:00:00Z`))}</div>` +
          `<div style="font-weight:600;font-variant-numeric:tabular-nums">${pair} ${fmt(rate)}</div>`;
      },
    },
    xAxis: {
      type: "time",
      // Month names when zoomed out, "Mar 4"-style days when zoomed in.
      axisLabel: {
        color: t.textMuted,
        hideOverlap: true,
        formatter: { year: "{yyyy}", month: "{MMM}", day: "{MMM} {d}" },
      },
      axisLine: { lineStyle: { color: t.axis } },
      axisTick: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: "value",
      scale: true, // don't force zero: FX moves are small
      axisLabel: { color: t.textMuted, formatter: (v: number) => v.toFixed(2) },
      splitLine: { lineStyle: { color: t.grid } },
    },
    dataZoom: [
      { type: "inside", start: 0, end: 100, minValueSpan: 14 * 864e5 },
      {
        type: "slider",
        start: 0,
        end: 100,
        height: 26,
        bottom: 4,
        borderColor: t.grid,
        backgroundColor: "transparent",
        fillerColor: t.band,
        dataBackground: { lineStyle: { color: t.axis }, areaStyle: { color: t.band } },
        selectedDataBackground: { lineStyle: { color }, areaStyle: { color, opacity: 0.12 } },
        handleStyle: { color: t.surface, borderColor: t.textMuted },
        moveHandleStyle: { color: t.axis },
        textStyle: { color: t.textMuted, fontSize: 11 },
        labelFormatter: (v: number) => axisFmt.format(new Date(v)),
      },
    ],
    series: [
      {
        type: "line",
        name: pair,
        data,
        showSymbol: false,
        symbolSize: 8,
        lineStyle: { color, width: 2, cap: "round", join: "round" },
        itemStyle: { color, borderColor: t.surface, borderWidth: 2 },
        areaStyle: { color, opacity: 0.1 },
        markPoint: {
          symbol: "circle",
          symbolSize: 9,
          itemStyle: { color, borderColor: t.surface, borderWidth: 2 },
          label: {
            color: t.text,
            fontSize: 11,
            fontWeight: 600,
            formatter: (p) => `${p.name} ${fmt(Number(p.value))}`,
          },
          data: [
            { type: "max", name: "High", label: { position: "top" } },
            { type: "min", name: "Low", label: { position: narrow ? "top" : "right" } },
          ],
        },
        markLine: {
          silent: true,
          precision: 4, // default rounds the average to 2 decimals
          symbol: "none",
          lineStyle: { color: t.textMuted, width: 1.5, type: [6, 4] },
          label: { color: t.textMuted, fontSize: 11, position: narrow ? "insideEndTop" : "end", formatter: (p) => `Avg ${fmt(Number(p.value))}` },
          data: [{ type: "average", name: "Average" }],
        },
      },
    ],
  };
}
