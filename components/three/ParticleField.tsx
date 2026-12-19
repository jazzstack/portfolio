"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PARTICLES, createParticleField } from "@/lib/particles.config";
import { sceneStore, type VisualTheme } from "@/lib/scene-store";
import type { DeviceTier } from "@/lib/device";

type ParticleFieldProps = {
  tier: DeviceTier;
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFall;
  uniform float uScroll;
  uniform float uAspect;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform float uDrift;
  uniform float uScrollDrift;
  uniform vec2  uPointer;
  uniform float uPointerActive;
  uniform float uPointerRadius;
  uniform float uPointerPush;
  uniform float uPointerSwirl;

  attribute vec4 aMotion; // x speed (vh/s) · y sway factor · z sway frequency (Hz) · w phase
  attribute vec4 aLook;   // x size (px) · y opacity · z softness · w depth (0 far -> 1 near)

  varying float vAlpha;
  varying float vSoft;

  const float TAU = 6.28318530718;

  void main() {
    float aspect = max(uAspect, 0.0001);
    float depth = aLook.w;

    // The fall clock is integrated on the CPU into uFall so scroll boosts never
    // make particles jump; every per-particle position is evaluated here.
    // Field units are viewport heights: x spans [0, aspect), y spans [0, 1).
    float y = fract(position.y - aMotion.x * uFall);
    float x = position.x * aspect;

    // Snow-like sway: two harmonics at the particle's own frequency.
    float phase = aMotion.w;
    float w = uTime * aMotion.z * TAU;
    float sway = sin(w + phase) * 0.62 + sin(w * 1.7 + phase * 2.3 + 1.4) * 0.38;
    float amp = aMotion.y * uDrift * (1.0 + uScroll * uScrollDrift);
    x += sway * amp;
    y += cos(w * 0.8 + phase) * amp * 0.22;
    x = mod(x, aspect);

    // Pointer: gentle push away plus a slight swirl. The horizontal delta wraps
    // so particles react consistently across the seam.
    float dx = mod(x - uPointer.x + aspect * 0.5, aspect) - aspect * 0.5;
    vec2 delta = vec2(dx, y - uPointer.y);
    float dist = length(delta);
    float influence = (1.0 - smoothstep(0.0, uPointerRadius, dist)) * uPointerActive;
    if (influence > 0.0005) {
      vec2 dir = delta / max(dist, 0.0001);
      vec2 tangent = vec2(-dir.y, dir.x);
      float reach = mix(0.4, 1.0, depth);
      vec2 offset = (dir + tangent * uPointerSwirl) * influence * reach * uPointerPush;
      x += offset.x;
      y += offset.y;
    }

    // Field coordinates (x right, y up) -> clip space, independent of the camera.
    vec2 uv = vec2(mod(x, aspect) / aspect, fract(y));
    gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = max(1.0, aLook.x * uScale * uPixelRatio);

    vAlpha = aLook.y;
    vSoft = aLook.z;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vSoft;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;

    // Crisp dots keep a solid core with a narrow anti-aliased rim; the larger
    // out-of-focus specks widen the falloff across the whole sprite and sharpen
    // the curve so the blur reads like lens bokeh (no CSS filter involved).
    float a = 1.0 - smoothstep(1.0 - vSoft, 1.0, d);
    a = pow(a, 1.0 + vSoft * 1.25);

    gl_FragColor = vec4(uColor, vAlpha * uOpacity * a);

    #include <colorspace_fragment>
  }
`;

/** Reads --particle ("r g b" sRGB channels) into a linear working-space colour. */
function readParticleColor(target: THREE.Color) {
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--particle").trim();
  const channels = raw.split(/\s+/).map(Number);
  if (channels.length === 3 && channels.every((value) => Number.isFinite(value))) {
    target.setRGB(channels[0] / 255, channels[1] / 255, channels[2] / 255, THREE.SRGBColorSpace);
  } else {
    target.setRGB(1, 1, 1, THREE.SRGBColorSpace);
  }
  return target;
}

/**
 * Ambient snow / dust field. One THREE.Points object with a custom shader:
 * every particle's fall, sway and pointer reaction is computed in the vertex
 * shader from per-particle attributes; useFrame only advances a handful of
 * scalar uniforms. Rendered in the persistent canvas, so it sits above the page
 * background and behind the page content.
 */
export function ParticleField({ tier }: ParticleFieldProps) {
  const width = useThree((state) => state.size.width);
  const mobile = tier !== "high" || width < PARTICLES.mobileBreakpoint;
  const count = mobile ? PARTICLES.count.mobile : PARTICLES.count.desktop;

  const geometry = useMemo(() => {
    const field = createParticleField(count);
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(field.positions, 3));
    buffer.setAttribute("aMotion", new THREE.BufferAttribute(field.motion, 4));
    buffer.setAttribute("aLook", new THREE.BufferAttribute(field.look, 4));
    return buffer;
  }, [count]);

  const material = useMemo(() => {
    const initial = typeof document !== "undefined" ? readParticleColor(new THREE.Color()) : new THREE.Color(1, 1, 1);
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uFall: { value: 0 },
        uScroll: { value: 0 },
        uAspect: { value: 1 },
        uPixelRatio: { value: 1 },
        uScale: { value: 1 },
        uDrift: { value: PARTICLES.drift.amount },
        uScrollDrift: { value: PARTICLES.scroll.driftBoost },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerActive: { value: 0 },
        uPointerRadius: { value: PARTICLES.pointer.radius },
        uPointerPush: { value: PARTICLES.pointer.push },
        uPointerSwirl: { value: PARTICLES.pointer.swirl },
        uColor: { value: initial },
        uOpacity: { value: PARTICLES.opacityScale },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NormalBlending,
      // Keep the exact --particle ink in both themes and on both tiers (the
      // composer disables tone mapping anyway; the lite tier renders direct).
      toneMapped: false,
    });
  }, []);

  // Dispose GPU resources when the canvas unmounts.
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const reducedRef = useRef(
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // Track reduced-motion changes (normally the canvas unmounts for the static
  // tier, but keeping the shader frozen here makes the field self-sufficient).
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const stateRef = useRef({
    time: 0,
    fall: 0,
    scroll: 0,
    prevScrollY: 0,
    scrollInit: false,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerStrength: 0,
    pointerInit: false,
    themeReady: false,
    lastTheme: "dark" as VisualTheme,
    live: new THREE.Color(),
    target: new THREE.Color(),
  });

  // Reset scroll tracking whenever the tab becomes visible again so returning
  // from a hidden tab never registers as a scroll burst.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        stateRef.current.prevScrollY = window.scrollY;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useFrame((state, delta) => {
    // Pause when the tab is hidden (the browser also suspends rAF; this skips
    // the uniform work explicitly and keeps time frozen).
    if (document.visibilityState !== "visible") return;

    const dt = Math.min(delta, 0.05);
    if (dt <= 0) return;

    const uniforms = material.uniforms;
    const s = stateRef.current;
    const aspect = state.size.width / Math.max(1, state.size.height);

    // Theme colour: re-read --particle when the theme flips and ease toward it
    // in step with the scene palette / CSS background transition.
    if (!s.themeReady) {
      s.themeReady = true;
      s.lastTheme = sceneStore.theme;
      readParticleColor(s.target);
      s.live.copy(s.target);
    } else if (s.lastTheme !== sceneStore.theme) {
      s.lastTheme = sceneStore.theme;
      readParticleColor(s.target);
    }
    s.live.lerp(s.target, 1 - Math.exp(-dt * 3.2));
    (uniforms.uColor.value as THREE.Color).copy(s.live);

    uniforms.uAspect.value = aspect;
    uniforms.uPixelRatio.value = Math.min(state.viewport.dpr, PARTICLES.maxDpr);
    uniforms.uScale.value = THREE.MathUtils.clamp(
      state.size.height / PARTICLES.sizeScale.referenceHeight,
      PARTICLES.sizeScale.min,
      PARTICLES.sizeScale.max,
    );

    if (reducedRef.current) {
      // Static field: no drift, no scroll boost, no cursor reaction.
      uniforms.uTime.value = 0;
      uniforms.uFall.value = 0;
      uniforms.uScroll.value = 0;
      uniforms.uPointerActive.value = 0;
      return;
    }

    // Scroll velocity → smoothed 0..1 boost that eases back to idle.
    const scrollY = window.scrollY;
    if (!s.scrollInit) {
      s.scrollInit = true;
      s.prevScrollY = scrollY;
    }
    const velocity = Math.abs(scrollY - s.prevScrollY) / dt;
    s.prevScrollY = scrollY;
    const scrollTarget = Math.min(1, velocity / PARTICLES.scroll.velocityRef);
    s.scroll = THREE.MathUtils.damp(s.scroll, scrollTarget, PARTICLES.scroll.ease, dt);

    // Cursor → eased field-space position. sceneStore.pointerActive only turns
    // true for mouse pointers, so touch devices never trigger this.
    const pointerOn = sceneStore.pointerActive;
    if (pointerOn) {
      const tx = (sceneStore.pointerX * 0.5 + 0.5) * aspect;
      const ty = 0.5 - sceneStore.pointerY * 0.5;
      if (!s.pointerInit) {
        s.pointerInit = true;
        s.pointerX = tx;
        s.pointerY = ty;
      }
      s.pointerX = THREE.MathUtils.damp(s.pointerX, tx, PARTICLES.pointer.followEase, dt);
      s.pointerY = THREE.MathUtils.damp(s.pointerY, ty, PARTICLES.pointer.followEase, dt);
    }
    s.pointerStrength = THREE.MathUtils.damp(
      s.pointerStrength,
      pointerOn ? 1 : 0,
      pointerOn ? PARTICLES.pointer.followEase : PARTICLES.pointer.releaseEase,
      dt,
    );

    s.time += dt;
    s.fall += dt * (1 + s.scroll * PARTICLES.scroll.speedBoost);

    uniforms.uTime.value = s.time;
    uniforms.uFall.value = s.fall;
    uniforms.uScroll.value = s.scroll;
    (uniforms.uPointer.value as THREE.Vector2).set(s.pointerX, s.pointerY);
    uniforms.uPointerActive.value = s.pointerStrength;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
