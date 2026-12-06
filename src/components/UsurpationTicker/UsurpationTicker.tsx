"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Flame, Sparkles } from "lucide-react";
import { useGame } from "@/lib/game-store";
import { useI18n } from "@/lib/i18n";
import { formatRelativeTime } from "@/lib/format";

export function UsurpationTicker() {
  const { bids } = useGame();
  const { t } = useI18n();
  const [nowMs, setNowMs] = useState<number | undefined>(undefined);

  useEffect(() => {
    const immediate = window.setTimeout(() => setNowMs(Date.now()), 0);
    const timer = window.setInterval(() => setNowMs(Date.now()), 10000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, []);

  const latestBid = bids[0];
  if (!latestBid) return null;

  return (
    <section aria-label="Live Usurpation Feed" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div
          key={latestBid.id}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className={`bubble-3d flex items-center gap-2.5 px-4 py-2.5 text-xs ${
            latestBid.caused_dethrone
              ? "bubble-3d-berry text-[#611132]"
              : "bubble-3d-white text-[#2B213A]"
          }`}
        >
          {latestBid.caused_dethrone ? (
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#BE185D]" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
          )}
          <p className="truncate font-semibold">
            <span className="font-mono tabular-nums opacity-75">
              {formatRelativeTime(latestBid.created_at, nowMs)}:
            </span>{" "}
            <Link href={`/u/${latestBid.contender_slug}`} className="font-bold hover:underline">
              {latestBid.contender_handle || latestBid.contender_title}
            </Link>{" "}
            {latestBid.caused_dethrone
              ? `${t.tickerDethroned} ${latestBid.previous_king_title ?? "#1"}!`
              : latestBid.is_boost
                ? t.tickerBoosted
                : t.tickerJoined}
          </p>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
