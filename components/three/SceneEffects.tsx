"use client";

import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

type SceneEffectsProps = {
  theme: "dark" | "light";
};

/**
 * Post-processing pipeline for the `high` tier only. Lives in its own module
 * so it is loaded on demand: lite devices never download or evaluate the
 * postprocessing bundle, and the bloom/noise/vignette pass never runs there.
 */
export default function SceneEffects({ theme }: SceneEffectsProps) {
  const light = theme === "light";
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={light ? 0.42 : 0.7}
        luminanceThreshold={light ? 0.72 : 0.6}
        luminanceSmoothing={0.28}
        mipmapBlur
        radius={0.72}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={light ? 0.22 : 0.3} />
      <Vignette eskil={false} offset={0.28} darkness={light ? 0.16 : 0.52} />
    </EffectComposer>
  );
}
