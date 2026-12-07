// src/components/TouchCanvas.tsx   (use with client:only="react")
import { useLayoutEffect } from "react";
import { useCanvas, usePrefersReducedMotion } from "@/hooks";
import {
  ParticleSystem,
  createSprayParticles,
  getParticleColors,
  TOUCH_PARTICLE_CONFIG,
} from "@/utils/particles";
import { hasFinePointer, on } from "@/lib/events";

const TouchCanvas = () => {
  const { canvasRef, ctxRef } = useCanvas("viewport");
  const { amount, defaultSpread, accentChance } = TOUCH_PARTICLE_CONFIG;

  const prefersReducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    // Mirror of AmbientCanvas: this one runs on touch-first devices, that one on fine pointers.
    if (prefersReducedMotion || hasFinePointer()) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const system = new ParticleSystem();

    const randomizeParticles = (
      x: number,
      y: number,
      quantity = amount,
      spread = defaultSpread
    ) => {
      const { primaryColor, accentColor } = getParticleColors();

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

    const offBurst = on("particles:burst", (d) => {
      randomizeParticles(d.x, d.y, d.quantity ?? amount, 40);
    });

    let animationId = 0;

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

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
    <div className="touch-canvas" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export default TouchCanvas;
