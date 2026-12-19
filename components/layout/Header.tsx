"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { getInitials, getNameParts } from "@/data/site.config";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNav, type NavItem } from "./MobileNav";

const NAV_ITEMS: NavItem[] = [
  { href: "/#work", label: "Work", index: "01" },
  { href: "/about", label: "About", index: "02" },
  { href: "/lab", label: "Lab", index: "03" },
  { href: "/contact", label: "Contact", index: "04" },
];

const ALL_ITEMS: NavItem[] = [{ href: "/", label: "Home", index: "00" }, ...NAV_ITEMS];

function scrollToHash(hash: string, offset = -64) {
  const target = document.getElementById(hash);
  if (!target) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(target, { offset, duration: 1.15 });
  } else {
    target.scrollIntoView({ block: "start" });
  }
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [workInView, setWorkInView] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { first, rest } = getNameParts();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (pathname === "/") {
        const work = document.getElementById("work");
        if (work) {
          const rect = work.getBoundingClientRect();
          setWorkInView(rect.top < window.innerHeight * 0.45 && rect.bottom > window.innerHeight * 0.3);
        }
      } else {
        setWorkInView(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Close the mobile menu whenever the route changes (React's documented
  // "adjust state when a prop changes" pattern — cheaper than an effect).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  const isActive = (href: string) => {
    if (href === "/#work") return pathname.startsWith("/work") || (pathname === "/" && workInView);
    if (href === "/about") return pathname.startsWith("/about");
    if (href === "/lab") return pathname.startsWith("/lab");
    if (href === "/contact") return pathname.startsWith("/contact");
    if (href === "/") return pathname === "/" && !workInView;
    return pathname === href;
  };

  const handleNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href.startsWith("/#") && pathname === "/") {
        event.preventDefault();
        scrollToHash(href.slice(2));
      }
    },
    [pathname],
  );

  const handleMobileNavigate = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href.startsWith("/#") && pathname === "/") {
        event.preventDefault();
        setMenuOpen(false);
        window.setTimeout(() => scrollToHash(href.slice(2)), 360);
      } else {
        setMenuOpen(false);
      }
    },
    [pathname],
  );

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container-x header-inner">
          <Link href="/" className="brand" aria-label={`${first} ${rest} — home`} onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              {getInitials()}
            </span>
            <span className="brand-name">
              {first} {rest}
              <small>Web developer &amp; designer</small>
            </span>
          </Link>

          <nav className="nav-desktop" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${isActive(item.href) ? " is-active" : ""}`}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={(event) => handleNavClick(event, item.href)}
              >
                <span className="nav-dot" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <ThemeToggle />
            <span className="header-cta">
              <Magnetic strength={6}>
                <Link href="/contact" className="btn btn-primary btn-sm" data-cursor="link">
                  Start a project
                  <ArrowUpRight size={14} />
                </Link>
              </Magnetic>
            </span>
            <button
              ref={menuButtonRef}
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span className="menu-btn-lines" aria-hidden="true">
                <span />
                <span />
              </span>
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        open={menuOpen}
        items={ALL_ITEMS}
        activeHref={ALL_ITEMS.find((item) => isActive(item.href))?.href ?? null}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleMobileNavigate}
      />
    </>
  );
}
