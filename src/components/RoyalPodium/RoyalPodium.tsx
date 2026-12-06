"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Clock, ExternalLink, Heart, Plus, Sparkles, Zap } from "lucide-react";
import type { Contender } from "@/types/dethrone";
import { useGame } from "@/lib/game-store";
import { useI18n } from "@/lib/i18n";
import { formatDuration } from "@/lib/format";
import {
  KawaiiBlob,
  KawaiiCrown,
  KawaiiSword,
  RoyalAdvisorHat,
} from "@/components/KawaiiMascot/KawaiiMascot";

interface RoyalPodiumProps {
  king: Contender | null;
  advisorTwo: Contender | null;
  advisorThree: Contender | null;
  boostedContenderIds: Set<string>;
  onDethrone: (minCentsToWin: number) => void;
  onBoost: (contender: Contender) => void;
}

export function RoyalPodium({
  king,
  advisorTwo,
  advisorThree,
  boostedContenderIds,
  onDethrone,
  onBoost,
}: RoyalPodiumProps) {
  const { gameState, mascotMood, hasCheeredToday, cheerContender } = useGame();
  const { t } = useI18n();
  const prefersReduced = useReducedMotion();
  const [liveReignSeconds, setLiveReignSeconds] = useState<number>(0);

  useEffect(() => {
    if (!king) return;

    const computeReign = () => {
      const currentStint = king.crowned_at
        ? Math.max(0, Math.floor((Date.now() - new Date(king.crowned_at).getTime()) / 1000))
        : 0;
      setLiveReignSeconds(king.total_reign_seconds + currentStint);
    };

    computeReign();
    if (gameState.is_frozen) return;

    const timer = window.setInterval(computeReign, 1000);
    return () => window.clearInterval(timer);
  }, [king, gameState.is_frozen]);

  if (!king) return null;

  const minToDethroneCents = king.total_spent_cents + 100;

  return (
    <section aria-label="Royal Kingdom Podium" className="space-y-4">
      {/* Bigger Puffy 3D Clay Dethrone Button (Above Podium) */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => onDethrone(minToDethroneCents)}
          disabled={gameState.is_frozen}
          className="kawaii-squish clay-pink inline-flex items-center gap-3 rounded-2xl px-8 py-3.5 text-base font-bold text-[#611132] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {gameState.is_frozen ? (
            <>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>{t.throneFrozenForever}</span>
            </>
          ) : (
            <>
              <KawaiiSword size={32} />
              <span>{t.dethroneOne}</span>
            </>
          )}
        </button>
      </div>

      {/* Bigger 2 - 1 - 3 Stepped Bubble Layout */}
      <div className="grid grid-cols-3 items-end gap-2.5 sm:gap-4">
        {/* LEFT: #2 */}
        <div className="flex flex-col items-center pb-3">
          {advisorTwo && (
            <motion.div
              layout
              animate={prefersReduced ? undefined : { y: [-3, 3, -3] }}
              transition={{ duration: 4.1, repeat: Infinity, ease: "easeInOut" }}
              className="flex w-full flex-col items-center gap-1 text-center"
            >
              <RoyalAdvisorHat rank={2} />
              <div className="bubble-3d bubble-3d-berry w-full px-3 py-3.5 space-y-2">
                <div className="flex items-center justify-center gap-1">
                  <span className="rounded-lg bg-white/85 px-2.5 py-0.5 font-mono text-xs font-bold text-[#831843]">
                    #2
                  </span>
                  {boostedContenderIds.has(advisorTwo.id) && (
                    <span
                      title={t.boosted}
                      aria-label={t.boosted}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]"
                    >
                      <Zap className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <Link
                  href={`/u/${advisorTwo.slug}`}
                  className="block truncate text-sm sm:text-base font-bold text-[#2B213A] hover:underline"
                >
                  {advisorTwo.title}
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onBoost(advisorTwo)}
                    disabled={gameState.is_frozen}
                    className="kawaii-squish clay-mint inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-bold text-[#064E3B] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.boost}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cheerContender(advisorTwo.id)}
                    disabled={hasCheeredToday}
                    title={hasCheeredToday ? "Already cheered today" : "Send free Royal Cheer"}
                    aria-label={`Cheer ${advisorTwo.title} (${advisorTwo.cheer_count ?? 0})`}
                    className="kawaii-squish inline-flex items-center gap-1 rounded-xl bg-white/85 px-2 py-2 text-[11px] font-bold text-[#9D174D] disabled:opacity-60"
                  >
                    <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{advisorTwo.cheer_count ?? 0}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* CENTER: #1 The King */}
        <div className="flex flex-col items-center pb-8">
          <motion.div
            animate={
              prefersReduced || gameState.is_frozen
                ? undefined
                : { y: [-4, 4, -4] }
            }
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            className="flex w-full flex-col items-center text-center"
          >
            {/* Royal Decree Speech Bubble */}
            {king.royal_decree && (
              <div className="mb-1.5 max-w-full rounded-2xl bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#2B213A] shadow-sm">
                <p className="truncate">&ldquo;{king.royal_decree}&rdquo;</p>
              </div>
            )}
            <KawaiiBlob mood={mascotMood} size={78} className="-mb-3.5 z-10" />
            <div
              className={`bubble-3d w-full pt-5 pb-4 px-3.5 space-y-2 ${
                gameState.is_frozen ? "amber-shimmer" : "bubble-3d-gold"
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                <KawaiiCrown size={18} frozen={gameState.is_frozen} />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#78350F]">
                  #1 {gameState.is_frozen ? t.immortalBadge : t.kingBadge}
                </span>
              </div>
              <Link
                href={`/u/${king.slug}`}
                className="block truncate text-base sm:text-lg font-bold text-[#2B213A] hover:underline"
              >
                {king.title}
              </Link>
              <p className="inline-flex items-center justify-center gap-1 font-mono text-xs font-semibold tabular-nums text-[#78350F]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatDuration(liveReignSeconds)}</span>
              </p>
              <div className="flex items-center justify-center gap-3">
                <a
                  href={king.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 text-xs font-bold text-[#78350F] underline decoration-2 underline-offset-2 hover:text-[#2B213A]"
                >
                  <span>{t.visit}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => cheerContender(king.id)}
                  disabled={hasCheeredToday}
                  title={hasCheeredToday ? "Already cheered today" : "Send free Royal Cheer"}
                  aria-label={`Cheer ${king.title} (${king.cheer_count ?? 0})`}
                  className="kawaii-squish inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-[#9D174D] disabled:opacity-60"
                >
                  <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{king.cheer_count ?? 0}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: #3 */}
        <div className="flex flex-col items-center pb-0">
          {advisorThree && (
            <motion.div
              layout
              animate={prefersReduced ? undefined : { y: [3, -3, 3] }}
              transition={{
                duration: 4.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.2,
              }}
              className="flex w-full flex-col items-center gap-1 text-center"
            >
              <RoyalAdvisorHat rank={3} />
              <div className="bubble-3d bubble-3d-lavender w-full px-3 py-3.5 space-y-2">
                <div className="flex items-center justify-center gap-1">
                  <span className="rounded-lg bg-white/85 px-2.5 py-0.5 font-mono text-xs font-bold text-[#3B1E7A]">
                    #3
                  </span>
                  {boostedContenderIds.has(advisorThree.id) && (
                    <span
                      title={t.boosted}
                      aria-label={t.boosted}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]"
                    >
                      <Zap className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <Link
                  href={`/u/${advisorThree.slug}`}
                  className="block truncate text-sm sm:text-base font-bold text-[#2B213A] hover:underline"
                >
                  {advisorThree.title}
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onBoost(advisorThree)}
                    disabled={gameState.is_frozen}
                    className="kawaii-squish clay-mint inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-bold text-[#064E3B] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.boost}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cheerContender(advisorThree.id)}
                    disabled={hasCheeredToday}
                    title={hasCheeredToday ? "Already cheered today" : "Send free Royal Cheer"}
                    aria-label={`Cheer ${advisorThree.title} (${advisorThree.cheer_count ?? 0})`}
                    className="kawaii-squish inline-flex items-center gap-1 rounded-xl bg-white/85 px-2 py-2 text-[11px] font-bold text-[#9D174D] disabled:opacity-60"
                  >
                    <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{advisorThree.cheer_count ?? 0}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
