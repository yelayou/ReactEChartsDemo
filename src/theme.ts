export type Mode = "light" | "dark";

// Palette: Color Hunt #393E46 / #00ADB5 / #AAD8D3 / #EEEEEE.
//
// Cover types are colour-paired by family: guaranteed + its leverage in teal,
// contingent + its leverage in slate, so the hue shows the grouping and the
// shade shows "leverage". Teal shades are deepened in light mode so they hold
// up on white. Neighbouring stack colours were checked for separation under
// normal and colour-blind vision; the slates are intentionally grey, so the
// legend, tooltip, 2px gaps and data table carry identity too.
//
// Forecast uses the strongest ink (near-black / near-white) so it reads as
// the reference the bars are measured against.
export const tokens = {
  light: {
    surface: "#ffffff",
    text: "#222831",
    textMuted: "#5c636e",
    grid: "#e6e8eb",
    axis: "#b9bec4",
    band: "rgba(57,62,70,0.07)",
    accent: "#00adb5",
    series: ["#00838a", "#5fc4c3", "#4b515b", "#9aa0a8"],
    forecast: "#222831",
  },
  dark: {
    surface: "#393e46",
    text: "#eeeeee",
    textMuted: "#aab1b9",
    grid: "#4a505a",
    axis: "#636a74",
    band: "rgba(238,238,238,0.07)",
    accent: "#00adb5",
    series: ["#00adb5", "#aad8d3", "#858c96", "#b4bac2"],
    forecast: "#eeeeee",
  },
} as const;

export type Tokens = (typeof tokens)[Mode];
