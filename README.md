# Position Summary Dashboard

An FX position dashboard built with **React**, **TypeScript** and **Apache ECharts**.
It charts each client's monthly cover (guaranteed and contingent amounts, plus leverage)
against their forecast exposure and target range, and flags months that fall outside it.

**Live demo:** https://yelayou.github.io/ReactEChartsDemo/

![Position summary dashboard in light mode](docs/screenshot.png)

> All clients and figures are made up for this demo.

## Features

- Stacked bar + line chart: four cover types, forecast line, and a shaded target band
- Client picker and summary cards (12-month forecast, % covered, months outside target)
- Accessible data table with "Below min" / "Above max" flags; the chart has a text summary for screen readers
- Export to CSV (named like `ABCGoodsLtd_USD-CAD_2027-01_to_2027-12.csv`) and save as PNG
- Light and dark mode: follows the OS until you pick one, then remembers it
- Responsive down to phone width; the table scrolls sideways with the month column pinned
- Colour palette checked for colour-blind separation in both modes

## Tech

- React 19, TypeScript, Vite
- ECharts 6, imported module by module (bar, line, grid, legend, tooltip) to keep the bundle small
- A small `useEChart` hook instead of a wrapper library: it mounts the chart, resizes it with a `ResizeObserver`, and disposes of it on unmount
- No backend: sample data is a static JSON file loaded with `fetch`, with loading and error states

## Run it

```bash
git clone https://github.com/yelayou/ReactEChartsDemo.git
cd ReactEChartsDemo
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build in dist/
```

Requires Node 20.19+ or 22.12+.

## Project layout

```
public/data/clients.json   sample data (three fictional clients)
src/api.ts                 types, data loading, cover/target helpers
src/chartOption.ts         builds the ECharts option from data + theme
src/useEChart.ts           React hook that owns the ECharts instance
src/DataTable.tsx          accessible table view
src/csv.ts                 CSV export
src/theme.ts               light/dark chart colours
```
