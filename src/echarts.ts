// Import only the ECharts pieces this app uses, to keep the bundle small.
import * as echarts from "echarts/core";
import {
  BarChart, LineChart, PieChart,
  type BarSeriesOption, type LineSeriesOption, type PieSeriesOption,
} from "echarts/charts";
import {
  GridComponent, LegendComponent, TooltipComponent,
  type DataZoomComponentOption, type GridComponentOption, type LegendComponentOption,
  type MarkLineComponentOption, type MarkPointComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

// Zoom and marker modules are registered in fxRateOption.ts, which loads with the FX tab.
echarts.use([
  BarChart, LineChart, PieChart,
  GridComponent, LegendComponent, TooltipComponent,
  CanvasRenderer,
]);

export type ChartOption = echarts.ComposeOption<
  | BarSeriesOption | LineSeriesOption | PieSeriesOption
  | GridComponentOption | LegendComponentOption | TooltipComponentOption | DataZoomComponentOption
  | MarkLineComponentOption | MarkPointComponentOption
>;
export type Chart = ReturnType<typeof echarts.init>;
export type { BarSeriesOption, LineSeriesOption, PieSeriesOption };
export { echarts };
