"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { getInitials, siteConfig } from "@/data/site.config";

// Client-only flag without a setState-in-effect: the server snapshot is
// `false`, the client snapshot is `true`, and there is nothing to subscribe to.
const emptySubscribe = () => () => {};

/**
 * Route curtain. `app/template.tsx` remounts this on every navigation, so each
 * new page is revealed as the ink panel lifts away. Portaled to <body> so it
 * sits above the fixed header.
 */
export function PageTransition() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [done, setDone] = useState(false);

  if (!mounted || done) return null;

  return createPortal(
    <motion.div
      className="curtain"
      aria-hidden="true"
      initial={{ y: "0%" }}
      animate={{ y: "-100%" }}
      transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1], delay: 0.04 }}
      onAnimationComplete={() => setDone(true)}
    >
      <div className="curtain-inner">
        <span className="label label-muted">
          {siteConfig.role}
        </span>
        <span className="curtain-mark">
          {getInitials()}
          <em>.</em>
        </span>
      </div>
    </motion.div>,
    document.body,
  );
}
