import { useEffect, useRef, useState } from "react";
import { echarts, type ChartOption } from "./echarts";

type Chart = ReturnType<typeof echarts.init>;

/** Mounts an ECharts instance on a div, keeps it sized, and applies options. */
export function useEChart(option: ChartOption | null) {
  const elRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: "canvas" });
    chartRef.current = chart;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      chart.resize();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (option) chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return { elRef, chartRef, width };
}
