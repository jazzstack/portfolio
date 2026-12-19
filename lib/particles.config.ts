/**
 * Ambient particle field — every tunable lives in the PARTICLES constant below.
 *
 * The field is drawn once inside the persistent WebGL canvas as a single
 * THREE.Points object (components/three/ParticleField.tsx). All motion happens
 * in its vertex shader; the generator here only produces the static per-particle
 * attributes (base position, speed/sway, size/opacity/softness/depth) so the
 * GPU never needs per-particle JavaScript updates.
 *
 * A frozen copy of the same field is drawn as SVG for the `static` tier
 * (reduced motion, Save-Data, no WebGL) via components/three/StaticParticles.tsx.
 */
export const PARTICLES = {
  /** Particle count: desktop GPUs vs mobile / low-power (lite tier). */
  count: { desktop: 760, mobile: 280 },

  /** Share of particles that are large, soft, out-of-focus specks. */
  speckShare: 0.04,

  /** Crisp dot diameter in CSS px (far → near) at the reference viewport height. */
  sizeRange: [1.1, 3.0] as readonly [number, number],

  /** Out-of-focus speck sprite diameter in CSS px; the soft falloff makes ~60% visible. */
  speckSizeRange: [9, 24] as readonly [number, number],

  /** Peak opacity of a speck relative to a dot (the blur spreads the alpha thinner). */
  speckOpacity: 0.62,

  /** Fall speed in viewport heights per second (far → near). Lower = slower. */
  speedRange: [0.006, 0.022] as readonly [number, number],

  /** Per-particle opacity (faintest → brightest). Same range in both themes. */
  opacityRange: [0.07, 0.56] as readonly [number, number],

  /** Skew of the opacity distribution; higher pushes more particles to the faint end. */
  opacityBias: 2.0,

  /** Master multiplier over every particle's opacity. */
  opacityScale: 1,

  /**
   * Snow-like sway. `amount` is the peak amplitude in viewport heights; the
   * shader evaluates two harmonics at the particle's own frequency.
   */
  drift: {
    amount: 0.034,
    frequencyRange: [0.035, 0.12] as readonly [number, number],
    jitter: [0.55, 1.45] as readonly [number, number],
  },

  /**
   * Scroll reaction: `velocityRef` px/s counts as a full boost; while boosted
   * the fall speed is multiplied by (1 + speedBoost) and sway amplitude by
   * (1 + driftBoost), easing back to idle at `ease` (1/s).
   */
  scroll: {
    velocityRef: 3200,
    speedBoost: 1.0,
    driftBoost: 0.8,
    ease: 3.2,
  },

  /**
   * Cursor reaction (mouse / fine pointers only): influence radius and peak
   * push distance in viewport heights, tangential weight of the swirl, and the
   * damping rates for following the pointer and releasing it.
   */
  pointer: {
    radius: 0.2,
    push: 0.045,
    swirl: 0.55,
    followEase: 10,
    releaseEase: 3.5,
  },

  /** Dot size scale relative to viewport height (keeps phones and 4K monitors balanced). */
  sizeScale: { referenceHeight: 900, min: 0.8, max: 1.3 },

  /** Viewports narrower than this (and lite-tier devices) use `count.mobile`. */
  mobileBreakpoint: 767,

  /** Pixel-ratio cap for this layer (the canvas itself is already capped at 2). */
  maxDpr: 2,

  /** Depth split: crisp dots live in [0, dot), specks in speck[0]..speck[1] (1 = nearest). */
  depth: { dot: 0.74, speck: [0.8, 1] as readonly [number, number] },

  /** Fixed seed so every load and the static fallback share the same field. */
  seed: 0x51f15e,
} as const;

export type ParticleFieldData = {
  count: number;
  /** vec3 per particle: base x ∈ [0, 1) (width fraction, scaled to the viewport aspect on the GPU), base y ∈ [0, 1), 0. */
  positions: Float32Array;
  /** vec4 per particle: speed (vh/s), sway factor, sway frequency (Hz), phase (rad). */
  motion: Float32Array;
  /** vec4 per particle: size (CSS px), opacity, softness (0 crisp → 1 blurred), depth (0 far → 1 near). */
  look: Float32Array;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Deterministically generates the static particle attributes from PARTICLES.
 * Identical on the server/static fallback and on the GPU path.
 */
export function createParticleField(count: number): ParticleFieldData {
  const cfg = PARTICLES;
  const rand = mulberry32(cfg.seed);
  const positions = new Float32Array(count * 3);
  const motion = new Float32Array(count * 4);
  const look = new Float32Array(count * 4);

  const [sizeMin, sizeMax] = cfg.sizeRange;
  const [speckMin, speckMax] = cfg.speckSizeRange;
  const [speedMin, speedMax] = cfg.speedRange;
  const [opacityMin, opacityMax] = cfg.opacityRange;
  const [freqMin, freqMax] = cfg.drift.frequencyRange;
  const [jitterMin, jitterMax] = cfg.drift.jitter;
  const [speckDepthMin, speckDepthMax] = cfg.depth.speck;

  for (let i = 0; i < count; i += 1) {
    const speck = rand() < cfg.speckShare;

    // Depth drives size, speed, sway and pointer reach, which gives the parallax.
    const depth = speck
      ? lerp(speckDepthMin, speckDepthMax, rand())
      : cfg.depth.dot * Math.pow(rand(), 1.15);
    const near = speck
      ? (depth - speckDepthMin) / Math.max(1e-4, speckDepthMax - speckDepthMin)
      : depth / cfg.depth.dot;

    let size: number;
    let opacity: number;
    let softness: number;
    if (speck) {
      size = lerp(speckMin, speckMax, Math.pow(rand(), 1.4));
      opacity = lerp(opacityMin, opacityMax, Math.pow(rand(), 1.5)) * cfg.speckOpacity;
      softness = lerp(0.82, 1, rand());
    } else {
      size = lerp(sizeMin, sizeMax, Math.pow(near, 1.15));
      opacity = lerp(opacityMin, opacityMax, Math.pow(rand(), cfg.opacityBias));
      softness = lerp(0.3, 0.52, near);
    }

    const speed = lerp(speedMin, speedMax, Math.pow(depth, 1.1)) * lerp(0.86, 1.14, rand());
    const sway = lerp(0.45, 1, depth) * lerp(jitterMin, jitterMax, rand());
    const frequency = lerp(freqMin, freqMax, rand()) * (speck ? 0.7 : 1);

    const p = i * 3;
    positions[p] = rand();
    positions[p + 1] = rand();
    positions[p + 2] = 0;

    const m = i * 4;
    motion[m] = speed;
    motion[m + 1] = sway;
    motion[m + 2] = frequency;
    motion[m + 3] = rand() * Math.PI * 2;

    const l = i * 4;
    look[l] = size;
    look[l + 1] = opacity;
    look[l + 2] = softness;
    look[l + 3] = depth;
  }

  return { count, positions, motion, look };
}
