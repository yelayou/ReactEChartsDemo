export type Mode = "light" | "dark";

// Categorical slots 1–5 in fixed order, stepped separately for each surface.
// Checked for colour-blind separation and contrast against these surfaces.
export const tokens = {
  light: {
    surface: "#ffffff",
    text: "#191919",
    textMuted: "#666666",
    grid: "#e7e7e7",
    axis: "#c2c2c2",
    band: "rgba(102,102,102,0.08)",
    series: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"],
  },
  dark: {
    surface: "#191919",
    text: "#efefef",
    textMuted: "#9c9c9c",
    grid: "#303030",
    axis: "#474747",
    band: "rgba(156,156,156,0.10)",
    series: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"],
  },
} as const;

export type Tokens = (typeof tokens)[Mode];
