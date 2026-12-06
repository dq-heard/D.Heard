// Avatar + AvatarCanvas stay in ONE island so ref.play() works and no impact event can be missed.
import { useEffect, useRef, useState } from "react";
import AvatarCanvas, { type AvatarCanvasHandle } from "./AvatarCanvas";
import { useFloatEffect } from "@/hooks";
import { prefersReducedMotion } from "@/lib/events";

type AvatarProps = {
  src: string; // built in the .astro file with urlFor(...)
  alt?: string; // "" marks the image decorative (the h1 next to it already names the person)
};

const Avatar = ({ src, alt = "" }: AvatarProps) => {
  // client:only means window exists on first render, so this is read synchronously (no flicker).
  const [reduced] = useState(() => prefersReducedMotion());
  const [showShockwave, setShowShockwave] = useState(false);
  const [isIdle, setIsIdle] = useState(false);

  const impactRef = useRef<AvatarCanvasHandle>(null);
  const idleTimer = useRef<number | undefined>(undefined);
  const avatarRef = useFloatEffect({
    amplitude: 10,
    speed: 0.01,
    delay: 950,
  });

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  // Reduced motion: CSS swaps the thunk for a gentle fade; no impact, shockwave or idle pulse.
  const handleThunkComplete = () => {
    if (reduced || isIdle) return;

    setShowShockwave(true);
    impactRef.current?.play();

    // Wait until the shockwave has finished.
    idleTimer.current = window.setTimeout(() => setIsIdle(true), 350);
  };

  const avatarClass = [
    "avatar",
    !isIdle && "avatar-thunk",
    isIdle && "avatar-idle",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="profile-image">
      <div className="avatar-float" ref={avatarRef}>
        <div className="avatar-wrapper">
          <AvatarCanvas ref={impactRef} />
          <div
            className={`avatar-shockwave ${showShockwave ? "active" : ""}`}
            onAnimationEnd={() => setShowShockwave(false)}
            aria-hidden="true"
          />

          <div className={avatarClass} onAnimationEnd={handleThunkComplete}>
            <img
              src={src}
              alt={alt}
              width={115}
              height={140}
              fetchPriority="high"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Avatar;
