"use client";

import { useEffect, useMemo, useState } from "react";
import { PARTICLES, createParticleField } from "@/lib/particles.config";

/**
 * Frozen SVG copy of the ambient particle field for the `static` tier
 * (reduced motion, Save-Data, no WebGL). It uses the same seeded generator as
 * the WebGL Points shader, so the same dots and out-of-focus specks appear at
 * the same places, but nothing moves: no drift, no scroll boost, no cursor
 * reaction. The fill reads `--particle` directly so the field follows the theme.
 */
const VIEW_H = 1000;

type Layout = {
  aspect: number;
  height: number;
  compact: boolean;
};

const COMPACT_QUERY = `(max-width: ${PARTICLES.mobileBreakpoint}px), (pointer: coarse)`;

function readLayout(): Layout {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  return {
    aspect: width / height,
    height,
    compact: window.matchMedia(COMPACT_QUERY).matches,
  };
}

type Mark = {
  key: number;
  cx: number;
  cy: number;
  r: number;
  o: number;
  soft: boolean;
};

function ParticleGradients() {
  const ink = { stopColor: "rgb(var(--particle))" };
  // Stops approximate the shader's pow(1 - smoothstep(0, 1, d), p) falloff for
  // the two speck softness bands (no CSS blur filters involved).
  const bands: Array<{ id: string; stops: Array<[string, number]> }> = [
    {
      id: "static-particle-speck",
      stops: [
        ["0", 1],
        ["0.2", 0.78],
        ["0.4", 0.39],
        ["0.6", 0.1],
        ["0.8", 0.01],
        ["1", 0],
      ],
    },
    {
      id: "static-particle-speck-soft",
      stops: [
        ["0", 1],
        ["0.2", 0.81],
        ["0.4", 0.42],
        ["0.6", 0.11],
        ["0.8", 0.015],
        ["1", 0],
      ],
    },
  ];
  return (
    <defs>
      {bands.map((band) => (
        <radialGradient key={band.id} id={band.id}>
          {band.stops.map(([offset, opacity]) => (
            <stop key={offset} offset={offset} style={{ ...ink, stopOpacity: opacity }} />
          ))}
        </radialGradient>
      ))}
    </defs>
  );
}

export function StaticParticles() {
  const [layout, setLayout] = useState<Layout>(() =>
    typeof window === "undefined"
      ? { aspect: 1.6, height: 900, compact: false }
      : readLayout(),
  );

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setLayout(readLayout()));
    };
    const media = window.matchMedia(COMPACT_QUERY);
    window.addEventListener("resize", sync, { passive: true });
    media.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", sync);
      media.removeEventListener("change", sync);
    };
  }, []);

  const count = layout.compact ? PARTICLES.count.mobile : PARTICLES.count.desktop;

  const marks = useMemo(() => {
    const field = createParticleField(count);
    const { aspect, height } = layout;
    const viewW = aspect * VIEW_H;
    // Same CSS-px → viewBox-unit conversion the shader applies for gl_PointSize.
    const pxScale = Math.min(
      PARTICLES.sizeScale.max,
      Math.max(PARTICLES.sizeScale.min, height / PARTICLES.sizeScale.referenceHeight),
    );
    const unitsPerPx = (VIEW_H / height) * pxScale;
    const dots: Mark[] = [];
    const specks: Mark[] = [];

    for (let i = 0; i < count; i += 1) {
      const p = i * 3;
      const l = i * 4;
      const size = field.look[l];
      const opacity = field.look[l + 1];
      const softness = field.look[l + 2];
      const mark: Mark = {
        key: i,
        cx: field.positions[p] * viewW,
        cy: (1 - field.positions[p + 1]) * VIEW_H,
        r: (size * 0.5) * unitsPerPx,
        o: opacity,
        soft: softness < 0.91,
      };
      if (softness > 0.7) specks.push(mark);
      else dots.push(mark);
    }

    return { viewW, dots, specks };
  }, [count, layout]);

  return (
    <svg
      className="static-particles"
      viewBox={`0 0 ${marks.viewW.toFixed(2)} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <ParticleGradients />
      <g style={{ fill: "rgb(var(--particle))" }}>
        {marks.dots.map((dot) => (
          <circle key={dot.key} cx={dot.cx} cy={dot.cy} r={dot.r} fillOpacity={dot.o} />
        ))}
      </g>
      <g>
        {marks.specks.map((speck) => (
          <circle
            key={speck.key}
            cx={speck.cx}
            cy={speck.cy}
            r={speck.r}
            fill={speck.soft ? "url(#static-particle-speck-soft)" : "url(#static-particle-speck)"}
            fillOpacity={speck.o}
          />
        ))}
      </g>
    </svg>
  );
}
