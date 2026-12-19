"use client";

import { useCallback } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/Icons";
import { useTheme } from "./ThemeProvider";

type ThemeToggleProps = {
  className?: string;
};

/**
 * Theme control labelled "Lights on / Lights off".
 * Dark theme = Lights on (thumb over the sun), light theme = Lights off.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const lightsOn = theme === "dark";

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    },
    [toggleTheme],
  );

  return (
    <button
      type="button"
      role="switch"
      aria-checked={lightsOn}
      aria-label={lightsOn ? "Lights on — switch to lights off" : "Lights off — switch to lights on"}
      title={lightsOn ? "Lights on" : "Lights off"}
      className={className ? `theme-toggle ${className}` : "theme-toggle"}
      onClick={handleClick}
      data-cursor="link"
    >
      <span className="theme-toggle-label" aria-hidden="true">
        {lightsOn ? "Lights on" : "Lights off"}
      </span>
      <span className="theme-toggle-track" aria-hidden="true">
        <span className="theme-toggle-thumb" />
        <span className="theme-toggle-icon" data-icon="moon">
          <MoonIcon />
        </span>
        <span className="theme-toggle-icon" data-icon="sun">
          <SunIcon />
        </span>
      </span>
    </button>
  );
}
