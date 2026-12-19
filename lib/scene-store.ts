import type { DeviceTier } from "./device";

export type SceneName =
  | "hero"
  | "manifesto"
  | "work"
  | "about"
  | "services"
  | "contact"
  | "case"
  | "about-page"
  | "lab"
  | "contact-page"
  | "not-found"
  | "retreat";

export type VisualTheme = "dark" | "light";

export type SceneAnchor = {
  /** World-space anchor on wide screens (object centre). */
  x: number;
  y: number;
  /** World-space anchor on narrow screens. */
  mobileX: number;
  mobileY: number;
  scale: number;
  mobileScale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  /** 0 = arcs form a closed dial, 1 = arcs separate and drift apart. */
  spread: number;
  /** 0 = pearl cursor tucked away, 1 = orbiting on its rail. */
  arrow: number;
  /** Multiplier for the neutral glow + rim light. */
  glow: number;
  /** Camera distance; larger = object sits further away. */
  cameraZ: number;
};

export const SCENE_PRESETS: Record<SceneName, SceneAnchor> = {
  hero: {
    x: 1.38,
    y: -0.04,
    mobileX: 0.3,
    mobileY: 0.12,
    scale: 0.64,
    mobileScale: 0.43,
    rotX: -0.16,
    rotY: -0.42,
    rotZ: 0.12,
    spread: 0,
    arrow: 1,
    glow: 0.9,
    cameraZ: 6.4,
  },
  // Content scenes tuck the instrument against the right edge (cropped by the
  // viewport) so editorial copy stays clear on the left — the `.rail-safe`
  // utility reserves the same lane in the layout.
  manifesto: {
    x: 2.56,
    y: 1.25,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.48,
    mobileScale: 0.36,
    rotX: 0.2,
    rotY: 0.45,
    rotZ: 0.85,
    spread: 0.85,
    arrow: 0.35,
    glow: 0.55,
    cameraZ: 6.4,
  },
  work: {
    x: 2.58,
    y: 1.22,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.47,
    mobileScale: 0.36,
    rotX: 0.35,
    rotY: -0.25,
    rotZ: 1.25,
    spread: 1.15,
    arrow: 0.45,
    glow: 0.55,
    cameraZ: 6.4,
  },
  about: {
    x: 2.58,
    y: 1.22,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.47,
    mobileScale: 0.36,
    rotX: -0.25,
    rotY: 0.5,
    rotZ: -0.6,
    spread: 1.35,
    arrow: 0.55,
    glow: 0.55,
    cameraZ: 6.4,
  },
  services: {
    x: 2.58,
    y: 1.22,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.47,
    mobileScale: 0.36,
    rotX: 0.3,
    rotY: 0.2,
    rotZ: 1.7,
    spread: 1.55,
    arrow: 0.35,
    glow: 0.5,
    cameraZ: 6.4,
  },
  // Steps aside while people read long-form content on inner pages.
  retreat: {
    x: 8.5,
    y: 2.6,
    mobileX: 3.2,
    mobileY: 2.6,
    scale: 0.42,
    mobileScale: 0.32,
    rotX: 0.2,
    rotY: 0.3,
    rotZ: 0.6,
    spread: 1.1,
    arrow: 0,
    glow: 0.35,
    cameraZ: 6.4,
  },
  contact: {
    x: 1.9,
    y: 0.25,
    mobileX: 0.55,
    mobileY: 1.2,
    scale: 0.74,
    mobileScale: 0.46,
    rotX: -0.08,
    rotY: -0.3,
    rotZ: 0.05,
    spread: 0.12,
    arrow: 1,
    glow: 1.2,
    cameraZ: 6.4,
  },
  case: {
    x: 2.58,
    y: 1.22,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.47,
    mobileScale: 0.36,
    rotX: 0.25,
    rotY: -0.35,
    rotZ: -0.45,
    spread: 0.95,
    arrow: 0.45,
    glow: 0.5,
    cameraZ: 6.4,
  },
  "about-page": {
    x: 2.62,
    y: 1.25,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.48,
    mobileScale: 0.36,
    rotX: -0.2,
    rotY: 0.4,
    rotZ: 0.45,
    spread: 0.4,
    arrow: 0.85,
    glow: 0.75,
    cameraZ: 6.4,
  },
  lab: {
    x: 2.58,
    y: 1.2,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.48,
    mobileScale: 0.36,
    rotX: 0.4,
    rotY: 0.35,
    rotZ: 1.1,
    spread: 1.45,
    arrow: 0.5,
    glow: 0.5,
    cameraZ: 6.4,
  },
  "contact-page": {
    x: 2.62,
    y: 1.22,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.5,
    mobileScale: 0.36,
    rotX: -0.12,
    rotY: -0.38,
    rotZ: 0.1,
    spread: 0.2,
    arrow: 1,
    glow: 0.95,
    cameraZ: 6.4,
  },
  "not-found": {
    x: 2.58,
    y: 1.15,
    mobileX: 1.0,
    mobileY: 1.95,
    scale: 0.5,
    mobileScale: 0.36,
    rotX: 0.1,
    rotY: -0.3,
    rotZ: 0.6,
    spread: 0.7,
    arrow: 0.6,
    glow: 0.8,
    cameraZ: 6.4,
  },
};

type Listener = () => void;

/**
 * A tiny mutable store shared between DOM sections and the r3f render loop.
 * Per-frame values (pointer, progress) are written here and read inside useFrame,
 * so scrolling never triggers a React render.
 */
class PointerSceneStore {
  scene: SceneName = "hero";
  progress = 0.5;
  pointerX = 0;
  pointerY = 0;
  pointerActive = false;
  theme: VisualTheme = "dark";
  paused = false;
  ready = false;
  loaderDone = false;
  tier: DeviceTier = "high";
  isMobile = false;

  private listeners = new Set<Listener>();

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  setScene(scene: SceneName, progress = this.progress) {
    const changed = this.scene !== scene;
    this.scene = scene;
    this.progress = progress;
    if (changed) this.emit();
  }

  setProgress(progress: number) {
    this.progress = progress;
  }

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    this.emit();
  }

  setReady(ready: boolean) {
    if (this.ready === ready) return;
    this.ready = ready;
    this.emit();
  }

  setLoaderDone(done: boolean) {
    if (this.loaderDone === done) return;
    this.loaderDone = done;
    this.emit();
  }

  setTier(tier: DeviceTier) {
    this.tier = tier;
  }

  setTheme(theme: VisualTheme) {
    this.theme = theme;
  }
}

export const sceneStore = new PointerSceneStore();
