"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sceneStore } from "@/lib/scene-store";
import { getInitials, getNameParts, siteConfig } from "@/data/site.config";

const STAGE_WORDS = [
  ["Assembling", "the pointer"],
  ["Shaping", "the dial"],
  ["Polishing", "the glass"],
  ["Setting", "the stage"],
];

const SAFETY_TIMEOUT = 6500;

/**
 * Designed loader. Real asset progress comes from drei's useProgress store
 * (the studio environment map loaded by the 3D scene), combined with font
 * readiness and a short minimum display so the reveal feels intentional
 * rather than flashing. No spinner, no fake progress bar.
 *
 * drei's Progress module imports Three.js to hook into DefaultLoadingManager,
 * so it is pulled in dynamically after hydration. The loader shell is already
 * in the server HTML and paints immediately; Three.js stays off the critical
 * path for every route.
 */
export function Loader() {
  const [progress, setProgress] = useState(0);
  const [minElapsed, setMinElapsed] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  // Lazy initializer: if the scene became ready before this mounted (e.g. the
  // static tier), pick that up without a setState-in-effect.
  const [sceneReady, setSceneReady] = useState(() => sceneStore.ready);
  const [timedOut, setTimedOut] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [firstVisit] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return !window.sessionStorage.getItem("pointer-visited");
    } catch {
      return true;
    }
  });
  const exitStarted = useRef(false);

  const minDuration = useMemo(() => (firstVisit ? 1350 : 700), [firstVisit]);
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Subscribe to drei's progress store once its (lazy) module has arrived.
  useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    import("@react-three/drei/core/Progress.js")
      .then(({ useProgress }) => {
        if (!alive) return;
        setProgress(useProgress.getState().progress);
        unsubscribe = useProgress.subscribe((state) => setProgress(state.progress));
      })
      .catch(() => {
        // Progress is decorative; readiness still resolves via sceneStore.
      });
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, []);

  // Lock page scroll while the loader is on top.
  useEffect(() => {
    document.body.classList.add("is-locked");
    return () => {
      document.body.classList.remove("is-locked");
    };
  }, []);

  // Fonts + minimum display timing.
  useEffect(() => {
    let alive = true;
    const minTimer = window.setTimeout(() => alive && setMinElapsed(true), reduced ? 250 : minDuration);
    const safetyTimer = window.setTimeout(() => alive && setTimedOut(true), SAFETY_TIMEOUT);

    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => alive && setFontsReady(true)).catch(() => alive && setFontsReady(true));

    const unsubscribe = sceneStore.subscribe(() => {
      if (sceneStore.ready) setSceneReady(true);
    });

    return () => {
      alive = false;
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, [minDuration, reduced]);

  // Rotate the stage words while loading.
  useEffect(() => {
    if (exiting || reduced) return;
    const timer = window.setInterval(() => {
      setWordIndex((index) => (index + 1) % STAGE_WORDS.length);
    }, 620);
    return () => window.clearInterval(timer);
  }, [exiting, reduced]);

  const canExit = fontsReady && (sceneReady || timedOut) && minElapsed;

  useEffect(() => {
    if (!canExit || exitStarted.current) return;
    exitStarted.current = true;
    try {
      window.sessionStorage.setItem("pointer-visited", "1");
    } catch {
      // ignore
    }
    setExiting(true);
    sceneStore.setLoaderDone(true);
    document.body.classList.remove("is-locked");
  }, [canExit]);

  // Under reduced motion the loader is dropped instantly rather than sliding
  // away, so there is nothing to wait for `onAnimationComplete` to hide.
  const visible = !hidden && !(exiting && reduced);

  const displayProgress = sceneReady || timedOut ? 100 : Math.min(96, Math.round(progress));
  const padded = String(Math.max(0, displayProgress)).padStart(2, "0");
  const [stageA, stageB] = STAGE_WORDS[wordIndex];
  const { first, rest } = getNameParts();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="loader"
          data-loader
          role="status"
          aria-live="polite"
          aria-label={`Loading portfolio — ${displayProgress}%`}
          initial={{ y: "0%" }}
          animate={exiting ? { y: reduced ? "0%" : "-100%" } : { y: "0%" }}
          transition={{ duration: reduced ? 0.25 : 0.85, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => {
            if (exiting) setHidden(true);
          }}
        >
          <div className="loader-top">
            <span className="loader-mark">
              <span aria-hidden="true">●</span> The Pointer
            </span>
            <span className="label label-muted">{siteConfig.role}</span>
          </div>

          <div className="loader-center">
            <div className="loader-word" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={wordIndex}
                  initial={reduced ? false : { y: "110%" }}
                  animate={{ y: "0%" }}
                  exit={reduced ? undefined : { y: "-110%" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  {stageA} <em>{stageB}</em>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="loader-line" aria-hidden="true">
              <span
                style={{
                  transform: `scaleX(${Math.max(0.02, displayProgress / 100)})`,
                  transition: "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />
            </div>

            <div className="loader-progress" aria-hidden="true">
              {padded}
              <small>%</small>
            </div>
          </div>

          <div className="loader-bottom">
            <span className="label label-muted">
              {first} {rest} — Portfolio
            </span>
            <span className="label label-muted" style={{ display: "inline-flex", alignItems: "center", gap: ".6rem" }}>
              <span className="loader-initials">{getInitials()}</span>
              Loading experience
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
