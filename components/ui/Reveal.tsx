"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Stagger in seconds for word mode. */
  stagger?: number;
  delay?: number;
  /** Masked block reveal instead of word-by-word. */
  block?: boolean;
  /** Scroll start position. */
  start?: string;
  id?: string;
};

type Token = { word: string; italic: boolean };

/** Splits "plain *italic words* plain" into word tokens. */
function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const segments = text.split("*");
  segments.forEach((segment, index) => {
    const italic = index % 2 === 1;
    segment
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => tokens.push({ word, italic }));
  });
  return tokens;
}

/**
 * Editorial text reveal: words rise through a mask with a 45ms stagger as the
 * block enters the viewport. Wrap *words in asterisks* to italicise them.
 */
export function Reveal({
  children,
  as: Tag = "p",
  className,
  stagger = 0.045,
  delay = 0,
  block = false,
  start = "top 86%",
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const targets = block
        ? el.querySelectorAll<HTMLElement>("[data-reveal-block] > span")
        : el.querySelectorAll<HTMLElement>("[data-reveal-word] > span");

      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { yPercent: 118 },
        {
          yPercent: 0,
          duration: block ? 1.1 : 0.95,
          delay,
          ease: "power3.out",
          stagger: block ? 0 : stagger,
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        },
      );
    }, el);

    // Fonts can change section heights after first paint.
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => ctx.revert();
  }, [block, delay, stagger, start]);

  if (block) {
    return (
      <Tag ref={ref} id={id} className={className}>
        <span className="split-line" data-reveal-block>
          <span>{children}</span>
        </span>
      </Tag>
    );
  }

  // String children are tokenised into masked words; ReactNode children are
  // rendered as a single masked block so markup is never lost.
  if (typeof children !== "string") {
    return (
      <Tag ref={ref} id={id} className={className}>
        <span className="split-line" data-reveal-block>
          <span>{children}</span>
        </span>
      </Tag>
    );
  }

  const tokens = tokenize(children);

  return (
    <Tag ref={ref} id={id} className={className}>
      {tokens.map((token, index) => (
        <span key={`${token.word}-${index}`}>
          {token.italic ? (
            <em className="split-word" data-reveal-word>
              <span className="serif-em">{token.word}</span>
            </em>
          ) : (
            <span className="split-word" data-reveal-word>
              <span>{token.word}</span>
            </span>
          )}
          {index < tokens.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
