"use client";

import { useSyncExternalStore } from "react";

export type DeviceTier = "high" | "lite" | "static";

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
  connection?: EventTarget & { saveData?: boolean };
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type GraphicsInfo = {
  webgl: boolean;
  software: boolean;
};

let graphicsCache: GraphicsInfo | null = null;

/**
 * Probes WebGL once per session. Besides availability, it reads the unmasked
 * renderer string: software rasterisers (SwiftShader, llvmpipe, WARP, Basic
 * Render Driver in VMs and headless environments) can create a context but
 * compile shaders on the CPU, so they are treated as low-power devices.
 */
function probeGraphics(): GraphicsInfo {
  if (graphicsCache) return graphicsCache;
  const info: GraphicsInfo = { webgl: false, software: false };
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (context) {
      info.webgl = true;
      const gl = context as WebGLRenderingContext;
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
      info.software = /swiftshader|llvmpipe|softpipe|swangle|software|basic render|microsoft basic|warp/i.test(renderer);
      // Release the probe context promptly.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    info.webgl = false;
  }
  graphicsCache = info;
  return info;
}

export function hasWebGL(): boolean {
  if (typeof window === "undefined") return false;
  return probeGraphics().webgl;
}

let performanceTierCache: "high" | "lite" | null = null;

/** `lite`: small screens, low core/memory devices, coarse pointers or software GL. */
function performanceTier(): "high" | "lite" {
  if (performanceTierCache) return performanceTierCache;
  const nav = navigator as NavigatorWithMemory;
  const small = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const software = probeGraphics().software;
  performanceTierCache = small || coarse || software || cores <= 4 || memory <= 4 ? "lite" : "high";
  return performanceTierCache;
}

function getTierSnapshot(): DeviceTier | null {
  if (typeof window === "undefined") return null;
  // `static`: reduced motion, Save-Data or no WebGL → pre-rendered artwork.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const nav = navigator as NavigatorWithMemory;
  if (nav.connection?.saveData) return "static";
  if (!hasWebGL()) return "static";
  return performanceTier();
}

function subscribeToTier(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = (navigator as NavigatorWithMemory).connection;
  motion.addEventListener("change", onChange);
  connection?.addEventListener("change", onChange);
  return () => {
    motion.removeEventListener("change", onChange);
    connection?.removeEventListener("change", onChange);
  };
}

/**
 * Chooses the rendering tier for the 3D scene:
 *  - `static`: reduced motion, Save-Data or no WebGL → pre-rendered artwork
 *  - `lite`: small screens, low core/memory devices, coarse pointers or
 *    software GL → simplified scene, no post-processing
 *  - `high`: full geometry, glass transmission and post-processing
 *
 * The server snapshot is `null` so SSR markup never guesses, and the client
 * snapshot reacts if the user turns reduced motion or Save-Data on mid-session.
 */
export function useDeviceTier(): DeviceTier | null {
  return useSyncExternalStore(subscribeToTier, getTierSnapshot, () => null);
}
