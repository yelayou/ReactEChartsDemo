import { covered, type ClientSummary } from "./api";
import type { BarSeriesOption, ChartOption, LineSeriesOption } from "./echarts";
import { compact, longMonth, money, shortMonth } from "./format";
import type { Tokens } from "./theme";

export const BAR_SERIES = [
  { key: "guaranteedAmount", name: "Guaranteed (remaining)" },
  { key: "guaranteedLeverage", name: "Leverage" },
  { key: "contingentAmount", name: "Contingent" },
  { key: "contingentLeverage", name: "Contingent leverage" },
] as const;

const TARGET = "Target range";
const FORECAST = "Forecast";

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function buildOption(client: ClientSummary, t: Tokens, narrow: boolean, selected: number): ChartOption {
  const { summary, fxCurrency } = client;
  const months = summary.map((m) => m.month);

  const bars: BarSeriesOption[] = BAR_SERIES.map((s, i) => ({
    id: s.key,
    name: s.name,
    type: "bar",
    stack: "cover",
    barMaxWidth: narrow ? 14 : 24,
    data: summary.map((m) => m[s.key]),
    // A 1px surface-coloured border on every segment leaves a 2px gap between them.
    itemStyle: {
      color: t.series[i],
      borderColor: t.surface,
      borderWidth: 1,
      borderRadius: i === BAR_SERIES.length - 1 ? [4, 4, 0, 0] : 0,
    },
  }));

  const refLine = (id: string, data: number[]): LineSeriesOption => ({
    id,
    name: TARGET,
    type: "line",
    data,
    symbol: "none",
    lineStyle: { color: t.textMuted, width: 1.5, type: [6, 4] },
    itemStyle: { color: t.textMuted },
    z: 3,
  });

  const target: LineSeriesOption[] = [
    refLine("targetMin", summary.map((m) => m.targetMinAmount)),
    // Shaded band between min and max: an invisible base stacked under the gap.
    {
      id: "bandBase", name: TARGET, type: "line", stack: "band", symbol: "none", silent: true,
      data: summary.map((m) => m.targetMinAmount), lineStyle: { opacity: 0 }, z: 1,
    },
    {
      id: "band", name: TARGET, type: "line", stack: "band", symbol: "none", silent: true,
      data: summary.map((m) => m.targetMaxAmount - m.targetMinAmount),
      lineStyle: { opacity: 0 }, areaStyle: { color: t.band, opacity: 1 }, z: 1,
    },
    refLine("targetMax", summary.map((m) => m.targetMaxAmount)),
  ];

  const forecast: LineSeriesOption = {
    id: "forecast",
    name: FORECAST,
    type: "line",
    data: summary.map((m) => m.forecastAmount),
    lineStyle: { color: t.series[4], width: 2, cap: "round", join: "round" },
    itemStyle: { color: t.series[4], borderColor: t.surface, borderWidth: 2 },
    symbol: "circle",
    symbolSize: 9,
    z: 4,
  };

  return {
    backgroundColor: "transparent",
    textStyle: { fontFamily: "inherit", color: t.textMuted },
    animationDuration: 500,
    legend: {
      data: [...BAR_SERIES.map((s) => s.name), FORECAST, TARGET],
      top: 0,
      left: 0,
      itemGap: narrow ? 10 : 18,
      itemWidth: 14,
      itemHeight: 10,
      textStyle: { color: t.textMuted, fontSize: 12 },
      inactiveColor: t.axis,
    },
    grid: { top: narrow ? 72 : 44, left: 4, right: 8, bottom: 4, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: t.band } },
      backgroundColor: t.surface,
      borderColor: t.grid,
      textStyle: { color: t.text, fontSize: 12 },
      extraCssText: "box-shadow:0 6px 24px rgba(0,0,0,.18);border-radius:8px;",
      confine: true,
      formatter: (raw) => {
        const params = (Array.isArray(raw) ? raw : [raw]) as { dataIndex: number }[];
        const m = summary[params[0].dataIndex];
        const row = (marker: string, label: string, value: string, strong = false) =>
          `<div style="display:flex;gap:16px;justify-content:space-between;align-items:center;${strong ? "font-weight:600;" : ""}">` +
          `<span style="display:flex;align-items:center;gap:6px;color:${t.textMuted}">${marker}${esc(label)}</span>` +
          `<span style="font-variant-numeric:tabular-nums">${value}</span></div>`;
        const swatch = (c: string) => `<span style="width:10px;height:10px;border-radius:2px;background:${c}"></span>`;
        const dash = `<span style="width:10px;border-top:1.5px dashed ${t.textMuted}"></span>`;
        return [
          `<div style="font-weight:600;margin-bottom:6px">${longMonth(m.month)}</div>`,
          ...BAR_SERIES.map((s, i) => row(swatch(t.series[i]), s.name, money(m[s.key], fxCurrency))),
          row(swatch("transparent"), "Total covered", money(covered(m), fxCurrency), true),
          `<div style="height:1px;background:${t.grid};margin:6px 0"></div>`,
          row(`<span style="width:8px;height:8px;border-radius:50%;background:${t.series[4]}"></span>`, FORECAST, money(m.forecastAmount, fxCurrency)),
          row(dash, TARGET, `${compact(m.targetMinAmount)} – ${compact(m.targetMaxAmount)}`),
        ].join("");
      },
    },
    xAxis: {
      type: "category",
      data: months,
      axisLabel: {
        formatter: (v: string) => (v === months[selected] ? `{sel|${shortMonth(v)}}` : shortMonth(v)),
        color: t.textMuted,
        hideOverlap: true,
        rich: { sel: { color: t.text, fontWeight: 600 } },
      },
      axisLine: { lineStyle: { color: t.axis } },
      axisTick: { show: false },
      // Shade the month picked for the cover-mix donut: one colour per category band.
      splitArea: {
        show: true,
        interval: 0,
        areaStyle: { color: months.map((_, i) => (i === selected ? t.band : "rgba(0,0,0,0)")) },
      },
    },
    yAxis: {
      type: "value",
      axisLabel: { formatter: (v: number) => compact(v), color: t.textMuted },
      splitLine: { lineStyle: { color: t.grid, width: 1 } },
    },
    series: [...bars, ...target, forecast],
  };
}
