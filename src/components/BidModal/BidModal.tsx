"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Sparkles,
  Swords,
  UploadCloud,
  X,
} from "lucide-react";
import type { BubbleColor, Contender } from "@/types/dethrone";
import { useGame } from "@/lib/game-store";
import { useI18n } from "@/lib/i18n";
import { formatUsd } from "@/lib/format";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
} from "@/lib/moderation";
import { paymentAdapter } from "@/lib/payments/adapter";
import { ContenderAvatar, KawaiiCrown } from "@/components/KawaiiMascot/KawaiiMascot";

export type BidModalConfig =
  | { open: false }
  | { open: true; mode: "new"; presetAmountCents?: number }
  | { open: true; mode: "boost"; contender: Contender };

interface BidModalProps {
  config: BidModalConfig;
  onClose: () => void;
}

type SocialPlatform = "instagram" | "x" | "facebook";

const BUBBLE_COLOR_OPTIONS: { id: BubbleColor; label: string; swatchClass: string }[] = [
  { id: "mint", label: "Mint", swatchClass: "clay-mint" },
  { id: "lavender", label: "Lavender", swatchClass: "clay-lavender-pill" },
  { id: "blue", label: "Sky", swatchClass: "clay-blue" },
  { id: "pink", label: "Blush", swatchClass: "clay-pink" },
  { id: "gold", label: "Honey", swatchClass: "bubble-3d-gold" },
];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "instagram") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="#E1306C" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="4" stroke="#E1306C" strokeWidth="2.2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="#E1306C" />
      </svg>
    );
  }
  if (platform === "x") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#2B213A" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

const SOCIAL_PLACEHOLDERS: Record<SocialPlatform, string> = {
  instagram: "https://instagram.com/yourname",
  x: "https://x.com/yourname",
  facebook: "https://facebook.com/yourname",
};

export function BidModal({ config, onClose }: BidModalProps) {
  const {
    king,
    rankedContenders,
    isDemoMode,
    submitNewContender,
    boostContender,
  } = useGame();
  const { t } = useI18n();

  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [url, setUrl] = useState("https://");
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatform>("instagram");
  const [socialUrl, setSocialUrl] = useState("");
  const [bubbleColor, setBubbleColor] = useState<BubbleColor>("mint");
  const [royalDecree, setRoyalDecree] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{ mime?: string; bytes?: number }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [amountDollars, setAmountDollars] = useState<string>("25");

  const [errors, setErrors] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const isOpen = config.open;
  const mode = config.open ? config.mode : "new";
  const targetContender = config.open && config.mode === "boost" ? config.contender : null;

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setStep(1);
      setErrors([]);
      setGatewayNotice(null);

      if (config.open && config.mode === "new") {
        const preset = config.presetAmountCents
          ? Math.ceil(config.presetAmountCents / 100)
          : 25;
        setAmountDollars(String(preset));
      } else if (config.open && config.mode === "boost") {
        setAmountDollars("25");
      }

      closeBtnRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const amountCents = useMemo(() => {
    const parsed = Number(amountDollars);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.round(parsed * 100);
  }, [amountDollars]);

  const minToDethroneCents = useMemo(() => {
    if (!king) return 100;
    if (targetContender) {
      return Math.max(100, king.total_spent_cents - targetContender.total_spent_cents + 100);
    }
    return king.total_spent_cents + 100;
  }, [king, targetContender]);

  const predictedRank = useMemo(() => {
    if (amountCents < 100) return rankedContenders.length + 1;
    const projectedTotal = (targetContender?.total_spent_cents ?? 0) + amountCents;
    const others = rankedContenders.filter((c) => c.id !== targetContender?.id);
    const higherCount = others.filter((c) => c.total_spent_cents >= projectedTotal).length;
    return higherCount + 1;
  }, [amountCents, rankedContenders, targetContender]);

  const processImageFile = (file: File) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      setErrors(["Logo must be a PNG, JPG, or WebP image."]);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors(["Logo image must be 2MB or smaller."]);
      return;
    }
    setErrors([]);
    setImageMeta({ mime: file.type, bytes: file.size });
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  };

  const normalizedSocialHandle = useMemo(() => {
    const trimmed = socialUrl.trim();
    if (!trimmed) return "";
    return `${socialPlatform}:${trimmed}`;
  }, [socialPlatform, socialUrl]);

  const handleContinueToReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    if (amountCents < 100) {
      setErrors(["Minimum bid is $1.00 USD."]);
      return;
    }

    if (mode === "new") {
      if (!email.trim() || !email.includes("@")) {
        setErrors(["Please enter a valid email for dethrone alerts."]);
        return;
      }

      setIsChecking(true);
      try {
        const res = await fetch("/api/moderate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            tagline,
            url,
            handle: normalizedSocialHandle,
            imageMime: imageMeta.mime,
            imageBytes: imageMeta.bytes,
          }),
        });
        const mod = await res.json();
        if (!mod.allowed) {
          setErrors(mod.reasons ?? ["Submission did not pass safety checks."]);
          setIsChecking(false);
          return;
        }
      } catch {
        setErrors(["Could not reach moderation check. Please try again."]);
        setIsChecking(false);
        return;
      }
      setIsChecking(false);
    }

    const checkout = await paymentAdapter.createCheckoutSession({
      mode,
      contenderId: targetContender?.id,
      amountCents,
      title: targetContender?.title ?? title,
      slug: targetContender?.slug,
    });

    if (checkout.status === "redirect" && checkout.checkoutUrl) {
      window.location.href = checkout.checkoutUrl;
      return;
    }

    setGatewayNotice(checkout.message);
    setStep(2);
  };

  const handleSimulateDemoPayment = () => {
    if (mode === "boost" && targetContender) {
      const outcome = boostContender(targetContender.id, amountCents);
      if (outcome.ok) onClose();
      else setErrors([outcome.reason ?? "Could not process boost."]);
      return;
    }

    const outcome = submitNewContender({
      title,
      tagline,
      url,
      handle: socialUrl.trim(),
      bubble_color: bubbleColor,
      royal_decree: royalDecree.trim() || undefined,
      owner_email: email,
      image_url: imageUrl,
      amount_cents: amountCents,
    });
    if (outcome.ok) onClose();
    else setErrors([outcome.reason ?? "Could not submit contender."]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bid-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B213A]/45 backdrop-blur-sm"
          />

          {/* Compact Non-Scrolling Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="bubble-3d bubble-3d-white relative z-10 w-full max-w-xl p-4 sm:p-5"
          >
            {/* Header + Step Pills in One Compact Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <KawaiiCrown size={24} />
                <h2
                  id="bid-modal-title"
                  className="truncate text-base sm:text-lg font-bold text-[#2B213A]"
                >
                  {mode === "boost"
                    ? `${t.modalTitleBoost} ${targetContender?.title}`
                    : t.modalTitleNew}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex rounded-full bg-[#F6F0FF] px-2.5 py-1 text-[11px] font-bold text-[#5B21B6]">
                  {step}/2
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="kawaii-squish clay-lavender-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-[#2B213A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {errors.length > 0 && (
              <div
                role="alert"
                className="mt-2.5 rounded-xl border border-[#F9A8D4] bg-[#FCE7F3] px-3 py-2 text-xs font-semibold text-[#9D174D]"
              >
                {errors.map((err, i) => (
                  <p key={i} className="flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleContinueToReview} className="mt-3 space-y-2.5">
                {mode === "boost" && targetContender ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F6F0FF] p-3">
                    <ContenderAvatar
                      title={targetContender.title}
                      imageUrl={targetContender.image_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#2B213A]">
                        {targetContender.title}
                      </p>
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#5B4B70]">
                        Current Stack: {formatUsd(targetContender.total_spent_cents)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* Top Grid: Drag & Drop Logo Zone + Title & Color Picker */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                      {/* Left 5 cols: Drag & Drop Upload */}
                      <label
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`sm:col-span-5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed p-3 text-center transition-colors ${
                          isDragging
                            ? "border-[#EC4899] bg-[#FCE7F3]/50"
                            : "border-[#C4B5FD] bg-[#F6F0FF]/60 hover:border-[#EC4899]"
                        }`}
                      >
                        {imageUrl ? (
                          <div className="flex flex-col items-center gap-1">
                            <ContenderAvatar
                              title={title || "D"}
                              imageUrl={imageUrl}
                              size="md"
                            />
                            <span className="text-[11px] font-bold text-[#9D174D]">
                              Click/drop to change
                            </span>
                          </div>
                        ) : (
                          <>
                            <UploadCloud
                              className="h-6 w-6 text-[#EC4899]"
                              aria-hidden="true"
                            />
                            <p className="text-[11px] font-bold text-[#2B213A] leading-tight">
                              Drop logo or{" "}
                              <span className="text-[#9D174D] underline">browse</span>
                            </p>
                            <p className="text-[10px] text-[#5B4B70]">
                              PNG/JPG/WebP • 2MB
                            </p>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImagePick}
                          className="sr-only"
                        />
                      </label>

                      {/* Right 7 cols: Title + Tagline + Color Picker */}
                      <div className="sm:col-span-7 space-y-2">
                        <div>
                          <label htmlFor="c-title" className="block text-[11px] font-bold text-[#2B213A]">
                            {t.fieldTitle}{" "}
                            <span className="text-[#5B4B70]">({title.length}/60)</span>
                          </label>
                          <input
                            id="c-title"
                            required
                            maxLength={60}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. MochiCloud"
                            className="clay-inset mt-0.5 w-full rounded-xl px-3 py-1.5 text-sm text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                          />
                        </div>

                      <div>
                        <label htmlFor="c-tagline" className="block text-[11px] font-bold text-[#2B213A]">
                          Royal Decree / Taunt{" "}
                          <span className="text-[#5B4B70]">({royalDecree.length}/80)</span>
                        </label>
                        <input
                          id="c-tagline"
                          maxLength={80}
                          value={royalDecree}
                          onChange={(e) => {
                            setRoyalDecree(e.target.value);
                            setTagline(e.target.value);
                          }}
                          placeholder="Catch me if you can! 👑"
                          className="clay-inset mt-0.5 w-full rounded-xl px-3 py-1.5 text-sm text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                        />
                      </div>
                      </div>
                    </div>

                    {/* Middle Grid: Website URL + Owner Email */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="c-url" className="block text-[11px] font-bold text-[#2B213A]">
                          {t.fieldUrl}
                        </label>
                        <input
                          id="c-url"
                          type="url"
                          required
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          placeholder="https://yoursite.com"
                          className="clay-inset mt-0.5 w-full rounded-xl px-3 py-1.5 text-sm text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                        />
                      </div>

                      <div>
                        <label htmlFor="c-email" className="block text-[11px] font-bold text-[#2B213A]">
                          {t.fieldEmail}
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="clay-inset mt-0.5 w-full rounded-xl px-3 py-1.5 text-sm text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                        />
                      </div>
                    </div>

                    {/* Social URL + Bubble Color Row */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 items-end">
                      <div className="sm:col-span-7">
                        <label htmlFor="c-social" className="block text-[11px] font-bold text-[#2B213A]">
                          Social Profile URL (Optional)
                        </label>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <div className="clay-inset flex items-center gap-1 rounded-xl px-2.5 py-1.5">
                            <SocialIcon platform={socialPlatform} />
                            <select
                              aria-label="Select social network"
                              value={socialPlatform}
                              onChange={(e) =>
                                setSocialPlatform(e.target.value as SocialPlatform)
                              }
                              className="cursor-pointer bg-transparent text-xs font-bold text-[#2B213A] focus:outline-none"
                            >
                              <option value="instagram">IG</option>
                              <option value="x">X</option>
                              <option value="facebook">FB</option>
                            </select>
                          </div>

                          <input
                            id="c-social"
                            type="url"
                            value={socialUrl}
                            onChange={(e) => setSocialUrl(e.target.value)}
                            placeholder={SOCIAL_PLACEHOLDERS[socialPlatform]}
                            className="clay-inset flex-1 min-w-0 rounded-xl px-3 py-1.5 text-xs text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                          />
                        </div>
                      </div>

                      {/* Bubble Color Picker */}
                      <div className="sm:col-span-5">
                        <span className="block text-[11px] font-bold text-[#2B213A] mb-1">
                          Bubble Color
                        </span>
                        <div
                          role="radiogroup"
                          aria-label="Choose your bubble color"
                          className="flex items-center gap-1.5"
                        >
                          {BUBBLE_COLOR_OPTIONS.map((opt) => {
                            const selected = bubbleColor === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                aria-label={opt.label}
                                title={opt.label}
                                onClick={() => setBubbleColor(opt.id)}
                                className={`kawaii-squish ${opt.swatchClass} flex h-8 w-8 items-center justify-center rounded-xl transition-transform ${
                                  selected
                                    ? "ring-2 ring-[#2B213A] ring-offset-1 scale-105"
                                    : "opacity-80 hover:opacity-100"
                                }`}
                              >
                                {selected && (
                                  <Check className="h-3.5 w-3.5 text-[#2B213A]" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Bid Amount Selector */}
                <div className="space-y-1.5 rounded-2xl bg-[#F6F0FF]/80 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2B213A]">
                      {t.selectAmount}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6]">
                      {t.estRank} #{predictedRank}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setAmountDollars(String(Math.ceil(minToDethroneCents / 100)))
                      }
                      className="kawaii-squish inline-flex items-center gap-1 rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]"
                    >
                      <Swords className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {t.takeOne} ({formatUsd(minToDethroneCents)})
                      </span>
                    </button>

                    {[1, 10, 25, 100].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmountDollars(String(val))}
                        className="kawaii-squish rounded-full border border-[#EDE2F7] bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#2B213A] hover:border-[#EC4899]"
                      >
                        ${val}
                      </button>
                    ))}

                    <div className="relative ml-auto w-24">
                      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#5B4B70]">
                        $
                      </span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={amountDollars}
                        onChange={(e) => setAmountDollars(e.target.value)}
                        aria-label="Custom bid amount in USD"
                        className="clay-inset w-full rounded-xl py-1 pl-6 pr-2 font-mono text-sm font-bold tabular-nums text-[#2B213A] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isChecking}
                  className="kawaii-squish clay-blue flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-[#0F294A] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isChecking
                      ? t.checkingBtn
                      : `${t.continueBtn} — ${formatUsd(amountCents)}`}
                  </span>
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl bg-[#F6F0FF] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#5B4B70]">
                      {mode === "boost" ? "Boosting" : "New Contender"}
                    </span>
                    <span className="font-bold text-[#2B213A]">
                      {targetContender?.title ?? title}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#5B4B70]">Bid Amount</span>
                    <span className="font-mono text-base font-bold tabular-nums text-[#065F46]">
                      {formatUsd(amountCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#5B4B70]">Projected Rank</span>
                    <span className="font-mono font-bold text-[#92400E]">
                      #{predictedRank}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-dashed border-[#C4B5FD] bg-[#F6F0FF] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#5B21B6]">
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>{t.gatewaySlotTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#5B4B70]">
                    {gatewayNotice ??
                      "No payment provider is attached yet. Wire Stripe, LemonSqueezy, or Polar in src/lib/payments/adapter.ts when ready."}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="kawaii-squish clay-lavender-pill inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold text-[#3B1E7A]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{t.backBtn}</span>
                  </button>

                  {isDemoMode && (
                    <button
                      type="button"
                      onClick={handleSimulateDemoPayment}
                      className="kawaii-squish clay-mint flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-[#064E3B]"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t.simulateBidBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
