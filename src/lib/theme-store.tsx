"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type GameTheme = "clay" | "pixel" | "arcade" | "tabletop";

export const GAME_THEMES: { id: GameTheme; label: string; emoji: string }[] = [
  { id: "clay", label: "Clay", emoji: "🫧" },
  { id: "pixel", label: "Pixel", emoji: "👾" },
  { id: "arcade", label: "Arcade", emoji: "🕹️" },
  { id: "tabletop", label: "Tabletop", emoji: "🎲" },
];

const THEME_STORAGE_KEY = "dethrone_game_theme_v1";

interface ThemeContextValue {
  theme: GameTheme;
  setTheme: (next: GameTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<GameTheme>("clay");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as GameTheme | null;
        if (saved && ["clay", "pixel", "arcade", "tabletop"].includes(saved)) {
          setThemeState(saved);
          document.documentElement.setAttribute("data-game-theme", saved);
          return;
        }
      } catch {
        // Ignore storage errors
      }
      document.documentElement.setAttribute("data-game-theme", "clay");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setTheme = useCallback((next: GameTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-game-theme", next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useGameTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return { theme: "clay", setTheme: () => {} };
  }
  return ctx;
}
