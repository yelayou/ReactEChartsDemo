import { useEffect, useRef, useState } from "react";
import { echarts, type Chart, type ChartOption } from "./echarts";

/**
 * Mounts an ECharts instance on a div, keeps it sized, and applies options.
 * `setup` runs once after init (attach event handlers there); return a cleanup if needed.
 */
export function useEChart(option: ChartOption | null, setup?: (chart: Chart) => void | (() => void)) {
  const elRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const setupRef = useRef(setup);
  setupRef.current = setup;
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: "canvas" });
    chartRef.current = chart;
    const cleanup = setupRef.current?.(chart);
    const ro = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      chart.resize();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cleanup?.();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (option) chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return { elRef, chartRef, width };
}
