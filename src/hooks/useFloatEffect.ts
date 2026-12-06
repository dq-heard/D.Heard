import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type FloatEffectOptions = {
  amplitude?: number; // px
  speed?: number; // same feel as before: 0.01 = the old per-frame step at 60fps
  delay?: number; // ms
};

export function useFloatEffect<T extends HTMLElement = HTMLDivElement>({
  amplitude = 10,
  speed = 0.01,
  delay = 0,
}: FloatEffectOptions = {}) {
  const ref = useRef<T | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion) return;

    let frameId = 0;
    let startTime = 0;

    // Time-based, so the float is the same speed on 60Hz and 144Hz screens.
    const radiansPerMs = (speed * 60) / 1000;

    const animate = (now: number) => {
      if (!startTime) startTime = now;
      const y = Math.sin((now - startTime) * radiansPerMs) * amplitude;
      element.style.transform = `translateY(${y}px)`;
      frameId = requestAnimationFrame(animate);
    };

    const timeoutId = window.setTimeout(() => {
      frameId = requestAnimationFrame(animate);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
      element.style.transform = ""; // don't leave the element stuck mid-offset
    };
  }, [amplitude, speed, delay, prefersReducedMotion]);

  return ref;
}
