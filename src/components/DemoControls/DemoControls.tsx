"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Snowflake, Sparkles, Swords, ChevronUp } from "lucide-react";
import { useGame } from "@/lib/game-store";

export function DemoControls() {
  const { isDemoMode, gameState, simulateRivalDethrone, toggleFreezePreview, resetDemo } =
    useGame();
  const [open, setOpen] = useState(false);

  if (!isDemoMode) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="w-64 rounded-3xl border-2 border-[#C4B5FD] bg-white p-4 shadow-lg space-y-2"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
              Demo Mode Sandbox
            </p>
            <p className="text-xs text-[#5B4B70]">
              Test kawaii reactions, rank overtakes, and the $1M Digital Amber freeze.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={simulateRivalDethrone}
                disabled={gameState.is_frozen}
                className="kawaii-squish flex w-full items-center gap-2 rounded-2xl bg-[#FCE7F3] px-3 py-2 text-xs font-bold text-[#9D174D] hover:bg-[#FBCFE8] disabled:opacity-50"
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simulate Rival Dethrone</span>
              </button>

              <button
                type="button"
                onClick={toggleFreezePreview}
                className="kawaii-squish flex w-full items-center gap-2 rounded-2xl bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A]"
              >
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {gameState.is_frozen
                    ? "Unfreeze Preview"
                    : "Preview $1M Amber Freeze"}
                </span>
              </button>

              <button
                type="button"
                onClick={resetDemo}
                className="kawaii-squish flex w-full items-center gap-2 rounded-2xl border border-[#EDE2F7] bg-white px-3 py-2 text-xs font-bold text-[#5B4B70] hover:text-[#2B213A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="kawaii-squish inline-flex items-center gap-1.5 rounded-full border-2 border-[#C4B5FD] bg-white px-3.5 py-2 text-xs font-bold text-[#5B21B6] shadow-md"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden="true" />
        <span>Demo Mode</span>
        <ChevronUp
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
