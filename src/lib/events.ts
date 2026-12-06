// Window-level event bus so separate Astro islands can talk to each other.

export type Point = { x: number; y: number };

export interface SiteEvents {
  "particles:burst": Point & {
    source?: "click" | "tap" | "avatar";
    quantity?: number;
  };
  "touch:hold": Point & { phase: "start" | "move" | "end" };
  "avatar:impact": Point;
  "theme:toggle": Point & { to: "light" | "dark" }; // request: toggle -> overlay
  "theme:changed": { to: "light" | "dark" }; // the swap actually happened
  "theme:transition-end": Record<string, never>; // overlay finished (or skipped)
}

export function emit<K extends keyof SiteEvents>(
  type: K,
  detail: SiteEvents[K]
) {
  window.dispatchEvent(new CustomEvent(type, { detail }));
}

// Returns an unsubscribe function, so it drops straight into useEffect cleanup:
//   useEffect(() => on("particles:burst", (d) => spawn(d)), []);
export function on<K extends keyof SiteEvents>(
  type: K,
  handler: (detail: SiteEvents[K]) => void
) {
  const listener = (e: Event) =>
    handler((e as CustomEvent<SiteEvents[K]>).detail);
  window.addEventListener(type, listener);
  return () => window.removeEventListener(type, listener);
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
  window.matchMedia("(pointer: fine)").matches;

// Read a CSS token at trigger time so canvases follow the active theme/palette.
export function cssColor(token: string, fallback: string) {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim();
  return v || fallback;
}
