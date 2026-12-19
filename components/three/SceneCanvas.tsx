"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneStore, SCENE_PRESETS, type SceneAnchor } from "@/lib/scene-store";
import type { DeviceTier } from "@/lib/device";
import { useTheme } from "@/components/layout/ThemeProvider";
import { ParticleField } from "./ParticleField";

// Post-processing is split into its own chunk and only requested on the `high`
// tier, so lite devices never download or parse the postprocessing bundle.
const SceneEffects = dynamic(() => import("./SceneEffects"), { ssr: false });

type SceneCanvasProps = {
  tier: DeviceTier;
  frameloop: "always" | "never";
};

/**
 * Every WebGL colour is derived from the design tokens in styles/tokens.css.
 * Nothing in this file authors a palette colour: the tokens are read from
 * `getComputedStyle` on the root element and lerped in useFrame, so a theme
 * switch eases the clear/fog colour, lights and materials in step with the
 * CSS background transition instead of snapping.
 */
type ScenePalette = {
  bg: THREE.Color;
  arc: THREE.Color;
  pearl: THREE.Color;
  accentBead: THREE.Color;
  orbShell: THREE.Color;
  orbEmissive: THREE.Color;
  orbCore: THREE.Color;
  halo: THREE.Color;
  rail: THREE.Color;
  keyLight: THREE.Color;
  rimLight: THREE.Color;
  fillLight: THREE.Color;
  orbLight: THREE.Color;
};

const PALETTE_KEYS: Array<keyof ScenePalette> = [
  "bg",
  "arc",
  "pearl",
  "accentBead",
  "orbShell",
  "orbEmissive",
  "orbCore",
  "halo",
  "rail",
  "keyLight",
  "rimLight",
  "fillLight",
  "orbLight",
];

function buildScenePalette(): ScenePalette {
  const fallback: Record<string, string> = {
    bg: "#0b0b0b",
    text: "#f9f9f7",
    surface: "#ffffff",
    onSurface: "#0b0b0b",
    textMuted: "#4c4c4e",
    particle: "255 255 255",
  };
  const source = { ...fallback };

  if (typeof window !== "undefined") {
    const styles = window.getComputedStyle(document.documentElement);
    const read = (name: string, token: string) => styles.getPropertyValue(`--${token}`).trim() || fallback[name];
    source.bg = read("bg", "bg");
    source.text = read("text", "text");
    source.surface = read("surface", "surface");
    source.onSurface = read("onSurface", "on-surface");
    source.textMuted = read("textMuted", "text-muted");
    source.particle = read("particle", "particle");
  }

  const bg = new THREE.Color(source.bg);
  const text = new THREE.Color(source.text);
  const surface = new THREE.Color(source.surface);
  const onSurface = new THREE.Color(source.onSurface);
  const muted = new THREE.Color(source.textMuted);

  // --particle is authored as "r g b" channels; convert sRGB → working space.
  const channels = source.particle.split(/\s+/).map(Number);
  const particle =
    channels.length === 3 && channels.every((value) => Number.isFinite(value))
      ? new THREE.Color().setRGB(channels[0] / 255, channels[1] / 255, channels[2] / 255, THREE.SRGBColorSpace)
      : text.clone();

  return {
    bg,
    arc: onSurface.clone().lerp(text, 0.08),
    pearl: particle,
    accentBead: text.clone(),
    orbShell: onSurface.clone().lerp(bg, 0.3),
    orbEmissive: muted,
    orbCore: surface.clone().lerp(text, 0.18),
    halo: surface.clone(),
    rail: text.clone(),
    keyLight: surface.clone().lerp(text, 0.04),
    rimLight: surface.clone().lerp(text, 0.16),
    fillLight: surface.clone().lerp(text, 0.45),
    orbLight: surface.clone().lerp(text, 0.1),
  };
}

/** Loads the local studio environment map, drives drei's useProgress, then marks the scene ready. */
function StudioEnvironment() {
  // Loaded through R3F's loader, which reports to Three's DefaultLoadingManager
  // and therefore to drei's useProgress in the loader overlay.
  const texture = useLoader(THREE.TextureLoader, "/textures/studio-soft.jpg");
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    scene.environment = texture;
    scene.environmentIntensity = 0.95;
    sceneStore.setReady(true);

    return () => {
      if (scene.environment === texture) scene.environment = null;
      texture.dispose();
    };
  }, [scene, texture]);

  return null;
}

/** Scroll-driven camera: glides closer or further per scene and leans gently with the pointer. */
function CameraRig() {
  const camera = useThree((state) => state.camera);
  const initialised = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const anchor = SCENE_PRESETS[sceneStore.scene] ?? SCENE_PRESETS.hero;
    const targetZ = anchor.cameraZ + (sceneStore.progress - 0.5) * 0.5;
    const px = sceneStore.pointerActive ? sceneStore.pointerX : 0;
    const py = sceneStore.pointerActive ? sceneStore.pointerY : 0;

    if (!initialised.current) {
      initialised.current = true;
      camera.position.set(px * 0.22, -py * 0.14, targetZ);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.24, 1.6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, -py * 0.16, 1.6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.8, dt);
    }
    camera.lookAt(0, 0, 0);
  });

  return null;
}

type InstrumentProps = {
  tier: DeviceTier;
};

const ARC_BASES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
const ARC_OFFSETS = [-0.2, 0.26, -0.08];

function PointerInstrument({ tier }: InstrumentProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frameRef = useRef<THREE.Group>(null);
  const dialRef = useRef<THREE.Group>(null);
  const railRef = useRef<THREE.Group>(null);
  const arrowRef = useRef<THREE.Group>(null);
  const arcRefs = useRef<Array<THREE.Group | null>>([]);
  const beadRefs = useRef<Array<THREE.Mesh | null>>([]);
  const orbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const orbCoreRef = useRef<THREE.MeshBasicMaterial>(null);
  const haloRef = useRef<THREE.MeshBasicMaterial>(null);
  const orbitMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const arrowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const accentBeadRef = useRef<THREE.MeshStandardMaterial>(null);
  const pearlMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const thinRingRef = useRef<THREE.MeshBasicMaterial>(null);
  const railMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const orbLightRef = useRef<THREE.PointLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const palRef = useRef<{ live: ScenePalette; target: ScenePalette; light: boolean } | null>(null);

  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const isMobile = size.width < 900;
  const aspect = size.width / Math.max(1, size.height);
  // On narrower desktops the object tucks in toward the centre so it never
  // crowds the copy or clips on the right edge.
  const widthFactor = THREE.MathUtils.clamp((aspect - 0.95) / 0.65, 0.8, 1);
  const high = tier === "high";

  // Current animated values live in a mutable ref so useFrame never allocates.
  const current = useRef({
    x: 0,
    y: 0,
    scale: 0.5,
    rotX: 0,
    rotY: 0,
    rotZ: 0.5,
    spread: 0,
    arrow: 1,
    glow: 0.9,
    initialised: false,
  });

  // Pearl cursor-arrow geometry (procedural, no model files).
  const arrowGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0, -1.02);
    shape.lineTo(0.27, -0.77);
    shape.lineTo(0.49, -1.2);
    shape.lineTo(0.65, -1.12);
    shape.lineTo(0.43, -0.68);
    shape.lineTo(0.82, -0.68);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 4,
    });
    geometry.center();
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      arrowGeometry.dispose();
    };
  }, [arrowGeometry]);

  // Shared standard material for the three arcs: a polished-obsidian look that
  // reuses the same shader program as the pearls, rings and beads, so the high
  // tier compiles one physical program (the glass orb) instead of three.
  const arcMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      roughness: high ? 0.24 : 0.32,
      metalness: high ? 0.92 : 0.86,
      envMapIntensity: high ? 1.3 : 1.05,
    });
  }, [high]);

  useEffect(() => {
    return () => {
      arcMaterial.dispose();
    };
  }, [arcMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const anchor: SceneAnchor = SCENE_PRESETS[sceneStore.scene] ?? SCENE_PRESETS.hero;
    const progress = sceneStore.progress;
    const cur = current.current;

    // Rail scenes are authored to hug the right edge at their nominal x, so
    // they keep the anchor untouched; centred showcase scenes tuck inward on
    // narrower desktop aspects.
    const railScene = anchor.x > 2.2;
    const sceneWidthFactor = railScene ? 1 : widthFactor;
    const targetX = isMobile ? anchor.mobileX : anchor.x * sceneWidthFactor;
    const targetY = isMobile ? anchor.mobileY : anchor.y;
    const targetScale = isMobile ? anchor.mobileScale : anchor.scale;
    const px = sceneStore.pointerActive ? sceneStore.pointerX : 0;
    const py = sceneStore.pointerActive ? sceneStore.pointerY : 0;

    if (!cur.initialised) {
      cur.initialised = true;
      cur.x = targetX;
      cur.y = targetY;
      cur.scale = targetScale * 0.86;
      cur.rotX = anchor.rotX;
      cur.rotY = anchor.rotY - 0.35;
      cur.rotZ = anchor.rotZ + 0.35;
      cur.spread = anchor.spread;
      cur.arrow = anchor.arrow;
      cur.glow = anchor.glow;
    }

    // Smooth scene-to-scene transitions.
    cur.x = THREE.MathUtils.damp(cur.x, targetX, isMobile ? 2.6 : 2.2, dt);
    cur.y = THREE.MathUtils.damp(cur.y, targetY + (progress - 0.5) * (isMobile ? 0.18 : 0.3), 2.2, dt);
    cur.scale = THREE.MathUtils.damp(cur.scale, targetScale, 2.4, dt);
    cur.rotX = THREE.MathUtils.damp(cur.rotX, anchor.rotX, 2, dt);
    cur.rotY = THREE.MathUtils.damp(cur.rotY, anchor.rotY, 2, dt);
    cur.rotZ = THREE.MathUtils.damp(cur.rotZ, anchor.rotZ, 2, dt);
    cur.spread = THREE.MathUtils.damp(cur.spread, anchor.spread, 2, dt);
    cur.arrow = THREE.MathUtils.damp(cur.arrow, anchor.arrow, 2.4, dt);
    cur.glow = THREE.MathUtils.damp(cur.glow, anchor.glow, 2, dt);

    const root = rootRef.current;
    const frame = frameRef.current;
    const dial = dialRef.current;
    const rail = railRef.current;
    const arrow = arrowRef.current;
    if (!root || !frame || !dial || !rail || !arrow) return;

    // Root placement + entrance drift.
    root.position.set(cur.x, cur.y + Math.sin(t * 0.55) * 0.06, 0);
    const settle = 1 - Math.pow(1 - Math.min(1, cur.scale / Math.max(0.0001, targetScale)), 2);
    root.scale.setScalar(cur.scale * (0.985 + settle * 0.015));

    // Pointer-reactive tilt layered on the scene rotation.
    frame.rotation.x = cur.rotX + py * 0.16 + Math.sin(t * 0.31) * 0.035;
    frame.rotation.y = cur.rotY + px * 0.3 + Math.sin(t * 0.24) * 0.05;
    frame.rotation.z = 0;
    frame.position.z = (1 - Math.min(1, settle)) * -0.8;

    // Dial rotation: idle spin + scroll progress + anchored roll.
    dial.rotation.z = cur.rotZ + t * 0.055 + (progress - 0.5) * 0.7;

    // Split arcs apart as `spread` grows.
    for (let i = 0; i < 3; i += 1) {
      const arc = arcRefs.current[i];
      if (!arc) continue;
      const mid = ARC_BASES[i] + 0.66;
      const push = cur.spread * 0.19;
      arc.position.set(Math.cos(mid) * push, Math.sin(mid) * push, cur.spread * 0.06 * (i - 1));
      arc.rotation.z = ARC_BASES[i] + ARC_OFFSETS[i] * cur.spread;
    }

    // Orbiting pearl cursor + trailing beads on the hairline rail.
    const railVisible = cur.arrow > 0.04;
    rail.visible = railVisible;
    if (railVisible) {
      const angle = t * 0.42 + progress * 1.4;
      arrow.position.set(Math.cos(angle) * 2.68, Math.sin(angle) * 2.68, 0);
      arrow.rotation.z = angle - 2.159;
      arrow.scale.setScalar(Math.max(0.001, cur.arrow) * 0.66);
      arrow.rotation.x = Math.sin(t * 0.7) * 0.14;

      for (let i = 0; i < 3; i += 1) {
        const bead = beadRefs.current[i];
        if (!bead) continue;
        const beadAngle = angle - 0.16 * (i + 1);
        const radius = 2.68 - 0.09 * (i + 1);
        bead.position.set(Math.cos(beadAngle) * radius, Math.sin(beadAngle) * radius, 0.02 * (i + 1));
        bead.scale.setScalar(Math.max(0.001, cur.arrow) * (1 - i * 0.18));
      }
    }

    rail.rotation.x = 0.46 + Math.sin(t * 0.27) * 0.07;
    rail.rotation.y = -0.26 + Math.cos(t * 0.21) * 0.08;

    // Theme + glow driven lighting. Palette tokens are read whenever the theme
    // flips and eased every frame, so fog, clear colour, lights and materials
    // glide between themes together with the CSS transition.
    const light = sceneStore.theme === "light";
    const glow = cur.glow;
    if (!palRef.current) {
      const initial = buildScenePalette();
      palRef.current = { live: initial, target: buildScenePalette(), light };
    } else if (palRef.current.light !== light) {
      palRef.current.target = buildScenePalette();
      palRef.current.light = light;
    }
    const pal = palRef.current;
    const ease = 1 - Math.exp(-dt * 3.2);
    for (const key of PALETTE_KEYS) pal.live[key].lerp(pal.target[key], ease);
    const live = pal.live;

    gl.setClearColor(live.bg, 0);
    if (fogRef.current) {
      fogRef.current.color.copy(live.bg);
      fogRef.current.near = THREE.MathUtils.damp(fogRef.current.near, light ? 6.2 : 5.1, 3, dt);
      fogRef.current.far = THREE.MathUtils.damp(fogRef.current.far, light ? 16 : 13, 3, dt);
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.copy(live.keyLight);
      keyLightRef.current.intensity = THREE.MathUtils.damp(keyLightRef.current.intensity, light ? 2.3 : 2.6, 3, dt);
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.copy(live.rimLight);
      rimLightRef.current.intensity = THREE.MathUtils.damp(rimLightRef.current.intensity, (light ? 1.9 : 2.8) * (0.45 + glow * 0.65), 3, dt);
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.copy(live.fillLight);
      fillLightRef.current.intensity = THREE.MathUtils.damp(fillLightRef.current.intensity, light ? 1.4 : 1.1, 3, dt);
    }
    if (orbLightRef.current) {
      orbLightRef.current.color.copy(live.orbLight);
      orbLightRef.current.intensity = THREE.MathUtils.damp(orbLightRef.current.intensity, (light ? 4 : 9) * (0.4 + glow), 3, dt);
    }
    if (ambientRef.current) ambientRef.current.intensity = THREE.MathUtils.damp(ambientRef.current.intensity, light ? 0.55 : 0.32, 3, dt);

    arcMaterial.color.copy(live.arc);
    for (const material of pearlMatsRef.current) material?.color.copy(live.pearl);
    if (orbitMatRef.current) orbitMatRef.current.color.copy(live.pearl);
    if (arrowMatRef.current) {
      arrowMatRef.current.color.copy(live.pearl);
      arrowMatRef.current.emissive.copy(live.orbEmissive);
    }
    if (accentBeadRef.current) accentBeadRef.current.color.copy(live.accentBead);
    if (thinRingRef.current) thinRingRef.current.color.copy(live.pearl);
    if (railMatRef.current) railMatRef.current.color.copy(live.rail);
    if (orbCoreRef.current) orbCoreRef.current.color.copy(live.orbCore);
    if (haloRef.current) {
      haloRef.current.color.copy(live.halo);
      haloRef.current.opacity = THREE.MathUtils.damp(haloRef.current.opacity, (light ? 0.035 : 0.06) * (0.4 + glow), 3, dt);
    }
    if (orbMatRef.current) {
      orbMatRef.current.color.copy(live.orbShell);
      orbMatRef.current.emissive.copy(live.orbEmissive);
      orbMatRef.current.emissiveIntensity = THREE.MathUtils.damp(orbMatRef.current.emissiveIntensity, (light ? 0.16 : 0.3) * (0.5 + glow * 0.6), 3, dt);
    }
    if (orbitMatRef.current) orbitMatRef.current.envMapIntensity = light ? 1.3 : 1.55;
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={[new THREE.Color(), 5.1, 13]} />
      <ambientLight ref={ambientRef} intensity={0.32} />
      <directionalLight ref={keyLightRef} position={[-4.5, 4.5, 5]} intensity={2.6} />
      <directionalLight ref={rimLightRef} position={[4.5, -2.5, 3.2]} intensity={2.2} />
      <directionalLight ref={fillLightRef} position={[-1, -4, -3]} intensity={1.1} />

      <group ref={rootRef} position={[1.55, -0.05, 0]} scale={0.5}>
        <group ref={frameRef}>
          <group ref={dialRef}>
            {/* Three obsidian arc segments — the scroll-wheel / dial abstraction */}
            {ARC_BASES.map((base, index) => (
              <group key={base} ref={(node) => { arcRefs.current[index] = node; }} rotation={[0, 0, base]}>
                <mesh castShadow={false} receiveShadow={false} material={arcMaterial}>
                  <torusGeometry args={[1.95, 0.36, high ? 30 : 18, high ? 96 : 56, 1.32]} />
                </mesh>
                {/* Tiny pearl pin at the leading tip of each arc */}
                <mesh position={[Math.cos(0.12) * 1.95, Math.sin(0.12) * 1.95, 0.36]}>
                  <sphereGeometry args={[0.07, 16, 16]} />
                  <meshStandardMaterial
                    ref={(node) => { pearlMatsRef.current[index] = node; }}
                    roughness={0.25}
                    metalness={0.6}
                    envMapIntensity={1.2}
                  />
                </mesh>
              </group>
            ))}

            {/* Inner chrome orbit */}
            <group rotation={[1.12, 0.28, 0.1]}>
              <mesh>
                <torusGeometry args={[1.34, high ? 0.028 : 0.032, 12, high ? 128 : 72]} />
                <meshStandardMaterial
                  ref={orbitMatRef}
                  roughness={0.14}
                  metalness={1}
                  envMapIntensity={1.55}
                />
              </mesh>
            </group>
            <group rotation={[-0.62, -0.5, 0.4]}>
              <mesh>
                <torusGeometry args={[1.52, 0.012, 8, high ? 110 : 64]} />
                <meshBasicMaterial ref={thinRingRef} transparent opacity={0.55} />
              </mesh>
            </group>

            {/* Smoked-glass orb + bright pearl core */}
            <group>
              <mesh>
                <sphereGeometry args={[0.66, high ? 64 : 32, high ? 64 : 32]} />
                {/* Smoked-glass shell. A glossy, semi-transparent standard
                    material layered over the bright core and halo reads as
                    glass without Three's transmission pass — no extra
                    full-scene render target and no second physical shader,
                    which keeps first paint fast and the frame budget free. */}
                <meshStandardMaterial
                  ref={orbMatRef}
                  roughness={high ? 0.04 : 0.3}
                  metalness={0}
                  envMapIntensity={high ? 1.45 : 1.2}
                  emissiveIntensity={0.3}
                  transparent
                  opacity={high ? 0.9 : 0.96}
                  depthWrite={false}
                />
              </mesh>
              <mesh scale={0.4}>
                <sphereGeometry args={[1, high ? 32 : 16, high ? 32 : 16]} />
                <meshBasicMaterial ref={orbCoreRef} toneMapped={false} />
              </mesh>
              <mesh scale={1.32}>
                <sphereGeometry args={[1, 32, 32]} />
                <meshBasicMaterial
                  ref={haloRef}
                  transparent
                  opacity={0.06}
                  side={THREE.BackSide}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
              <pointLight ref={orbLightRef} intensity={9} distance={8} decay={2} />
            </group>

            {/* Pearl cursor arrow on a hairline rail, with three trailing beads */}
            <group ref={railRef} rotation={[0.46, -0.26, 0]}>
              <mesh>
                <torusGeometry args={[2.68, 0.011, 8, high ? 180 : 96]} />
                <meshBasicMaterial ref={railMatRef} transparent opacity={0.42} />
              </mesh>
              <group ref={arrowRef}>
                <mesh geometry={arrowGeometry}>
                  <meshStandardMaterial
                    ref={arrowMatRef}
                    roughness={0.2}
                    metalness={0.55}
                    envMapIntensity={1.25}
                    emissiveIntensity={0.05}
                  />
                </mesh>
              </group>
              {[0, 1, 2].map((index) => (
                <mesh key={index} ref={(node) => { beadRefs.current[index] = node; }}>
                  <sphereGeometry args={[0.07, 16, 16]} />
                  <meshStandardMaterial
                    ref={
                      index === 1
                        ? accentBeadRef
                        : (node) => {
                            pearlMatsRef.current[3 + (index === 2 ? 1 : 0)] = node;
                          }
                    }
                    roughness={0.22}
                    metalness={index === 1 ? 0.3 : 0.65}
                    envMapIntensity={1.2}
                  />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

/**
 * High-tier DPR guard: if a high-DPI display cannot hold a smooth frame rate
 * after warm-up, step the pixel ratio down once. One-way so it never
 * oscillates; lite devices already render at a capped pixel ratio.
 */
function AdaptivePixelRatio() {
  const setDpr = useThree((state) => state.setDpr);
  const sample = useRef({ elapsed: 0, frames: 0, settled: false });

  useFrame((_, delta) => {
    const s = sample.current;
    if (s.settled || document.visibilityState !== "visible") return;
    s.elapsed += Math.min(delta, 0.1);
    s.frames += 1;
    if (s.elapsed < 3) return;
    const fps = s.frames / s.elapsed;
    s.elapsed = 0;
    s.frames = 0;
    const base = Math.min(window.devicePixelRatio || 1, 2);
    if (fps < 45 && base > 1.01) {
      s.settled = true;
      setDpr(Math.max(1, base * 0.7));
    }
  });

  return null;
}

export default function SceneCanvas({ tier, frameloop }: SceneCanvasProps) {
  const { theme } = useTheme();
  const high = tier === "high";

  // Pointer tracking → shared store (read inside useFrame, zero React renders).
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      sceneStore.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      sceneStore.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      sceneStore.pointerActive = true;
    };
    const onLeave = () => {
      sceneStore.pointerActive = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  // Keep fog colour in sync if theme changes before the first frame.
  useEffect(() => {
    sceneStore.setTheme(theme);
  }, [theme]);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={high ? [1, 2] : [1, 1.25]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{ position: [0, 0, 6.4], fov: 36, near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        // Skipping Three's synchronous shader-log check lets the driver link
        // programs in parallel; the first draw waits only for the program it
        // needs instead of blocking the main thread for every material up
        // front. Kept on in development so shader errors stay visible.
        if (process.env.NODE_ENV === "production") gl.debug.checkShaderErrors = false;
      }}
    >
      <Suspense fallback={null}>
        <StudioEnvironment />
        <PointerInstrument tier={tier} />
        <ParticleField tier={tier} />
        <CameraRig />
        {high && <SceneEffects theme={theme} />}
        {high && <AdaptivePixelRatio />}
      </Suspense>
    </Canvas>
  );
}
