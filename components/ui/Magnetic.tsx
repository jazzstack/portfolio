"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { cn } from "@/lib/utils";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Maximum travel in pixels for the outer element. */
  strength?: number;
};

/**
 * Pointer-following wrapper for buttons and small calls to action.
 * The outer element travels up to `strength` px; the inner label follows at
 * half distance so the motion feels layered rather than glued together.
 * Keyboard focus and reduced-motion users get a perfectly still button.
 */
export function Magnetic({ children, className, strength = 9 }: MagneticProps) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  const handleMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = outer.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const x = Math.max(-1, Math.min(1, relX)) * strength;
    const y = Math.max(-1, Math.min(1, relY)) * strength * 0.7;

    gsap.to(el, { x, y, duration: 0.45, ease: "power3.out", overwrite: "auto" });
    if (inner.current) {
      gsap.to(inner.current, { x: x * 0.55, y: y * 0.55, duration: 0.55, ease: "power3.out", overwrite: "auto" });
    }
  };

  const handleLeave = () => {
    const el = outer.current;
    if (!el || prefersReducedMotion()) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.75, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
    if (inner.current) {
      gsap.to(inner.current, { x: 0, y: 0, duration: 0.85, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
    }
  };

  return (
    <span
      ref={outer}
      className={cn("magnetic", className)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerCancel={handleLeave}
    >
      <span ref={inner} className="inline-flex items-center justify-center gap-[inherit]">
        {children}
      </span>
    </span>
  );
}
