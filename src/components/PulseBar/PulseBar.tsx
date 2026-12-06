"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Plus, Snowflake, Trophy } from "lucide-react";
import { useGame } from "@/lib/game-store";
import { LOCALES, useI18n } from "@/lib/i18n";
import { GAME_THEMES, useGameTheme } from "@/lib/theme-store";
import { KawaiiCrown } from "@/components/KawaiiMascot/KawaiiMascot";

interface PulseBarProps {
  onOpenBidModal: () => void;
  onOpenHallModal: () => void;
}

export function PulseBar({ onOpenBidModal, onOpenHallModal }: PulseBarProps) {
  const { gameState } = useGame();
  const { locale, setLocale, t } = useI18n();
  const { theme, setTheme } = useGameTheme();
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLocale = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    return () => window.removeEventListener("mousedown", onOutside);
  }, [langOpen]);

  const progressPct = Math.min(
    100,
    (gameState.total_pot_cents / gameState.target_pot_cents) * 100
  );
  const isOvertime =
    !gameState.is_frozen &&
    Boolean(gameState.overtime_ends_at) &&
    gameState.total_pot_cents >= 99500000;

  return (
    <header className="relative z-40 w-full shrink-0 bg-transparent">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
        {/* Left: Big Crown on top of DETHRONE wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex flex-col items-center -space-y-1.5">
            <KawaiiCrown size={34} frozen={gameState.is_frozen} />
            <span className="text-xs sm:text-sm font-bold tracking-wider">
              DETHRONE
            </span>
          </div>
          {gameState.is_frozen && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
              <Snowflake className="h-3 w-3" aria-hidden="true" />
              {t.frozen}
            </span>
          )}
        </div>

        {/* Center-Left: 4-Style Game UI Switcher */}
        <div
          role="group"
          aria-label="Compare game UI styles"
          className="hidden md:inline-flex items-center gap-1 rounded-full bg-white/60 backdrop-blur-sm p-1 shadow-xs"
        >
          {GAME_THEMES.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`kawaii-squish inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? "clay-blue text-[#0F294A]"
                    : "text-[#5B4B70] hover:text-[#2B213A]"
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center: Secret Global Progress Bar (no dollar amount shown) */}
        <div className="hidden sm:flex flex-1 max-w-xs flex-col gap-1">
          <div className="flex items-center justify-end text-xs font-semibold text-[#065F46]">
            <span className="tabular-nums">
              {isOvertime ? `⏱️ ${t.overtime}` : `${progressPct.toFixed(2)}% ${t.frozenPct}`}
            </span>
          </div>
          <div
            className="clay-inset h-3 w-full overflow-hidden rounded-full p-0.5"
            role="progressbar"
            aria-valuenow={Math.round(progressPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progress toward $1,000,000 Digital Amber freeze"
          >
            <motion.div
              className={`h-full rounded-full ${
                gameState.is_frozen
                  ? "bg-[#F59E0B]"
                  : "bg-gradient-to-r from-[#5DA9FA] via-[#87C7FF] to-[#F79FB5]"
              }`}
              initial={false}
              animate={{ width: `${Math.max(3, progressPct)}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        </div>

        {/* Right: Hall + Flag Language Selector + Enter/Bid CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHallModal}
            aria-label="Open Hall of Kings"
            className="kawaii-squish clay-lavender-pill inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-[#2B213A]"
          >
            <Trophy className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
            <span className="hidden sm:inline">Hall</span>
          </button>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label="Select language"
              aria-expanded={langOpen}
              className="kawaii-squish clay-lavender-pill inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold text-[#2B213A]"
            >
              <img
                src={`https://flagcdn.com/w40/${currentLocale.countryCode}.png`}
                srcSet={`https://flagcdn.com/w80/${currentLocale.countryCode}.png 2x`}
                width={20}
                height={14}
                alt={currentLocale.label}
                className="h-3.5 w-5 rounded-[3px] object-cover shadow-xs"
              />
              <span className="uppercase">{currentLocale.code}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${langOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  role="menu"
                  aria-label="Language options"
                  className="bubble-3d bubble-3d-white absolute right-0 mt-2 w-44 p-2 z-50 space-y-1"
                >
                  {LOCALES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setLocale(item.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                        item.code === locale
                          ? "clay-blue text-[#0F294A]"
                          : "hover:bg-[#F6F0FF]"
                      }`}
                    >
                      <img
                        src={`https://flagcdn.com/w40/${item.countryCode}.png`}
                        srcSet={`https://flagcdn.com/w80/${item.countryCode}.png 2x`}
                        width={20}
                        height={14}
                        alt=""
                        aria-hidden="true"
                        className="h-3.5 w-5 rounded-[3px] object-cover shadow-xs"
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onOpenBidModal}
            disabled={gameState.is_frozen}
            className="kawaii-squish clay-blue inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0F294A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{gameState.is_frozen ? t.locked : t.enterBid}</span>
          </button>
        </div>
      </div>

      {/* Mobile Theme Switcher + Progress */}
      <div className="flex md:hidden flex-col gap-1.5 px-4 pb-2">
        <div className="flex items-center justify-center gap-1">
          {GAME_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTheme(item.id)}
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                theme === item.id
                  ? "clay-blue text-[#0F294A]"
                  : "bg-white/60 text-[#5B4B70]"
              }`}
            >
              {item.emoji} {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
