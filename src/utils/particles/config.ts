import { cssColor } from "@/lib/events";

// Read from the design tokens at the moment particles are created, so the palette lives in one place.
// Blue is the main particle color, orange the accent (same roles as before).
export const getParticleColors = () => ({
  primaryColor: cssColor("--secondary", "#5ab3f2"),
  accentColor: cssColor("--primary", "#ff8200"),
});

export const AMBIENT_PARTICLE_CONFIG = {
  amount: 80,
  defaultSpread: 110,
  maxSpread: 180,
  accentChance: 0.06,
};

export const TOUCH_PARTICLE_CONFIG = {
  amount: 80,
  defaultSpread: 110,
  accentChance: 0.18,
};

export const INTERACTION_PARTICLE_CONFIG = {
  defaultQuantity: 40,
  accentChance: 0.18,
};

export const AVATAR_PARTICLE_CONFIG = {
  quantity: 140,
  spread: 160,
  // color: use getParticleColors().primaryColor when the avatar burst fires
};
