"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type PointerState = { x: number; y: number; active: boolean };
type PointerRef = { current: PointerState };

const COLS = 56;
const ROWS = 34;
const COUNT = COLS * ROWS;
const SPACING_X = 0.165;
const SPACING_Z = 0.185;

/**
 * The lab stage is a white surface in both themes, so the field draws with the
 * on-surface ink tokens. They are read from CSS custom properties and lerped
 * every frame, which keeps theme switches smooth and leaves no palette colours
 * authored in WebGL code.
 */
type FieldPalette = {
  ink: THREE.Color;
  paper: THREE.Color;
  dim: THREE.Color;
  mid: THREE.Color;
  hot: THREE.Color;
};

function buildPalette(ink: THREE.Color, paper: THREE.Color): FieldPalette {
  return {
    ink,
    paper,
    dim: ink.clone().lerp(paper, 0.58),
    mid: ink.clone().lerp(paper, 0.3),
    hot: ink.clone(),
  };
}

function readPalette(): FieldPalette {
  if (typeof window === "undefined") {
    return buildPalette(new THREE.Color("#0b0b0b"), new THREE.Color("#ffffff"));
  }
  const styles = window.getComputedStyle(document.documentElement);
  const ink = new THREE.Color(styles.getPropertyValue("--on-surface").trim() || "#0b0b0b");
  const paper = new THREE.Color(styles.getPropertyValue("--surface").trim() || "#ffffff");
  return buildPalette(ink, paper);
}

function Field({ pointer }: { pointer: PointerRef }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const target = useRef<FieldPalette | null>(null);
  const live = useRef<FieldPalette | null>(null);
  const smooth = useRef({ x: 0, z: 0, strength: 0 });
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    live.current = readPalette();
    target.current = buildPalette(live.current.ink.clone(), live.current.paper.clone());

    const onThemeChange = () => {
      const next = readPalette();
      target.current = buildPalette(next.ink, next.paper);
    };
    const observer = new MutationObserver(onThemeChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const mesh = meshRef.current;
    if (mesh) {
      for (let i = 0; i < COUNT; i += 1) mesh.setColorAt(i, live.current.dim);
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    return () => observer.disconnect();
  }, []);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const current = live.current;
    const goal = target.current;
    if (!mesh || !current || !goal) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const sp = smooth.current;
    const input = pointer.current;

    // Ease every palette entry toward the active theme's tokens.
    const k = 1 - Math.exp(-6 * dt);
    current.ink.lerp(goal.ink, k);
    current.paper.lerp(goal.paper, k);
    current.dim.lerp(goal.dim, k);
    current.mid.lerp(goal.mid, k);
    current.hot.lerp(goal.hot, k);

    keyLightRef.current?.color.copy(current.paper);
    fillLightRef.current?.color.copy(current.mid);
    pointLightRef.current?.color.copy(current.mid);
    if (materialRef.current) {
      materialRef.current.emissive.copy(current.mid);
      materialRef.current.emissiveIntensity = 0.14;
    }

    sp.strength = THREE.MathUtils.damp(sp.strength, input.active ? 1 : 0, 3, dt);
    sp.x = THREE.MathUtils.damp(sp.x, input.x * 4.7, 5, dt);
    sp.z = THREE.MathUtils.damp(sp.z, input.y * 2.5, 5, dt);

    let index = 0;
    for (let r = 0; r < ROWS; r += 1) {
      const z = (r - (ROWS - 1) / 2) * SPACING_Z;
      for (let c = 0; c < COLS; c += 1) {
        const x = (c - (COLS - 1) / 2) * SPACING_X;

        const base =
          Math.sin(x * 0.62 + t * 0.95) * 0.3 +
          Math.cos(z * 0.85 - t * 0.7) * 0.25 +
          Math.sin((x + z) * 0.36 + t * 0.5) * 0.16;

        const dx = x - sp.x;
        const dz = z - sp.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        const hover = Math.exp(-dist * dist * 0.6) * sp.strength;
        const ripple = Math.sin(dist * 3.1 - t * 3.3) * 0.2 * hover * Math.exp(-dist * 0.25);

        const y = base + hover * 0.9 + ripple;
        const scale = 0.82 + hover * 0.75 + Math.max(0, y) * 0.22;

        dummy.position.set(x, y, z);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);

        const mix = THREE.MathUtils.clamp((y + 0.5) / 1.45, 0, 1);
        color.copy(current.dim).lerp(current.mid, mix);
        if (hover > 0.5) color.lerp(current.hot, Math.min(1, (hover - 0.5) * 1.3));
        mesh.setColorAt(index, color);
        index += 1;
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, input.x * 0.4, 2.2, dt);
    camera.lookAt(0, -0.1, 0);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight ref={keyLightRef} position={[-4, 6, 4]} intensity={2.2} />
      <directionalLight ref={fillLightRef} position={[4, 2, -3]} intensity={2.1} />
      <pointLight ref={pointLightRef} position={[0, 2.2, 0]} intensity={14} distance={9} />
      <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshStandardMaterial ref={materialRef} roughness={0.34} metalness={0.3} envMapIntensity={0.85} />
      </instancedMesh>
    </>
  );
}

/**
 * Lab experiment 01 — a lazy-mounted instanced wave grid. Heavy 3D only
 * mounts when this card is scrolled into view and the `active` prop is false
 * while it is off-screen, so it never renders needlessly.
 */
export default function FieldScene({ active }: { active: boolean }) {
  const pointer = useRef<PointerState>({ x: 0, y: 0, active: false });

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 3, 5], fov: 42, near: 0.1, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        pointer.current.active = true;
      }}
      onPointerLeave={() => {
        pointer.current.active = false;
      }}
    >
      <Field pointer={pointer} />
    </Canvas>
  );
}
