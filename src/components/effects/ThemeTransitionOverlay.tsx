// src/components/ThemeTransitionOverlay.tsx   (use with client:only="react")
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCanvas } from "@/hooks";
import { emit, on, prefersReducedMotion } from "../../lib/events";
import { applyTheme, type Theme } from "../../lib/theme";
import {
  getTransitionColors,
  renderTransition,
  THEME_TRANSITION_CONFIG,
} from "@/utils/transitions";

/**
 * Full-screen canvas for the theme change. Listens for "theme:toggle", runs the wave from the
 * toggle's position, swaps the theme once the wave is underway, then fades out and emits
 * "theme:transition-end" so the toggle unlocks.
 */
const ThemeTransitionOverlay = () => {
  const { canvasRef, ctxRef, ready } = useCanvas("viewport");

  const [active, setActive] = useState(false);
  const activeRef = useRef(false);
  const readyRef = useRef(false);
  const origin = useRef({ x: 0, y: 0 });
  const colors = useRef({
    frontColor: "",
    highlightColor: "",
    accentColor: "",
  });
  const pendingTo = useRef<Theme | null>(null);

  useLayoutEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  // Tell the toggle a transition will actually run (otherwise it swaps instantly).
  useLayoutEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.themeOverlay = "ready";
    return () => {
      delete document.documentElement.dataset.themeOverlay;
    };
  }, [ready]);

  useLayoutEffect(
    () =>
      on("theme:toggle", ({ x, y, to }) => {
        if (activeRef.current) return; // one transition at a time

        if (prefersReducedMotion() || !readyRef.current) {
          applyTheme(to);
          emit("theme:transition-end", {});
          return;
        }

        origin.current = { x, y };
        colors.current = getTransitionColors();
        pendingTo.current = to;
        activeRef.current = true;
        setActive(true);
      }),
    []
  );

  useEffect(() => {
    if (!active || !ready) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    let animationId = 0;
    let progress = 0;
    let opacity = 1;
    const startTime = performance.now();

    const { duration, debug } = THEME_TRANSITION_CONFIG;
    const transitionDuration = debug.enabled ? debug.duration : duration;

    // Lifecycle: impact -> shockwave propagates -> theme swaps early, wave reveals it
    // -> warm wake settles -> fade out
    const animate = () => {
      const time = performance.now();
      const width = window.innerWidth;
      const height = window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      progress = Math.min((time - startTime) / transitionDuration, 1);

      renderTransition({
        ctx,
        x: origin.current.x,
        y: origin.current.y,
        progress,
        width,
        height,
        opacity,
        time,
        colors: colors.current,
      });

      // Swap once, just after the impact. The wave visually reveals the new theme.
      if (progress > 0.02 && pendingTo.current) {
        const to = pendingTo.current;
        pendingTo.current = null;
        if (!debug.disableThemeSwap) applyTheme(to);
      }

      if (progress < 1) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      if (debug.enabled && debug.freezeAtEnd) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      opacity -= 0.08;

      if (opacity > 0) {
        animationId = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, width, height);
        activeRef.current = false;
        setActive(false);
        emit("theme:transition-end", {});
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      // If we're torn down before the swap happened, never lose the user's choice.
      if (pendingTo.current) {
        applyTheme(pendingTo.current);
        pendingTo.current = null;
      }
    };
  }, [active, ready]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        width: "100%",
        height: "100%",
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        pointerEvents: "none",
        background: "transparent",
        display: active ? "block" : "none",
      }}
    />
  );
};

export default ThemeTransitionOverlay;
