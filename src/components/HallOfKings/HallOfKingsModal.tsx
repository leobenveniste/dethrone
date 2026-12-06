"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Heart, Trophy, X } from "lucide-react";
import { useGame } from "@/lib/game-store";
import { formatDuration } from "@/lib/format";
import { KawaiiCrown } from "@/components/KawaiiMascot/KawaiiMascot";

interface HallOfKingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function HallOfKingsModal({ open, onClose }: HallOfKingsModalProps) {
  const { rankedContenders } = useGame();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const longestReigns = useMemo(() => {
    return [...rankedContenders]
      .filter((c) => c.total_reign_seconds > 0 || c.crowned_at)
      .sort((a, b) => b.total_reign_seconds - a.total_reign_seconds)
      .slice(0, 5);
  }, [rankedContenders]);

  const mostCheered = useMemo(() => {
    return [...rankedContenders]
      .sort((a, b) => (b.cheer_count ?? 0) - (a.cheer_count ?? 0))
      .slice(0, 5);
  }, [rankedContenders]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hall-of-kings-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B213A]/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="bubble-3d bubble-3d-white relative z-10 w-full max-w-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                <h2 id="hall-of-kings-title" className="text-lg font-bold text-[#2B213A]">
                  Hall of Kings
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Hall of Kings"
                className="kawaii-squish clay-lavender-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-[#2B213A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Longest Reign */}
              <div className="rounded-2xl bg-[#FEF3C7]/60 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                  <KawaiiCrown size={18} />
                  <span>Longest Reign</span>
                </div>
                <ul className="space-y-1.5">
                  {longestReigns.map((c, idx) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/85 px-3 py-2 text-xs"
                    >
                      <Link
                        href={`/u/${c.slug}`}
                        onClick={onClose}
                        className="truncate font-bold text-[#2B213A] hover:underline"
                      >
                        #{idx + 1} {c.title}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold tabular-nums text-[#78350F] shrink-0">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDuration(c.total_reign_seconds)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Most Cheered */}
              <div className="rounded-2xl bg-[#FCE7F3]/65 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9D174D]">
                  <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Most Cheered</span>
                </div>
                <ul className="space-y-1.5">
                  {mostCheered.map((c, idx) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/85 px-3 py-2 text-xs"
                    >
                      <Link
                        href={`/u/${c.slug}`}
                        onClick={onClose}
                        className="truncate font-bold text-[#2B213A] hover:underline"
                      >
                        #{idx + 1} {c.title}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums text-[#9D174D] shrink-0">
                        <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                        {c.cheer_count ?? 0}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
