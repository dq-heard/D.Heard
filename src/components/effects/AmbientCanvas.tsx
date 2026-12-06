// src/components/AmbientCanvas.tsx   (use with client:only="react")
import { useLayoutEffect } from "react";
import { useCanvas, usePrefersReducedMotion } from "@/hooks";
import {
  ParticleSystem,
  createSprayParticles,
  getParticleColors,
  AMBIENT_PARTICLE_CONFIG,
} from "@/utils/particles";
import { hasFinePointer } from "@/lib/events";

const AmbientCanvas = () => {
  const { canvasRef, ctxRef } = useCanvas("viewport");
  const { amount, defaultSpread, maxSpread, accentChance } =
    AMBIENT_PARTICLE_CONFIG;

  const prefersReducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    // Decorative cursor trail: skip for reduced motion and for touch-first devices.
    if (prefersReducedMotion || !hasFinePointer()) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    // Brand colors come from the tokens, not the old hardcoded config values.
    // --primary / --secondary are the same in both themes, but we re-read on theme change anyway.
    // Same roles as before: blue is the main particle, orange is the occasional accent.
    const { primaryColor, accentColor } = getParticleColors();

    const system = new ParticleSystem();

    const randomizeParticles = (
      x: number,
      y: number,
      quantity = amount,
      spread = defaultSpread
    ) => {
      system.emitMany(
        createSprayParticles({
          x,
          y,
          quantity,
          spread,
          defaultSpread,
          primaryColor,
          accentColor,
          accentChance,
        })
      );
    };

    let lastBurst = 0;
    const mouseCooldown = 10;

    const throttledRandomize = (
      x: number,
      y: number,
      quantity = amount,
      spread = defaultSpread
    ) => {
      const now = performance.now();
      if (now - lastBurst >= mouseCooldown) {
        randomizeParticles(x, y, quantity, spread);
        lastBurst = now;
      }
    };

    let lastX = 0;
    let lastY = 0;
    let hasInitialized = false;

    const handleMouseMove = (e: MouseEvent) => {
      // First movement only establishes a starting point.
      if (!hasInitialized) {
        lastX = e.clientX;
        lastY = e.clientY;
        hasInitialized = true;
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const speed = Math.hypot(dx, dy);

      lastX = e.clientX;
      lastY = e.clientY;

      const angle = Math.atan2(dy, dx);
      const offsetFactor = Math.min(speed / 4, 20);

      const boostedAmount = Math.max(amount, Math.floor(speed / 2) + amount);
      const spread = Math.min(defaultSpread + speed / 2, maxSpread);

      throttledRandomize(
        e.clientX + Math.cos(angle) * offsetFactor,
        e.clientY + Math.sin(angle) * offsetFactor,
        boostedAmount,
        spread
      );
    };

    let animationId = 0;

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Set every frame: useCanvas resets the context on window resize.
      system.render(ctx);

      animationId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationId);
      system.clear();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="ambient-canvas" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export default AmbientCanvas;
