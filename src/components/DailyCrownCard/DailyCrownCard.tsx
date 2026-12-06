"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Crown, Timer } from "lucide-react";
import type { Contender } from "@/types/dethrone";
import { useGame } from "@/lib/game-store";
import { formatDuration } from "@/lib/format";

interface DailyCrownCardProps {
  dailyKing: Contender | null;
  onClaimDaily: (minCentsToWin: number) => void;
}

export function DailyCrownCard({ dailyKing, onClaimDaily }: DailyCrownCardProps) {
  const { gameState } = useGame();
  const prefersReduced = useReducedMotion();
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(gameState.daily_reset_at).getTime();
      setSecondsLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [gameState.daily_reset_at]);

  const minDailyCents = dailyKing ? dailyKing.daily_spent_cents + 100 : 100;

  return (
    <motion.section
      aria-label="24-Hour Daily Crown"
      initial={{ opacity: 0, y: 10 }}
      animate={
        prefersReduced
          ? { opacity: 1, y: 0 }
          : { opacity: 1, y: [-3, 3, -3] }
      }
      transition={{
        opacity: { duration: 0.25 },
        y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 },
      }}
      className="bubble-3d bubble-3d-lavender px-5 py-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#3B1E7A]">
            <Crown className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
            <span>DAILY CROWN</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold tabular-nums text-[#5B4B70]">
              <Timer className="h-3 w-3" aria-hidden="true" />
              {formatDuration(secondsLeft)}
            </span>
          </div>
          {dailyKing ? (
            <p className="truncate text-sm font-bold text-[#2B213A]">
              <Link href={`/u/${dailyKing.slug}`} className="hover:underline">
                {dailyKing.title}
              </Link>
            </p>
          ) : (
            <p className="text-xs font-semibold text-[#5B4B70]">
              Fresh cycle — claim today&apos;s crown!
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onClaimDaily(minDailyCents)}
          disabled={gameState.is_frozen}
          className="kawaii-squish clay-blue inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold text-[#0F294A] disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
        >
          <span>Claim</span>
        </button>
      </div>
    </motion.section>
  );
}
