import { useEffect, useState } from "react";
import type { Mode } from "./theme";

const media = () => window.matchMedia("(prefers-color-scheme: dark)");
const saved = (): Mode | null => {
  try {
    const t = localStorage.getItem("theme");
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
};

/** Follows the OS setting until the user picks a mode, then remembers it. */
export function useTheme() {
  const [choice, setChoice] = useState<Mode | null>(saved);
  const [system, setSystem] = useState<Mode>(() => (media().matches ? "dark" : "light"));

  useEffect(() => {
    const mq = media();
    const onChange = () => setSystem(mq.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const mode = choice ?? system;

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  const toggle = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setChoice(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* private mode: just don't persist */
    }
  };

  return { mode, toggle };
}
