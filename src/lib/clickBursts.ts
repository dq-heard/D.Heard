// Replaces the old global click handler + ParticleProvider. Import once from a <script> in Layout.astro.
import { emit } from "./events";

export function initClickBursts() {
  window.addEventListener("click", (e) => {
    // detail === 0 means the click came from the keyboard (Enter/Space), where clientX/Y are 0,0.
    // A burst in the top-left corner would look like a bug, so skip those.
    if (e.detail === 0) return;

    // Anything marked data-no-burst (theme toggle, scroll-to-top, ...) opts out of the click burst.
    if (e.target instanceof Element && e.target.closest("[data-no-burst]"))
      return;

    emit("particles:burst", {
      x: e.clientX,
      y: e.clientY,
      source:
        e instanceof PointerEvent && e.pointerType === "touch"
          ? "tap"
          : "click",
    });
  });
}
