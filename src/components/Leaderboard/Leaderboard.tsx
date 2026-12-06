"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Heart, Plus, Search, Zap } from "lucide-react";
import type { BubbleColor, Contender } from "@/types/dethrone";
import { useGame } from "@/lib/game-store";
import { useI18n } from "@/lib/i18n";
import { useGameTheme } from "@/lib/theme-store";

interface LeaderboardProps {
  boostedContenderIds: Set<string>;
  onBoost: (contender: Contender) => void;
}

const COLOR_MAP: Record<
  BubbleColor,
  { bubble: string; face: string; btn: string }
> = {
  mint: {
    bubble: "clay-mint text-[#064E3B]",
    face: "bg-white/75 text-[#064E3B]",
    btn: "bg-white/85 text-[#064E3B] hover:bg-white",
  },
  lavender: {
    bubble: "bubble-3d-lavender text-[#3B1E7A]",
    face: "bg-white/75 text-[#3B1E7A]",
    btn: "bg-white/85 text-[#3B1E7A] hover:bg-white",
  },
  blue: {
    bubble: "clay-blue text-[#0F294A]",
    face: "bg-white/75 text-[#0F294A]",
    btn: "bg-white/85 text-[#0F294A] hover:bg-white",
  },
  pink: {
    bubble: "bubble-3d-berry text-[#611132]",
    face: "bg-white/75 text-[#611132]",
    btn: "bg-white/85 text-[#611132] hover:bg-white",
  },
  gold: {
    bubble: "bubble-3d-gold text-[#78350F]",
    face: "bg-white/75 text-[#78350F]",
    btn: "bg-white/85 text-[#78350F] hover:bg-white",
  },
};

const COLOR_ORDER: BubbleColor[] = ["mint", "lavender", "blue", "pink", "gold"];

export function Leaderboard({ boostedContenderIds, onBoost }: LeaderboardProps) {
  const { rankedContenders, gameState, hasCheeredToday, cheerContender } = useGame();
  const { t } = useI18n();
  const { theme } = useGameTheme();
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = useState("");

  // Court Commoners (#4 - #100)
  const commonersWithRank = useMemo(() => {
    const withGlobalRank = rankedContenders.map((c, idx) => ({
      contender: c,
      globalRank: idx + 1,
    }));

    const rest = withGlobalRank.slice(3, 100);

    return search.trim()
      ? rest.filter(({ contender }) => {
          const q = search.toLowerCase();
          return (
            contender.title.toLowerCase().includes(q) ||
            (contender.handle ?? "").toLowerCase().includes(q)
          );
        })
      : rest;
  }, [rankedContenders, search]);

  return (
    <section
      aria-label="Court Commoners"
      className="flex min-h-0 flex-1 flex-col gap-2.5 pt-1"
    >
      {/* Header + Search only (no Top/Reign/New filters) */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4B70]">
          {t.courtCommoners}
        </p>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#5B4B70]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label="Search court commoners"
            className="clay-inset w-36 rounded-full py-1 pl-7 pr-3 text-xs font-semibold text-[#2B213A] placeholder:text-[#6E5D84] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          />
        </div>
      </div>

      {/* Colorful Crowd of Smaller Character Bubbles */}
      {commonersWithRank.length === 0 ? (
        <div role="status" className="bubble-3d bubble-3d-white p-5 text-center">
          <p className="text-sm font-bold text-[#2B213A]">{t.noCommoners}</p>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-16">
          <ul
            role="list"
            className="flex flex-wrap items-center justify-center gap-2.5 py-1"
          >
            {commonersWithRank.map(({ contender, globalRank }, idx) => {
              const colorKey =
                contender.bubble_color ?? COLOR_ORDER[idx % COLOR_ORDER.length];
              const palette = COLOR_MAP[colorKey];
              const isBoosted = boostedContenderIds.has(contender.id);

              return (
                <motion.li
                  key={contender.id}
                  layout
                  animate={prefersReduced ? undefined : { y: [-2, 2, -2] }}
                  transition={{
                    layout: { type: "spring", stiffness: 260, damping: 24 },
                    y: {
                      duration: 3.4 + (idx % 4) * 0.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: (idx % 6) * 0.2,
                    },
                  }}
                  className={`bubble-3d ${palette.bubble} flex items-center gap-2 px-3 py-2`}
                >
                  {/* Theme-Aware Mini Character Face */}
                  <div
                    className={`flex h-8 w-8 shrink-0 flex-col items-center justify-center ${
                      theme === "pixel"
                        ? "rounded-none border-2 border-[#1E293B]"
                        : theme === "arcade"
                          ? "rounded-lg border border-current/40 bg-black/40"
                          : "rounded-xl"
                    } ${palette.face} select-none`}
                    aria-hidden="true"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-1 w-1 bg-current ${
                          theme === "pixel" ? "rounded-none" : "rounded-full"
                        }`}
                      />
                      <span
                        className={`h-1 w-1 bg-current ${
                          theme === "pixel" ? "rounded-none" : "rounded-full"
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[9px] font-bold leading-none tabular-nums mt-0.5">
                      #{globalRank}
                    </span>
                  </div>

                  {/* Title + Boosted Lightning Icon Only */}
                  <div className="flex items-center gap-1 min-w-0 max-w-[115px]">
                    <Link
                      href={`/u/${contender.slug}`}
                      className="truncate text-xs font-bold hover:underline"
                    >
                      {contender.title}
                    </Link>
                    {isBoosted && (
                      <span
                        title={t.boosted}
                        aria-label={t.boosted}
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]"
                      >
                        <Zap className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {/* Compact Cheer + Boost Pills */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => cheerContender(contender.id)}
                      disabled={hasCheeredToday}
                      title={hasCheeredToday ? "Already cheered today" : "Send free Royal Cheer"}
                      aria-label={`Cheer ${contender.title} (${contender.cheer_count ?? 0})`}
                      className="kawaii-squish inline-flex items-center gap-0.5 rounded-xl bg-white/80 px-2 py-1 text-[10px] font-bold text-[#9D174D] disabled:opacity-60"
                    >
                      <Heart className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{contender.cheer_count ?? 0}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onBoost(contender)}
                      disabled={gameState.is_frozen}
                      aria-label={`${t.boost} ${contender.title}`}
                      className={`kawaii-squish inline-flex items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-bold shadow-xs disabled:opacity-50 shrink-0 ${palette.btn}`}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>{t.boost}</span>
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
