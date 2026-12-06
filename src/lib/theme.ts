// Single place that actually changes the theme. Dark is the default (:root),
// light is the .light-mode class on <html>.
import { emit } from "./events";

export type Theme = "light" | "dark";

export const getTheme = (): Theme =>
  document.documentElement.classList.contains("light-mode") ? "light" : "dark";

export function applyTheme(to: Theme) {
  document.documentElement.classList.toggle("light-mode", to === "light");
  try {
    localStorage.setItem("theme", to);
  } catch {
    // storage blocked (private mode, etc.): the class swap still works for this visit
  }
  emit("theme:changed", { to });
}
