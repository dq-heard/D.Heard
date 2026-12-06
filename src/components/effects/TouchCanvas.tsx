// src/components/TouchCanvas.tsx   (use with client:only="react")
import { useLayoutEffect } from "react";
import { useCanvas, usePrefersReducedMotion } from "@/hooks";
import {
  ParticleSystem,
  createSprayParticles,
  getParticleColors,
  TOUCH_PARTICLE_CONFIG,
} from "@/utils/particles";
import { hasFinePointer } from "@/lib/events";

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

    let lastTouchBurst = 0;
    const touchCooldown = 50;

    let touchX = 0;
    let touchY = 0;

    let isTouchSpraying = false;
    let touchStartTime = 0;

    const handleTouchStart = (e: TouchEvent) => {
      // Controls like the theme toggle opt out, same as click bursts.
      if (e.target instanceof Element && e.target.closest("[data-no-burst]"))
        return;

      const touch = e.touches[0];
      touchX = touch.clientX;
      touchY = touch.clientY;
      touchStartTime = performance.now();
      isTouchSpraying = true;

      randomizeParticles(touchX, touchY, 25, 40);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchX = touch.clientX;
      touchY = touch.clientY;
    };

    const handleTouchEnd = () => {
      isTouchSpraying = false;
      touchStartTime = 0;
    };

    let animationId = 0;

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (isTouchSpraying) {
        const now = performance.now();

        if (now - lastTouchBurst >= touchCooldown) {
          // Holding longer grows the spray.
          const held = now - touchStartTime;
          const multiplier = Math.min(0.4 + held / 1200, 1.8);
          const spread = Math.min(40 + held / 25, 130);

          randomizeParticles(
            touchX,
            touchY,
            Math.floor(amount * multiplier),
            spread
          );
          lastTouchBurst = now;
        }
      }

      system.render(ctx);
      animationId = requestAnimationFrame(animate);
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);

    animate();

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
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
