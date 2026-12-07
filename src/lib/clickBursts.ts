// Mouse: a burst on every click. Touch: no tap burst, but holding a finger still for a moment
// sets one off (the easter egg). Import once from a <script> in Layout.astro.
import { emit, hasFinePointer, prefersReducedMotion } from "./events";

const HOLD_MS = 500; // how long to hold
const MOVE_TOLERANCE = 10; // px of wiggle allowed before it counts as a scroll or drag
const HOLD_QUANTITY = 60;

// Things a long press should keep doing their own job on
const INTERACTIVE =
  "[data-no-burst], a, button, input, textarea, select, label, summary, iframe";

function initClicks() {
  window.addEventListener("click", (e) => {
    // detail === 0 means the click came from the keyboard (Enter/Space), where clientX/Y are 0,0.
    // A burst in the top-left corner would look like a bug, so skip those.
    if (e.detail === 0) return;

    // Anything marked data-no-burst (theme toggle, scroll-to-top, ...) opts out of the click burst.
    if (e.target instanceof Element && e.target.closest("[data-no-burst]"))
      return;

    emit("particles:burst", { x: e.clientX, y: e.clientY, source: "click" });
  });
}

function initTouchHold() {
  if (prefersReducedMotion()) return;

  let timer: number | undefined;
  let startX = 0;
  let startY = 0;

  const cancel = () => {
    window.clearTimeout(timer);
    timer = undefined;
  };

  window.addEventListener(
    "touchstart",
    (e) => {
      cancel();
      if (e.touches.length !== 1) return; // pinch or two-finger gesture
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;

      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;

      timer = window.setTimeout(() => {
        emit("particles:burst", {
          x: startX,
          y: startY,
          source: "hold",
          quantity: HOLD_QUANTITY,
        });
        navigator.vibrate?.(15); // a tiny buzz where supported (Android); ignored elsewhere
        timer = undefined;
      }, HOLD_MS);
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (timer === undefined) return;
      const touch = e.touches[0];
      if (
        Math.hypot(touch.clientX - startX, touch.clientY - startY) >
        MOVE_TOLERANCE
      )
        cancel();
    },
    { passive: true }
  );

  window.addEventListener("touchend", cancel, { passive: true });
  window.addEventListener("touchcancel", cancel, { passive: true });
}

export function initClickBursts() {
  if (hasFinePointer()) initClicks();
  else initTouchHold();
}
