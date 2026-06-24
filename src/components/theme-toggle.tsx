"use client";

import { Moon, Sun } from "lucide-react";

type ThemeName = "light" | "dark";

const storageKey = "tezaswi-portfolio-theme";

export function ThemeToggle() {
  function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const nextTheme: ThemeName = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(storageKey, nextTheme);
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle color theme">
      <Sun className="theme-toggle-sun" aria-hidden="true" size={17} />
      <Moon className="theme-toggle-moon" aria-hidden="true" size={17} />
    </button>
  );
}