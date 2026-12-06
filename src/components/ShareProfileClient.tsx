"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Plus,
  Share2,
} from "lucide-react";
import { GameProvider, useGame } from "@/lib/game-store";
import { formatDuration } from "@/lib/format";
import {
  ContenderAvatar,
  FloatingBackdrop,
  KawaiiCrown,
} from "@/components/KawaiiMascot/KawaiiMascot";
import { BidModal, type BidModalConfig } from "@/components/BidModal/BidModal";

function ShareProfileInner({ slug }: { slug: string }) {
  const { rankedContenders, gameState } = useGame();
  const [modalConfig, setModalConfig] = useState<BidModalConfig>({ open: false });
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");
  const [liveReignSeconds, setLiveReignSeconds] = useState<number>(0);

  const entry = useMemo(() => {
    const idx = rankedContenders.findIndex((c) => c.slug === slug);
    if (idx === -1) return null;
    return { contender: rankedContenders[idx], rank: idx + 1 };
  }, [rankedContenders, slug]);

  useEffect(() => {
    const t = window.setTimeout(() => setCurrentUrl(window.location.href), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!entry) return;
    const { contender } = entry;
    const computeReign = () => {
      const currentStint = contender.crowned_at
        ? Math.max(
            0,
            Math.floor((Date.now() - new Date(contender.crowned_at).getTime()) / 1000)
          )
        : 0;
      setLiveReignSeconds(contender.total_reign_seconds + currentStint);
    };
    const immediate = window.setTimeout(computeReign, 0);
    if (gameState.is_frozen || !contender.crowned_at) {
      return () => window.clearTimeout(immediate);
    }
    const timer = window.setInterval(computeReign, 1000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, [entry, gameState.is_frozen]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (!entry) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <FloatingBackdrop />
        <KawaiiCrown size={56} />
        <h1 className="text-2xl font-bold text-[#2B213A]">Contender Not Found</h1>
        <p className="text-sm text-[#5B4B70]">
          This contender hasn&apos;t entered the throne room yet.
        </p>
        <Link
          href="/"
          className="kawaii-squish inline-flex items-center gap-2 rounded-full bg-[#2B213A] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Leaderboard</span>
        </Link>
      </div>
    );
  }

  const { contender, rank } = entry;
  const shareText = encodeURIComponent(
    `${contender.title} is Rank #${rank} on Dethrone! Help boost us to #1 before the $1M freeze:`
  );
  const shareUrl = currentUrl ? encodeURIComponent(currentUrl) : "";

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBackdrop />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 space-y-6">
        <Link
          href="/"
          className="kawaii-squish inline-flex items-center gap-1.5 rounded-full border border-[#EDE2F7] bg-white px-4 py-2 text-xs font-bold text-[#5B4B70] hover:text-[#2B213A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Live Board</span>
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          className="rounded-3xl border-2 border-[#FCD34D] bg-white p-6 shadow-[0_16px_40px_-16px_rgba(245,158,11,0.22)] space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#FCD34D] px-3 py-1 font-mono text-xs font-bold text-[#92400E]">
              <KawaiiCrown size={18} frozen={gameState.is_frozen} />
              <span>CURRENT RANK #{rank}</span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#F6F0FF] px-3 py-1 text-xs font-bold text-[#5B21B6]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Peak Rank #{contender.peak_rank}</span>
            </span>
          </div>

          <div className="flex items-start gap-4">
            <ContenderAvatar
              title={contender.title}
              imageUrl={contender.image_url}
              size="lg"
            />
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[#2B213A]">{contender.title}</h1>
              {contender.handle && (
                <p className="text-xs font-semibold text-[#5B4B70]">{contender.handle}</p>
              )}
              {contender.tagline && (
                <p className="text-sm text-[#5B4B70] leading-relaxed">
                  {contender.tagline}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#FCD34D]/60 bg-[#FEF3C7]/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                Current Position
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#2B213A]">
                Rank #{rank}
              </p>
            </div>

            <div className="rounded-2xl border border-[#EDE2F7] bg-[#F6F0FF]/70 p-4">
              <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#5B4B70]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Total Time at #1</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#2B213A]">
                {formatDuration(liveReignSeconds || contender.total_reign_seconds)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() =>
                setModalConfig({ open: true, mode: "boost", contender })
              }
              disabled={gameState.is_frozen}
              className="kawaii-squish flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#6EE7B7] bg-[#D1FAE5] px-5 py-3.5 text-sm font-bold text-[#065F46] hover:bg-[#A7F3D0] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Boost This Contender</span>
            </button>

            <a
              href={contender.url}
              target="_blank"
              rel="noopener noreferrer"
              className="kawaii-squish inline-flex items-center justify-center gap-2 rounded-2xl border border-[#EDE2F7] bg-white px-5 py-3.5 text-sm font-bold text-[#2B213A] hover:border-[#F9A8D4]"
            >
              <span>Visit Site</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Share Row */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#EDE2F7] pt-4">
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="kawaii-squish inline-flex items-center gap-1.5 rounded-full bg-[#2B213A] px-4 py-2 text-xs font-bold text-white"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share to X</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="kawaii-squish inline-flex items-center gap-1.5 rounded-full border border-[#EDE2F7] bg-[#F6F0FF] px-4 py-2 text-xs font-bold text-[#2B213A]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </motion.article>
      </main>

      <BidModal
        config={modalConfig}
        onClose={() => setModalConfig({ open: false })}
      />
    </div>
  );
}

export function ShareProfileClient({ slug }: { slug: string }) {
  return (
    <GameProvider>
      <ShareProfileInner slug={slug} />
    </GameProvider>
  );
}
