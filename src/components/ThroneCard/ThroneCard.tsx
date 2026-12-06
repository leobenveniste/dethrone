"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Clock, ExternalLink, Sparkles } from "lucide-react";
import type { Contender } from "@/types/dethrone";
import { useGame } from "@/lib/game-store";
import { formatDuration } from "@/lib/format";
import {
  KawaiiBlob,
  KawaiiCrown,
  KawaiiSword,
} from "@/components/KawaiiMascot/KawaiiMascot";

interface ThroneCardProps {
  king: Contender | null;
  onDethrone: (minCentsToWin: number) => void;
}

export function ThroneCard({ king, onDethrone }: ThroneCardProps) {
  const { gameState, mascotMood } = useGame();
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
    <motion.section
      aria-label="Number 1 All-Time Throne"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 20 }}
      className="relative pt-2"
    >
      {/* King Bubble + Sword Dethrone Button Side-by-Side */}
      <div className="flex items-end gap-3">
        {/* Left/Main: The King Character Bubble */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col items-center -mb-5 relative z-10">
            <KawaiiBlob mood={mascotMood} size={68} />
          </div>

          <motion.article
            animate={
              prefersReduced || gameState.is_frozen
                ? undefined
                : { y: [-4, 4, -4] }
            }
            transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
            className={`bubble-3d pt-7 pb-4 px-5 space-y-3 ${
              gameState.is_frozen ? "amber-shimmer" : "bubble-3d-gold"
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <KawaiiCrown size={18} frozen={gameState.is_frozen} />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#78350F]">
                {gameState.is_frozen ? "Immortal King • #1" : "The King • #1"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/u/${king.slug}`}
                  className="block truncate text-lg sm:text-xl font-bold tracking-tight text-[#2B213A] hover:underline"
                >
                  {king.title}
                </Link>
                <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-[#78350F]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>{formatDuration(liveReignSeconds)}</span>
                </p>
              </div>

              <a
                href={king.url}
                target="_blank"
                rel="noopener noreferrer"
                className="kawaii-squish bubble-3d-white inline-flex items-center gap-1 rounded-2xl px-3.5 py-2 text-xs font-bold text-[#2B213A] shrink-0"
              >
                <span>Visit</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.article>
        </div>

        {/* Right: Floating 3D Clay Sword Button Next to the King */}
        <motion.button
          type="button"
          onClick={() => onDethrone(minToDethroneCents)}
          disabled={gameState.is_frozen}
          aria-label={gameState.is_frozen ? "Throne is frozen" : "Dethrone #1"}
          animate={
            prefersReduced || gameState.is_frozen
              ? undefined
              : { y: [3, -4, 3], rotate: [-2, 2, -2] }
          }
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          className="kawaii-squish clay-pink flex flex-col items-center justify-center gap-1 rounded-[26px] px-3.5 py-4 text-xs font-bold text-[#611132] disabled:cursor-not-allowed disabled:opacity-70 shrink-0"
        >
          {gameState.is_frozen ? (
            <>
              <Sparkles className="h-6 w-6" aria-hidden="true" />
              <span>Frozen</span>
            </>
          ) : (
            <>
              <KawaiiSword size={38} />
              <span>Dethrone</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.section>
  );
}
