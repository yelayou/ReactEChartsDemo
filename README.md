# FX Position Dashboard

An FX position dashboard built with **React**, **TypeScript** and **Apache ECharts**.
It charts each client's monthly cover (guaranteed and contingent amounts, plus leverage)
against their forecast exposure and target range, flags months that fall outside it,
breaks any month down in a donut, and shows the currency pair's daily rate with zoom.

**Live demo:** https://yelayou.github.io/fx-position-dashboard/

![Position summary dashboard in light mode](docs/screenshot.png)

| Cover mix (linked donut) | FX rate with zoom |
|---|---|
| ![Cover mix donut for June 2027](docs/cover-mix.png) | ![EUR/CAD daily rate with zoom slider](docs/fx-rate.png) |

> All clients and figures are made up for this demo.

## Features

- **Positions tab**
  - Stacked bar + line chart: four cover types, forecast line, and a shaded target band
  - Cover mix donut for one month, linked to the main chart: click any month to break it down
  - Summary cards (12-month forecast, % covered, months outside target)
- **FX rate tab**: daily rate line with a zoom slider (plus scroll and pinch), 1M / 3M / 6M / 1Y presets,
  high/low markers and an average line; loads on first open as its own chunk
- Client picker shared by both tabs; accessible tabs with arrow-key navigation
- Accessible data table with "Below min" / "Above max" flags; the chart has a text summary for screen readers
- Export to CSV (named like `ABCGoodsLtd_USD-CAD_2027-01_to_2027-12.csv`) and save as PNG
- Light and dark mode: follows the OS until you pick one, then remembers it
- Responsive down to phone width; the table scrolls sideways with the month column pinned
- Teal and slate palette ([Color Hunt](https://colorhunt.co/palette/393e4600adb5aad8d3eeeeee)): guaranteed cover in teal, contingent in slate, leverage in the lighter shade of each; neighbouring colours checked for colour-blind separation in both modes

## Tech

- React 19, TypeScript, Vite
- ECharts 6, imported module by module (bar, line, pie, grid, legend, tooltip; zoom and markers only with the FX tab) to keep the bundle small
- A small `useEChart` hook instead of a wrapper library: it mounts the chart, resizes it with a `ResizeObserver`, and disposes of it on unmount
- No backend: sample data is static JSON loaded with `fetch`, with loading and error states.
  `node scripts/generate-data.mjs` regenerates it (deterministic random walk for the rates)

## Run it

```bash
git clone https://github.com/yelayou/fx-position-dashboard.git
cd fx-position-dashboard
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build in dist/
```

Requires Node 20.19+ or 22.12+.

## Project layout

```
public/data/clients.json   sample positions (three fictional clients)
public/data/rates.json     sample daily FX rates
scripts/generate-data.mjs  regenerates both files
src/api.ts                 types, data loading, cover/target helpers
src/chartOption.ts         stacked bar + line option
src/coverMixOption.ts      donut option
src/fxRateOption.ts        rate line + zoom option
src/CoverMix.tsx           donut card, linked to the main chart
src/FxRate.tsx             FX tab: range presets, stats, chart
src/Tabs.tsx               accessible tab list
src/useEChart.ts           React hook that owns the ECharts instance
src/DataTable.tsx          accessible table view
src/csv.ts                 CSV export
src/theme.ts               light/dark chart colours
```
