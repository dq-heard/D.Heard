// src/components/InteractionCanvas.tsx   (use with client:only="react")
import { useLayoutEffect } from "react";
import { useCanvas, usePrefersReducedMotion } from "@/hooks";
import {
  Particle,
  ParticleSystem,
  getParticleColors,
  INTERACTION_PARTICLE_CONFIG,
} from "@/utils/particles";
import { on } from "@/lib/events";

const InteractionCanvas = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  // The canvas is a fixed full-viewport layer, so viewport sizing is enough.
  const { canvasRef, ctxRef } = useCanvas("viewport");
  const { defaultQuantity, accentChance } = INTERACTION_PARTICLE_CONFIG;

  useLayoutEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const system = new ParticleSystem();
    let animationId = 0;

    const offBurst = on(
      "particles:burst",
      ({ x, y, quantity = defaultQuantity }) => {
        // Same split as the original: mostly orange, an occasional blue.
        const { primaryColor: blue, accentColor: orange } = getParticleColors();

        for (let i = 0; i < quantity; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed =
            Math.random() < 0.35
              ? 0.2 + Math.random() * 0.5
              : 0.6 + Math.random() * 1;
          const fadeSpeed = 0.008 + Math.random() * 0.004;
          const radius =
            Math.random() < 0.08
              ? 6 + Math.random() * 3
              : 2 + Math.random() * 3;
          const color = Math.random() < accentChance ? blue : orange;

          system.emit(
            new Particle(
              x,
              y,
              radius,
              Math.random(),
              fadeSpeed,
              color,
              Math.cos(angle) * speed,
              Math.sin(angle) * speed,
              0.96
            )
          );
        }
      }
    );

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      // Set every frame: useCanvas resets the context on window resize.
      system.render(ctx);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      offBurst();
      cancelAnimationFrame(animationId);
      system.clear();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="impact-wrapper" aria-hidden="true">
      <canvas ref={canvasRef} className="impact-canvas" />
    </div>
  );
};

export default InteractionCanvas;
