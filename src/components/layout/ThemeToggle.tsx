import { useEffect, useRef, useState } from "react";
import { BsSunFill, BsMoonFill } from "react-icons/bs";
import { emit, on, prefersReducedMotion } from "@/lib/events";
import { applyTheme, getTheme, type Theme } from "@/lib/theme";
import "@/styles/toggles.css";

const ThemeToggle = () => {
  // null until mounted: the server can't know the theme, so render a same-size placeholder
  const [theme, setTheme] = useState<Theme | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    setTheme(getTheme()); // Layout.astro's head script already set the class

    // The overlay swaps the theme mid-wave; the icon follows when that happens.
    const offChanged = on("theme:changed", ({ to }) => setTheme(to));
    const offEnd = on("theme:transition-end", () => {
      busy.current = false;
    });

    return () => {
      offChanged();
      offEnd();
    };
  }, []);

  const toggle = () => {
    if (busy.current || !theme) return; // ignore clicks while a transition runs

    const to: Theme = theme === "dark" ? "light" : "dark";
    const overlayReady =
      document.documentElement.dataset.themeOverlay === "ready";
    const rect = buttonRef.current?.getBoundingClientRect();

    // Reduced motion, overlay not loaded yet, or no position: swap instantly, never fail silently.
    if (prefersReducedMotion() || !overlayReady || !rect) {
      applyTheme(to);
      return;
    }

    busy.current = true;
    window.setTimeout(() => {
      busy.current = false; // safety net so the button can never stay locked
    }, 8000); // longer than the 4.5s wave + fade, so it only fires if the end event never arrives

    emit("theme:toggle", {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      to,
    });
  };

  if (theme === null) {
    return <div className="theme-toggle-placeholder" />;
  }

  const isDark = theme === "dark";

  // Label names the action. No aria-pressed: a changing label plus a pressed state double-announces.
  return (
    <button
      ref={buttonRef}
      type="button"
      data-no-burst
      className="theme-toggle button-surface"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {isDark ? (
        <BsSunFill aria-hidden="true" focusable="false" />
      ) : (
        <BsMoonFill aria-hidden="true" focusable="false" />
      )}
    </button>
  );
};

export default ThemeToggle;
