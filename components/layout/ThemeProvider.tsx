"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { sceneStore, type VisualTheme } from "@/lib/scene-store";
import { prefersReducedMotion } from "@/lib/device";

type ThemeContextValue = {
  theme: VisualTheme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "theme";

function applyTheme(theme: VisualTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  sceneStore.setTheme(theme);
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private modes; the theme still applies.
  }
}

// The DOM (`data-theme`, set before paint by the inline script in layout.tsx) is
// the source of truth; observing its attribute keeps React in sync without a
// setState-in-effect and lets the View Transition animate the real DOM change.
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getThemeSnapshot(): VisualTheme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): VisualTheme {
  return "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerTheme);
  const busy = useRef(false);

  // Keep the 3D scene's fog and lighting in sync with the active theme.
  useEffect(() => {
    sceneStore.setTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    if (busy.current) return;
    const current: VisualTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const next: VisualTheme = current === "dark" ? "light" : "dark";

    const commit = () => {
      applyTheme(next);
    };

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    if (!doc.startViewTransition || prefersReducedMotion()) {
      commit();
      return;
    }

    busy.current = true;
    const transition = doc.startViewTransition(commit);
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: 560,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // If the transition is skipped the DOM has already been updated.
      })
      .finally(() => {
        window.setTimeout(() => {
          busy.current = false;
        }, 580);
      });
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
