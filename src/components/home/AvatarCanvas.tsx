import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { useCanvas, usePrefersReducedMotion } from "@/hooks";
import {
  Particle,
  ParticleSystem,
  getParticleColors,
  AVATAR_PARTICLE_CONFIG,
} from "@/utils/particles";
import { on } from "@/lib/events";

export type AvatarCanvasHandle = {
  play: () => void;
};

/**
 * Two ways to fire the burst:
 *  - ref.play()            when the avatar and this canvas live in the same React island
 *  - emit("avatar:impact") from anywhere else (an Astro <script>, another island)
 */
const AvatarCanvas = forwardRef<AvatarCanvasHandle>((_props, ref) => {
  const { canvasRef, ctxRef } = useCanvas("element");
  const burstRef = useRef<(() => void) | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useImperativeHandle(ref, () => ({
    play() {
      burstRef.current?.();
    },
  }));

  useLayoutEffect(() => {
    // Decorative burst: skipped entirely for reduced motion.
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const system = new ParticleSystem();
    let animationId = 0;
    let running = false;

    const updateAvatarParticle = (particle: Particle) => {
      particle.vx *= 0.92;
      particle.vy *= 0.92;
      particle.vy += 0.04;
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      // Set every frame: useCanvas resets the context on window resize.
      system.render(ctx, updateAvatarParticle);

      // Only loop while there are particles to draw.
      if (system.particles.length > 0) {
        animationId = requestAnimationFrame(animate);
      } else {
        running = false;
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      }
    };

    const burst = () => {
      const { quantity, spread } = AVATAR_PARTICLE_CONFIG;
      const { primaryColor } = getParticleColors();
      const x = canvas.clientWidth / 2;
      const y = canvas.clientHeight / 2;

      for (let i = 0; i < quantity; i++) {
        const radius =
          Math.random() < 0.2 ? 10 + Math.random() * 8 : 2 + Math.random() * 6;

        // Fan upward (straight up is 1.5π), +/- 0.4π
        const angle = Math.PI * 1.5 + (Math.random() - 0.5) * (Math.PI * 0.8);
        const speed = 2 + Math.random() * 2.5;

        system.emit(
          new Particle(
            x + (Math.random() - 0.5) * spread,
            y + (Math.random() - 0.5) * spread,
            radius,
            Math.random(),
            0.01,
            primaryColor,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
          )
        );
      }

      if (!running) {
        running = true;
        animationId = requestAnimationFrame(animate);
      }
    };

    burstRef.current = burst;
    const offImpact = on("avatar:impact", burst);

    return () => {
      burstRef.current = null;
      offImpact();
      cancelAnimationFrame(animationId);
      system.clear();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="avatar-impact-wrapper" aria-hidden="true">
      <canvas ref={canvasRef} className="avatar-impact-canvas" />
    </div>
  );
});

AvatarCanvas.displayName = "AvatarCanvas";

export default AvatarCanvas;
