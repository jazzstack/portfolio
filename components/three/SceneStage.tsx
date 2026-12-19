"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useDeviceTier } from "@/lib/device";
import { sceneStore } from "@/lib/scene-store";
import { StaticArtwork } from "./StaticArtwork";
import { StaticParticles } from "./StaticParticles";

const SceneCanvas = dynamic(() => import("./SceneCanvas"), {
  ssr: false,
  loading: () => null,
});

/**
 * Hosts the one persistent 3D canvas. The scene code is split into its own
 * chunk and only requested after first paint, so HTML, type and content are
 * never blocked by WebGL. Low-power devices get a lite scene; reduced-motion,
 * Save-Data and no-WebGL environments get the pre-rendered artwork instead.
 */
export function SceneStage() {
  const tier = useDeviceTier();
  const paused = useSyncExternalStore(
    sceneStore.subscribe,
    () => sceneStore.paused,
    () => false,
  );
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Pause the WebGL render loop entirely while the tab is hidden.
  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!tier) return;
    sceneStore.setTier(tier);
    if (tier === "static") sceneStore.setReady(true);
  }, [tier]);

  return (
    <div className="scene-layer" aria-hidden="true">
      {tier === "static" && (
        <>
          <StaticArtwork />
          <StaticParticles />
        </>
      )}
      {tier !== null && tier !== "static" && mounted && (
        <SceneCanvas tier={tier} frameloop={paused || hidden ? "never" : "always"} />
      )}
    </div>
  );
}
