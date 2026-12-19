"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { getNameParts, siteConfig } from "@/data/site.config";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { sceneStore } from "@/lib/scene-store";
import { formatTimeInZone } from "@/lib/utils";

function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatTimeInZone(new Date(), siteConfig.timezone));
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span suppressHydrationWarning>
      {time ?? "--:--"} local time
    </span>
  );
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const { first, rest } = getNameParts();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line] > span", root);
      const fades = gsap.utils.toArray<HTMLElement>('[data-hero="fade"]', root);

      gsap.set(lines, { yPercent: 114 });
      gsap.set(fades, { y: 22, opacity: 0 });

      const play = () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.to(lines[0], { yPercent: 0, duration: 1.25, delay: 0.05 }, 0)
          .to(lines[1], { yPercent: 0, duration: 1.3 }, 0.13)
          .to(fades, { y: 0, opacity: 1, duration: 0.9, stagger: 0.09 }, 0.35);
        timelineRef.current = tl;
      };

      if (sceneStore.loaderDone) {
        play();
      } else {
        const unsubscribe = sceneStore.subscribe(() => {
          if (sceneStore.loaderDone) {
            unsubscribe();
            play();
          }
        });
        return unsubscribe;
      }
    }, root);

    return () => {
      ctx.revert();
      timelineRef.current = null;
    };
  }, []);

  const handleScrollCue = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById("manifesto");
    if (!target) return;
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -40, duration: 1.2 });
    else target.scrollIntoView({ block: "start" });
  };

  return (
    <section ref={rootRef} className="hero" data-scene="hero" aria-labelledby="hero-title">
      <div className="container-x hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker label" data-hero="fade">
            <span className="availability-dot" aria-hidden="true" />
            {siteConfig.heroKicker}
          </p>

          <h1 id="hero-title" className="display-xl hero-name">
            <span className="line" data-hero-line>
              <span>{first}</span>
            </span>
            <span className="line line-rest" data-hero-line>
              <span className="serif-em">{rest}</span>
            </span>
          </h1>

          <div className="hero-body">
            <p className="hero-tagline" data-hero="fade">
              {siteConfig.tagline}
            </p>
            <p className="hero-intro" data-hero="fade">
              {siteConfig.heroIntro}
            </p>
            <div className="hero-actions" data-hero="fade">
              <Magnetic strength={8}>
                <Link href="/#work" className="btn btn-primary" data-cursor="link">
                  View selected work
                  <ArrowDown size={15} />
                </Link>
              </Magnetic>
              <Magnetic strength={8}>
                <Link href="/contact" className="btn btn-ghost" data-cursor="link">
                  Start a project
                  <ArrowUpRight size={15} />
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x hero-foot">
        <div className="hero-meta label">
          <span>{siteConfig.location}</span>
          <span aria-hidden="true">·</span>
          <LocalTime />
          <span aria-hidden="true">·</span>
          <span>{siteConfig.availabilityShort}</span>
        </div>
        <a href="#manifesto" className="scroll-cue label" onClick={handleScrollCue}>
          <span className="scroll-cue-line" aria-hidden="true" />
          Scroll to explore
        </a>
      </div>
    </section>
  );
}
