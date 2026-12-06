"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart, Share2, X } from "lucide-react";
import { GameProvider, useGame } from "@/lib/game-store";
import { useI18n } from "@/lib/i18n";
import { FloatingBackdrop } from "@/components/KawaiiMascot/KawaiiMascot";
import { PulseBar } from "@/components/PulseBar/PulseBar";
import { RoyalPodium } from "@/components/RoyalPodium/RoyalPodium";
import { UsurpationTicker } from "@/components/UsurpationTicker/UsurpationTicker";
import { Leaderboard } from "@/components/Leaderboard/Leaderboard";
import { BidModal, type BidModalConfig } from "@/components/BidModal/BidModal";
import { DethroneCelebrationModal } from "@/components/DethroneCelebration/DethroneCelebrationModal";
import { HallOfKingsModal } from "@/components/HallOfKings/HallOfKingsModal";
import { DemoControls } from "@/components/DemoControls/DemoControls";

function DethroneBoard() {
  const { king, rankedContenders, bids, lastCheered, clearCheerPrompt } = useGame();
  const { t } = useI18n();
  const prefersReduced = useReducedMotion();
  const [modalConfig, setModalConfig] = useState<BidModalConfig>({ open: false });
  const [hallOpen, setHallOpen] = useState(false);

  const advisorTwo = rankedContenders[1] ?? null;
  const advisorThree = rankedContenders[2] ?? null;

  const boostedContenderIds = useMemo(() => {
    const ids = new Set<string>();
    for (const bid of bids) {
      if (bid.is_boost) {
        ids.add(bid.contender_id);
      }
    }
    return ids;
  }, [bids]);

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      <FloatingBackdrop />
      <PulseBar
        onOpenBidModal={() => setModalConfig({ open: true, mode: "new" })}
        onOpenHallModal={() => setHallOpen(true)}
      />

      <main className="flex min-h-0 w-full flex-1 flex-col pt-1 pb-2 gap-4">
        {/* Fixed Top Half: Centered 3D Display Title + 2-1-3 Royal Podium */}
        <div className="mx-auto w-full max-w-2xl shrink-0 px-4 space-y-2">
          <div className="text-center py-3 sm:py-4">
            <motion.h1
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={
                prefersReduced
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 1, y: [-3, 3, -3], scale: 1 }
              }
              transition={{
                opacity: { duration: 0.35 },
                scale: { type: "spring", stiffness: 220, damping: 18 },
                y: { duration: 4.6, repeat: Infinity, ease: "easeInOut" },
              }}
              className="text-3d-kingdom text-4xl font-bold uppercase tracking-wide sm:text-6xl"
            >
              {t.heroTitle}
            </motion.h1>
          </div>

          <RoyalPodium
            king={king}
            advisorTwo={advisorTwo}
            advisorThree={advisorThree}
            boostedContenderIds={boostedContenderIds}
            onDethrone={(minCents) =>
              setModalConfig({
                open: true,
                mode: "new",
                presetAmountCents: minCents,
              })
            }
            onBoost={(contender) =>
              setModalConfig({
                open: true,
                mode: "boost",
                contender,
              })
            }
          />
        </div>

        {/* Full-Width Court Commoners (#4+) Crowd */}
        <div className="flex min-h-0 w-full flex-1 flex-col px-4 sm:px-8">
          <Leaderboard
            boostedContenderIds={boostedContenderIds}
            onBoost={(contender) =>
              setModalConfig({
                open: true,
                mode: "boost",
                contender,
              })
            }
          />
        </div>
      </main>

      {/* Rally Allies Prompt after Free Daily Royal Cheer */}
      <AnimatePresence>
        {lastCheered && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-16 left-1/2 -translate-x-1/2 z-40 w-full max-w-sm px-4"
          >
            <div className="bubble-3d bubble-3d-berry flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-[#611132]">
              <div className="flex items-center gap-1.5 min-w-0">
                <Heart className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Cheered {lastCheered.title}! Rally allies:
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href={`/u/${lastCheered.slug}`}
                  className="kawaii-squish inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#611132]"
                >
                  <Share2 className="h-3 w-3" aria-hidden="true" />
                  <span>Share</span>
                </Link>
                <button
                  type="button"
                  onClick={clearCheerPrompt}
                  aria-label="Dismiss cheer prompt"
                  className="rounded-full p-1 hover:bg-white/50"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Bottom Usurpation / Boost Banner */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 mx-auto max-w-md px-4">
        <div className="pointer-events-auto">
          <UsurpationTicker />
        </div>
      </div>

      <BidModal
        config={modalConfig}
        onClose={() => setModalConfig({ open: false })}
      />

      <HallOfKingsModal open={hallOpen} onClose={() => setHallOpen(false)} />

      <DethroneCelebrationModal />

      <DemoControls />
    </div>
  );
}

export default function HomePage() {
  return (
    <GameProvider>
      <DethroneBoard />
    </GameProvider>
  );
}
