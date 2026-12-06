"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Crown, Download, Share2, Sparkles } from "lucide-react";
import { useGame } from "@/lib/game-store";
import { KawaiiCrown, KawaiiSword } from "@/components/KawaiiMascot/KawaiiMascot";

export function DethroneCelebrationModal() {
  const { dethroneCelebration, clearDethroneCelebration } = useGame();

  useEffect(() => {
    if (!dethroneCelebration) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearDethroneCelebration();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dethroneCelebration, clearDethroneCelebration]);

  const shareText = dethroneCelebration
    ? encodeURIComponent(
        `I just seized the #1 throne on Dethrone as ${dethroneCelebration.newKingTitle}! 👑⚔️ Can you dethrone me before it freezes forever?`
      )
    : "";

  const shareUrl =
    dethroneCelebration && typeof window !== "undefined"
      ? encodeURIComponent(
          `${window.location.origin}/u/${dethroneCelebration.newKingSlug}`
        )
      : "";

  return (
    <AnimatePresence>
      {dethroneCelebration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dethrone-congrats-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={clearDethroneCelebration}
            className="fixed inset-0 bg-[#2B213A]/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="bubble-3d bubble-3d-gold relative z-10 w-full max-w-sm p-6 text-center space-y-4"
          >
            {/* Animated Sword Fight Duel */}
            <div
              className="relative mx-auto flex h-20 w-44 items-center justify-center"
              aria-hidden="true"
            >
              <motion.div
                initial={{ x: -44, rotate: -35 }}
                animate={{
                  x: [-36, -6, -24, -4, -18],
                  rotate: [-35, 10, -25, 14, -12],
                }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              >
                <KawaiiSword size={56} />
              </motion.div>

              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1.5, 0.9, 1.3, 1],
                  opacity: [0, 1, 0.7, 1, 0.9],
                  rotate: [0, 45, -20, 15, 0],
                }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="absolute text-3xl text-[#EC4899] drop-shadow"
              >
                ✦
              </motion.div>

              <motion.div
                initial={{ x: 44, rotate: 35 }}
                animate={{
                  x: [36, 6, 24, 4, 18],
                  rotate: [35, -10, 25, -14, 12],
                }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
                className="-scale-x-100"
              >
                <KawaiiSword size={56} />
              </motion.div>
            </div>

            <div className="flex justify-center">
              <KawaiiCrown size={38} />
            </div>

            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden="true" />
                <span>New #1 King!</span>
              </p>
              <h2
                id="dethrone-congrats-title"
                className="text-2xl font-bold text-[#2B213A]"
              >
                Congratulations!
              </h2>
              <p className="text-sm font-semibold text-[#5B4B70]">
                <span className="font-bold text-[#2B213A]">
                  {dethroneCelebration.newKingTitle}
                </span>{" "}
                {dethroneCelebration.previousKingTitle
                  ? `dethroned ${dethroneCelebration.previousKingTitle} and seized #1!`
                  : "seized the #1 throne!"}
              </p>
              {dethroneCelebration.royalDecree && (
                <p className="rounded-xl bg-white/80 px-3 py-1.5 text-xs font-bold text-[#78350F]">
                  &ldquo;{dethroneCelebration.royalDecree}&rdquo;
                </p>
              )}
            </div>

            {/* Viral Flex Row: Share to X + Download 9:16 Story */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="kawaii-squish clay-blue inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#0F294A]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flex on X</span>
              </a>

              <a
                href={`/api/story/${encodeURIComponent(dethroneCelebration.newKingSlug)}`}
                download={`dethrone-${dethroneCelebration.newKingSlug}-story.png`}
                className="kawaii-squish clay-lavender-pill inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#3B1E7A]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>9:16 Story</span>
              </a>
            </div>

            <button
              type="button"
              onClick={clearDethroneCelebration}
              className="kawaii-squish clay-pink inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-[#611132]"
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              <span>Long Live the King!</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
