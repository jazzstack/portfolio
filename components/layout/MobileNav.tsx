"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "@/components/ui/Icons";
import { siteConfig } from "@/data/site.config";

export type NavItem = { href: string; label: string; index: string };

type MobileNavProps = {
  open: boolean;
  items: NavItem[];
  onClose: () => void;
  onNavigate: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
  activeHref?: string | null;
};

export function MobileNav({ open, items, onClose, onNavigate, activeHref = null }: MobileNavProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("is-locked");

    const panel = panelRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      panel?.querySelector<HTMLElement>("a, button")?.focus();
    }, 80);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("is-locked");
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          id="mobile-nav"
          className="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <nav aria-label="Mobile">
            <ul>
              {items.map((item, index) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.06 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={item.href}
                    className={`mobile-nav-link${activeHref === item.href ? " is-active" : ""}`}
                    aria-current={activeHref === item.href ? "page" : undefined}
                    onClick={(event) => onNavigate(event, item.href)}
                  >
                    <span className="num">{item.index}</span>
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto grid gap-6 pt-10">
            <div className="grid gap-2">
              <span className="label label-muted">Say hello</span>
              <a href={`mailto:${siteConfig.email}`} className="font-display text-2xl no-underline" style={{ color: "var(--text)" }}>
                {siteConfig.email}
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {siteConfig.socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm no-underline"
                  style={{ color: "var(--text-2)" }}
                >
                  {social.label}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
            <p className="label label-muted">
              {siteConfig.availabilityShort} · {siteConfig.location}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
