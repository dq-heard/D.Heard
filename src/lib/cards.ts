// The section "fog" reveal and the subtle tilt, without React.
//  - Static cards: GlassCard.astro renders data-tilt, and initCards() (called once from Layout.astro) wires them.
//  - Cards rendered by a React island: call attachTilt(el) from an effect (it returns a cleanup).
import { prefersReducedMotion } from "./events";

// ---- Reveal: .reveal-shell gets .revealed once it's on screen (CSS handles the fog) ----
function initReveal() {
  const shells = document.querySelectorAll<HTMLElement>(".reveal-shell");
  if (!shells.length) return;

  // Reduced motion, or no IntersectionObserver: show everything immediately.
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    shells.forEach((s) => s.classList.add("revealed"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        // 20% of the card, or 20% of the viewport for cards taller than the screen.
        const enough =
          entry.intersectionRatio >= 0.2 ||
          entry.intersectionRect.height >= window.innerHeight * 0.2;

        if (enough) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      }
    },
    // Many thresholds so tall cards still get callbacks as they scroll in.
    { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
  );

  shells.forEach((s) => io.observe(s));
}

// ---- Tilt: mouse-driven, fine pointers only ----
function calculateShine(x: number, y: number, width: number, height: number) {
  const angleX = (x / width) * 2 - 1;
  const angleY = (y / height) * 2 - 1;
  const angle = Math.atan2(angleY, angleX) * (180 / Math.PI) + 90;

  const distanceX = Math.abs(x - width / 2) / (width / 2);
  const distanceY = Math.abs(y - height / 2) / (height / 2);
  const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2);
  const intensity = 0.15 - distance * 0.08;

  return { angle, intensity: Math.max(0.03, intensity) };
}

/** Adds the tilt to one element. Returns a cleanup function. Does nothing where tilt doesn't apply. */
export function attachTilt(card: HTMLElement): () => void {
  const noop = () => {};

  if (prefersReducedMotion()) return noop;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
    return noop;

  // Firefox escape hatch from the original, kept as is.
  if (navigator.userAgent.toLowerCase().includes("firefox")) return noop;

  let resetTimer = 0;

  const onMove = (e: MouseEvent) => {
    window.clearTimeout(resetTimer);
    card.style.transition = ""; // the .tilted class supplies the short transition

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateY = ((x - centerX) / centerX) * 1.2;
    const rotateX = -((y - centerY) / centerY) * 1.2;

    card.classList.add("tilted");
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    card.style.zIndex = "10";

    const { angle, intensity } = calculateShine(x, y, rect.width, rect.height);
    card.style.setProperty("--shine-angle", `${angle}deg`);
    card.style.setProperty("--shine-opacity", `${intensity * 0.7}`);
  };

  const onLeave = () => {
    card.classList.remove("tilted");
    card.style.transition = "all 0.5s ease";
    card.style.transform = "";
    card.style.removeProperty("--shine-angle");
    card.style.removeProperty("--shine-opacity");
    card.style.zIndex = "";

    resetTimer = window.setTimeout(() => {
      card.style.transition = "";
    }, 500);
  };

  card.addEventListener("mousemove", onMove, { passive: true });
  card.addEventListener("mouseleave", onLeave);

  return () => {
    window.clearTimeout(resetTimer);
    card.removeEventListener("mousemove", onMove);
    card.removeEventListener("mouseleave", onLeave);
  };
}

function initTilt() {
  document
    .querySelectorAll<HTMLElement>("[data-tilt]")
    .forEach((card) => attachTilt(card));
}

export function initCards() {
  initReveal();
  initTilt();
}
