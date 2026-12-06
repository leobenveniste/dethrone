"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { MascotMood } from "@/types/dethrone";
import { useGameTheme } from "@/lib/theme-store";

export function KawaiiCrown({
  size = 44,
  frozen = false,
  className = "",
}: {
  size?: number;
  frozen?: boolean;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const { theme } = useGameTheme();

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      animate={
        prefersReduced
          ? undefined
          : {
              y: [-3, 3, -3],
              rotate: theme === "pixel" ? 0 : [-2, 2, -2],
            }
      }
      transition={{
        duration: 3.4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      aria-hidden="true"
    >
      {theme === "pixel" ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* 16-bit Pixel Crown */}
          <rect x="2" y="5" width="2" height="6" fill={frozen ? "#7DD3FC" : "#FACC15"} />
          <rect x="7" y="3" width="2" height="8" fill={frozen ? "#7DD3FC" : "#FACC15"} />
          <rect x="12" y="5" width="2" height="6" fill={frozen ? "#7DD3FC" : "#FACC15"} />
          <rect x="4" y="7" width="3" height="4" fill={frozen ? "#BAE6FD" : "#FDE047"} />
          <rect x="9" y="7" width="3" height="4" fill={frozen ? "#BAE6FD" : "#FDE047"} />
          <rect x="2" y="11" width="12" height="3" fill={frozen ? "#0284C7" : "#D97706"} />
          <rect x="7" y="2" width="2" height="1" fill="#F43F5E" />
          <rect x="5" y="9" width="1" height="1" fill="#0F172A" />
          <rect x="10" y="9" width="1" height="1" fill="#0F172A" />
        </svg>
      ) : theme === "arcade" ? (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M10 46L6 20L20 30L32 12L44 30L58 20L54 46H10Z"
            fill="#1E1B4B"
            stroke={frozen ? "#38BDF8" : "#FACC15"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect
            x="10"
            y="44"
            width="44"
            height="9"
            rx="4.5"
            fill="#312E81"
            stroke={frozen ? "#38BDF8" : "#22D3EE"}
            strokeWidth="3"
          />
          <circle cx="32" cy="12" r="4" fill="#F43F5E" />
          <circle cx="6" cy="20" r="3.5" fill="#22D3EE" />
          <circle cx="58" cy="20" r="3.5" fill="#22D3EE" />
        </svg>
      ) : theme === "tabletop" ? (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M10 46L6 20L20 30L32 12L44 30L58 20L54 46H10Z"
            fill={frozen ? "#E0F2FE" : "#F59E0B"}
            stroke="#5D2E0C"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect
            x="10"
            y="44"
            width="44"
            height="9"
            rx="3"
            fill="#B45309"
            stroke="#5D2E0C"
            strokeWidth="3"
          />
          <circle cx="32" cy="12" r="4" fill="#DC2626" stroke="#5D2E0C" strokeWidth="2" />
          <circle cx="6" cy="20" r="3.5" fill="#65A30D" stroke="#5D2E0C" strokeWidth="2" />
          <circle cx="58" cy="20" r="3.5" fill="#65A30D" stroke="#5D2E0C" strokeWidth="2" />
        </svg>
      ) : (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M10 46L6 20L20 30L32 12L44 30L58 20L54 46H10Z"
            fill={frozen ? "#E0F2FE" : "#FDE68A"}
            stroke={frozen ? "#0284C7" : "#D97706"}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="10"
            y="44"
            width="44"
            height="9"
            rx="4.5"
            fill={frozen ? "#BAE6FD" : "#FCD34D"}
            stroke={frozen ? "#0284C7" : "#D97706"}
            strokeWidth="3"
          />
          <circle cx="32" cy="12" r="4" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
          <circle cx="6" cy="20" r="3.5" fill="#6EE7B7" stroke="#065F46" strokeWidth="2" />
          <circle cx="58" cy="20" r="3.5" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="2" />
          <circle cx="25" cy="36" r="2.2" fill="#2B213A" />
          <circle cx="39" cy="36" r="2.2" fill="#2B213A" />
          <ellipse cx="20.5" cy="38.5" rx="2.5" ry="1.5" fill="#F9A8D4" />
          <ellipse cx="43.5" cy="38.5" rx="2.5" ry="1.5" fill="#F9A8D4" />
          <path
            d="M29 38.5C30.5 40.5 33.5 40.5 35 38.5"
            stroke="#2B213A"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </motion.div>
  );
}

export function KawaiiBlob({
  mood = "royal",
  size = 64,
  className = "",
}: {
  mood?: MascotMood;
  size?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const { theme } = useGameTheme();

  const bodyFill =
    mood === "frozen"
      ? "#E0F2FE"
      : mood === "shocked"
        ? "#FCE7F3"
        : mood === "happy"
          ? "#D1FAE5"
          : "#FEF3C7";

  const strokeColor =
    mood === "frozen"
      ? "#0284C7"
      : mood === "shocked"
        ? "#DB2777"
        : mood === "happy"
          ? "#059669"
          : "#D97706";

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      animate={
        prefersReduced
          ? undefined
          : mood === "shocked"
            ? { y: [0, -8, 0], scale: [1, 1.08, 1] }
            : { y: [-3, 3, -3] }
      }
      transition={{
        duration: mood === "shocked" ? 0.45 : 2.8,
        repeat: mood === "shocked" ? 2 : Infinity,
        ease: "easeInOut",
      }}
      aria-hidden="true"
    >
      {theme === "pixel" ? (
        <svg width={size} height={size} viewBox="0 0 18 18" shapeRendering="crispEdges">
          {/* 16-bit Pixel King Slime */}
          <rect x="6" y="1" width="1" height="3" fill="#FACC15" />
          <rect x="8" y="0" width="2" height="4" fill="#FACC15" />
          <rect x="11" y="1" width="1" height="3" fill="#FACC15" />
          <rect x="6" y="3" width="6" height="1" fill="#D97706" />

          <rect x="4" y="5" width="10" height="10" fill={mood === "shocked" ? "#F472B6" : "#FDE047"} />
          <rect x="3" y="7" width="12" height="7" fill={mood === "shocked" ? "#F472B6" : "#FDE047"} />
          <rect x="4" y="15" width="10" height="1" fill="#CA8A04" />
          {/* Pixel Eyes */}
          <rect x="5" y="9" width="2" height="2" fill="#0F172A" />
          <rect x="11" y="9" width="2" height="2" fill="#0F172A" />
          <rect x="8" y="12" width="2" height="1" fill="#0F172A" />
        </svg>
      ) : theme === "arcade" ? (
        <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
          <path
            d="M12 42C12 24 22 14 36 14C50 14 60 24 60 42C60 54 50 60 36 60C22 60 12 54 12 42Z"
            fill="#1E1B4B"
            stroke={mood === "shocked" ? "#F43F5E" : "#FACC15"}
            strokeWidth="3.5"
          />
          {/* Cyber Visor Eyes */}
          <rect x="20" y="32" width="32" height="9" rx="4.5" fill="#082F49" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="28" cy="36.5" r="2.2" fill="#22D3EE" />
          <circle cx="44" cy="36.5" r="2.2" fill="#22D3EE" />
          <path d="M31 48H41" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M27 16L25 8L31 12L36 6L41 12L47 8L45 16H27Z"
            fill="#FACC15"
            stroke="#F43F5E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      ) : theme === "tabletop" ? (
        <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
          <circle cx="36" cy="38" r="23" fill="#FFFBEB" stroke="#5D2E0C" strokeWidth="3.5" />
          <ellipse cx="23" cy="43" rx="3.5" ry="2" fill="#F2B5B9" />
          <ellipse cx="49" cy="43" rx="3.5" ry="2" fill="#F2B5B9" />
          <circle cx="28" cy="36" r="2.8" fill="#3E2723" />
          <circle cx="44" cy="36" r="2.8" fill="#3E2723" />
          <path d="M32 42C34 44.5 38 44.5 40 42" stroke="#3E2723" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M26 17L24 9L31 13L36 6L41 13L48 9L46 17H26Z"
            fill="#F59E0B"
            stroke="#5D2E0C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
          <path
            d="M12 42C12 24 22 14 36 14C50 14 60 24 60 42C60 54 50 60 36 60C22 60 12 54 12 42Z"
            fill={bodyFill}
            stroke={strokeColor}
            strokeWidth="3"
          />
          <ellipse cx="22" cy="43" rx="4" ry="2.2" fill="#F9A8D4" opacity="0.85" />
          <ellipse cx="50" cy="43" rx="4" ry="2.2" fill="#F9A8D4" opacity="0.85" />
          {mood === "shocked" ? (
            <>
              <circle cx="27" cy="36" r="3.5" fill="#2B213A" />
              <circle cx="26" cy="34.8" r="1.2" fill="#FFFFFF" />
              <circle cx="45" cy="36" r="3.5" fill="#2B213A" />
              <circle cx="44" cy="34.8" r="1.2" fill="#FFFFFF" />
              <ellipse cx="36" cy="44" rx="3.2" ry="4" fill="#9D174D" />
            </>
          ) : mood === "happy" ? (
            <>
              <path d="M23 36C24.5 33 28.5 33 30 36" stroke="#2B213A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M42 36C43.5 33 47.5 33 49 36" stroke="#2B213A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M31 42C33 46 39 46 41 42" stroke="#2B213A" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : mood === "frozen" ? (
            <>
              <line x1="23" y1="36" x2="30" y2="36" stroke="#2B213A" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="42" y1="36" x2="49" y2="36" stroke="#2B213A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M32 43C34 41.5 38 41.5 40 43" stroke="#2B213A" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="27" cy="36" r="2.8" fill="#2B213A" />
              <circle cx="26" cy="35" r="1" fill="#FFFFFF" />
              <circle cx="45" cy="36" r="2.8" fill="#2B213A" />
              <circle cx="44" cy="35" r="1" fill="#FFFFFF" />
              <path d="M32 41.5C34 44 38 44 40 41.5" stroke="#2B213A" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          <path
            d="M27 16L25 8L31 12L36 6L41 12L47 8L45 16H27Z"
            fill="#FCD34D"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </motion.div>
  );
}

export function FloatingBackdrop() {
  const prefersReduced = useReducedMotion();
  const { theme } = useGameTheme();

  if (theme === "arcade") {
    return (
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10 bg-[#0D0B1A]"
        aria-hidden="true"
      >
        {/* Animated Scrolling Synthwave Grid */}
        <motion.div
          className="absolute -inset-12 opacity-40"
          animate={prefersReduced ? undefined : { backgroundPositionY: ["0px", "48px"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(34,211,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,63,94,0.2) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Pulsing Neon Horizon Glow */}
        <motion.div
          className="absolute top-0 left-1/2 -translate-x-1/2 h-[520px] w-[660px] blur-3xl"
          animate={prefersReduced ? undefined : { opacity: [0.55, 0.85, 0.55], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(34,211,238,0.4), rgba(244,63,94,0.26) 50%, transparent 75%)",
          }}
        />
        {/* Rising Neon Arcade Sparks */}
        {!prefersReduced && (
          <>
            <motion.div
              className="absolute bottom-16 left-[15%] h-2.5 w-2.5 rounded-full bg-[#22D3EE] shadow-[0_0_12px_#22D3EE]"
              animate={{ y: [0, -280], opacity: [0, 1, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.div
              className="absolute bottom-24 right-[18%] h-2.5 w-2.5 rounded-full bg-[#F43F5E] shadow-[0_0_12px_#F43F5E]"
              animate={{ y: [0, -320], opacity: [0, 1, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
            />
            <motion.div
              className="absolute bottom-10 left-[55%] h-2 w-2 rounded-full bg-[#FACC15] shadow-[0_0_10px_#FACC15]"
              animate={{ y: [0, -260], opacity: [0, 1, 0] }}
              transition={{ duration: 4.0, repeat: Infinity, ease: "easeOut", delay: 0.6 }}
            />
          </>
        )}
      </div>
    );
  }

  if (theme === "pixel") {
    return (
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10 bg-gradient-to-b from-[#111328] via-[#1B2042] to-[#1E293B]"
        aria-hidden="true"
      >
        {/* Twinkling 8-bit Stars */}
        <motion.div
          className="absolute top-16 left-[12%] h-2.5 w-2.5 bg-[#FDE047]"
          animate={prefersReduced ? undefined : { opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-28 right-[18%] h-2.5 w-2.5 bg-[#38BDF8]"
          animate={prefersReduced ? undefined : { opacity: [1, 0.2, 1] }}
          transition={{ duration: 2.3, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-52 left-[24%] h-2 w-2 bg-[#F472B6]"
          animate={prefersReduced ? undefined : { opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 2.1, repeat: Infinity, delay: 0.5 }}
        />
        <motion.div
          className="absolute top-40 right-[8%] h-2.5 w-2.5 bg-[#4ADE80]"
          animate={prefersReduced ? undefined : { opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: 0.9 }}
        />
        {/* Drifting Blocky Pixel Clouds */}
        <motion.div
          className="absolute top-24 left-[5%] opacity-25"
          animate={prefersReduced ? undefined : { x: [-12, 18, -12] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg width="80" height="32" viewBox="0 0 20 8" shapeRendering="crispEdges">
            <rect x="4" y="0" width="8" height="2" fill="#FFFFFF" />
            <rect x="2" y="2" width="14" height="2" fill="#FFFFFF" />
            <rect x="0" y="4" width="20" height="4" fill="#CBD5E1" />
          </svg>
        </motion.div>
        <div className="absolute bottom-0 inset-x-0 h-28 bg-[#0F172A] border-t-4 border-[#334155]" />
      </div>
    );
  }

  if (theme === "tabletop") {
    return (
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10 bg-gradient-to-b from-[#FFFBEB] via-[#FDF6E3] to-[#F3E3C3]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: "radial-gradient(#B68D5E 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Drifting Warm Tavern Fireflies */}
        {!prefersReduced && (
          <>
            <motion.div
              className="absolute top-32 left-[14%] h-3 w-3 rounded-full bg-[#F59E0B]/60 blur-[1px]"
              animate={{ y: [-12, 14, -12], x: [-8, 10, -8], opacity: [0.3, 0.85, 0.3] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute top-56 right-[16%] h-3.5 w-3.5 rounded-full bg-[#D97706]/50 blur-[1px]"
              animate={{ y: [10, -16, 10], x: [8, -10, 8], opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
            />
            <motion.div
              className="absolute bottom-36 left-[28%] h-2.5 w-2.5 rounded-full bg-[#DC2626]/40 blur-[1px]"
              animate={{ y: [-8, 12, -8], opacity: [0.25, 0.75, 0.25] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
            />
          </>
        )}
        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[#E6CCA0]/60 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10 bg-gradient-to-b from-[#DCEBFF] via-[#F2EEFF] to-[#FFE9F3]"
      aria-hidden="true"
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 h-[540px] w-[560px] opacity-75 blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(96, 165, 250, 0.55) 0%, rgba(244, 114, 182, 0.28) 45%, rgba(255, 255, 255, 0) 75%)",
        }}
      />
      <div className="absolute top-32 -left-24 h-96 w-96 rounded-full bg-[#F9A8D4]/45 blur-3xl" />
      <div className="absolute top-40 -right-24 h-96 w-96 rounded-full bg-[#93C5FD]/45 blur-3xl" />

      <motion.div
        className="absolute top-20 left-[5%] opacity-90 drop-shadow-md"
        animate={prefersReduced ? undefined : { y: [-6, 6, -6], x: [-4, 4, -4] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="140" height="76" viewBox="0 0 130 72" fill="none">
          <path
            d="M28 58H102C114 58 122 49 122 39C122 29 114 21 104 21C101 10 90 4 78 4C66 4 56 11 52 21C49 19 45 18 40 18C27 18 18 27 18 39C18 49 21 58 28 58Z"
            fill="#FFFFFF"
          />
          <path
            d="M28 58H102C113 58 120 51 121 43C115 50 107 52 98 52H32C24 52 20 48 18 42C18 50 22 58 28 58Z"
            fill="#DDD6FE"
            opacity="0.7"
          />
        </svg>
      </motion.div>

      <motion.div
        className="absolute top-32 right-[5%] opacity-90 drop-shadow-md"
        animate={prefersReduced ? undefined : { y: [6, -6, 6], x: [4, -4, 4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="120" height="68" viewBox="0 0 130 72" fill="none">
          <path
            d="M28 58H102C114 58 122 49 122 39C122 29 114 21 104 21C101 10 90 4 78 4C66 4 56 11 52 21C49 19 45 18 40 18C27 18 18 27 18 39C18 49 21 58 28 58Z"
            fill="#FFFFFF"
          />
          <path
            d="M28 58H102C113 58 120 51 121 43C115 50 107 52 98 52H32C24 52 20 48 18 42C18 50 22 58 28 58Z"
            fill="#FBCFE8"
            opacity="0.75"
          />
        </svg>
      </motion.div>

      <svg
        className="absolute bottom-0 left-0 w-full h-56 sm:h-72"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 190C240 110 520 130 780 180C1040 230 1260 120 1440 160V280H0V190Z"
          fill="#DDD4FB"
        />
        <g transform="translate(1060, 38)">
          <rect x="44" y="54" width="84" height="86" rx="12" fill="#FFFFFF" />
          <path d="M86 8L54 56H118L86 8Z" fill="#60A5FA" />
          <circle cx="86" cy="8" r="5" fill="#FCD34D" />
          <rect x="14" y="72" width="36" height="68" rx="10" fill="#F8F5FF" />
          <path d="M32 38L8 74H56L32 38Z" fill="#F472B6" />
          <rect x="122" y="72" width="36" height="68" rx="10" fill="#F8F5FF" />
          <path d="M140 38L116 74H164L140 38Z" fill="#F472B6" />
          <circle cx="86" cy="76" r="9" fill="#FEF08A" />
          <path d="M72 140V108C72 100.3 78.3 94 86 94C93.7 94 100 100.3 100 108V140H72Z" fill="#C4B5FD" />
        </g>
        <g transform="translate(120, 96)" opacity="0.85">
          <rect x="10" y="30" width="36" height="64" rx="8" fill="#FFFFFF" />
          <path d="M28 4L4 32H52L28 4Z" fill="#A78BFA" />
          <circle cx="28" cy="50" r="6" fill="#FEF08A" />
        </g>
        <path
          d="M0 225C340 165 620 250 960 205C1200 175 1340 200 1440 190V280H0V225Z"
          fill="#C7F9DF"
        />
      </svg>

      {!prefersReduced && (
        <>
          <motion.div
            className="absolute top-24 left-[18%] text-[#F59E0B] text-2xl select-none drop-shadow"
            animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          >
            ✦
          </motion.div>
          <motion.div
            className="absolute top-44 right-[18%] text-[#EC4899] text-xl select-none drop-shadow"
            animate={{ scale: [1.15, 0.8, 1.15], opacity: [0.45, 0.95, 0.45] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          >
            ✦
          </motion.div>
          <motion.div
            className="absolute top-72 left-[12%] text-[#60A5FA] text-lg select-none"
            animate={{ y: [-6, 8, -6], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          >
            ✿
          </motion.div>
          <motion.div
            className="absolute top-56 right-[10%] text-[#F59E0B] text-lg select-none"
            animate={{ y: [6, -8, 6], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          >
            ★
          </motion.div>
        </>
      )}
    </div>
  );
}

const PASTEL_AVATARS = [
  "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  "bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]",
  "bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]",
  "bg-[#EDE9FE] text-[#5B21B6] border-[#C4B5FD]",
  "bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]",
];

export function ContenderAvatar({
  title,
  imageUrl,
  size = "md",
}: {
  title: string;
  imageUrl: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "lg"
      ? "h-16 w-16 text-2xl rounded-2xl"
      : size === "sm"
        ? "h-10 w-10 text-sm rounded-xl"
        : "h-12 w-12 text-base rounded-2xl";

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${title} logo`}
        className={`${sizeClass} object-cover border-2 border-[#EDE2F7] bg-white shrink-0`}
      />
    );
  }

  const colorIdx = title.charCodeAt(0) % PASTEL_AVATARS.length;
  const palette = PASTEL_AVATARS[colorIdx];
  const initial = title.trim().charAt(0).toUpperCase() || "★";

  return (
    <div
      className={`${sizeClass} ${palette} border-2 font-bold flex items-center justify-center shrink-0 select-none`}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}

export function RoyalAdvisorHat({ rank }: { rank: 2 | 3 }) {
  const { theme } = useGameTheme();

  if (theme === "pixel") {
    return (
      <svg width="28" height="18" viewBox="0 0 14 9" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="5" y="0" width="4" height="2" fill={rank === 2 ? "#F472B6" : "#38BDF8"} />
        <rect x="3" y="2" width="8" height="3" fill={rank === 2 ? "#F472B6" : "#38BDF8"} />
        <rect x="1" y="5" width="12" height="3" fill={rank === 2 ? "#BE185D" : "#0284C7"} />
      </svg>
    );
  }

  if (theme === "arcade") {
    return (
      <svg width="30" height="20" viewBox="0 0 36 24" fill="none" aria-hidden="true">
        <path
          d="M5 20L18 4L31 20H5Z"
          fill="#1E1B4B"
          stroke={rank === 2 ? "#FB7185" : "#22D3EE"}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="14" r="2.5" fill={rank === 2 ? "#FB7185" : "#22D3EE"} />
      </svg>
    );
  }

  return (
    <svg
      width="30"
      height="20"
      viewBox="0 0 36 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {rank === 2 ? (
        <>
          <path
            d="M6 20C6 11 11 6 18 6C25 6 30 11 30 20H6Z"
            fill={theme === "tabletop" ? "#F2B5B9" : "#FFC6D5"}
            stroke={theme === "tabletop" ? "#5D2E0C" : "#9D174D"}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="5" r="3" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
        </>
      ) : (
        <>
          <path
            d="M5 20L18 4L31 20H5Z"
            fill={theme === "tabletop" ? "#D9C7A7" : "#87C7FF"}
            stroke={theme === "tabletop" ? "#5D2E0C" : "#1D4ED8"}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="14" r="2.2" fill="#FEF3C7" />
        </>
      )}
    </svg>
  );
}

export function KawaiiSword({ size = 64 }: { size?: number }) {
  const { theme } = useGameTheme();

  if (theme === "pixel") {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="12" y="1" width="3" height="3" fill="#FFFFFF" />
        <rect x="10" y="3" width="3" height="3" fill="#BAE6FD" />
        <rect x="8" y="5" width="3" height="3" fill="#FFFFFF" />
        <rect x="6" y="7" width="3" height="3" fill="#BAE6FD" />
        <rect x="3" y="7" width="6" height="2" fill="#FACC15" />
        <rect x="7" y="9" width="2" height="4" fill="#FACC15" />
        <rect x="3" y="11" width="2" height="2" fill="#FB7185" />
        <rect x="1" y="13" width="2" height="2" fill="#F43F5E" />
      </svg>
    );
  }

  if (theme === "arcade") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className="drop-shadow-[0_0_12px_rgba(34,211,238,0.65)]"
        aria-hidden="true"
      >
        <path
          d="M48 6L58 6L58 16L30 44L20 34L48 6Z"
          fill="#082F49"
          stroke="#22D3EE"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M14 28L36 50" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
        <path d="M20 44L10 54" stroke="#F43F5E" strokeWidth="7" strokeLinecap="round" />
        <circle cx="9" cy="55" r="5" fill="#22D3EE" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_10px_14px_rgba(157,23,77,0.28)]"
      aria-hidden="true"
    >
      <path
        d="M48 6L58 6L58 16L30 44L20 34L48 6Z"
        fill="#FFFFFF"
        stroke={theme === "tabletop" ? "#5D2E0C" : "#4C1D95"}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M57 15L29 43L24 38L52 10L57 15Z" fill={theme === "tabletop" ? "#E2E8F0" : "#BAE6FD"} />
      <path d="M46 16L48 12L50 16L54 18L50 20L48 24L46 20L42 18L46 16Z" fill="#FDE047" />
      <path
        d="M14 28L36 50"
        stroke={theme === "tabletop" ? "#B45309" : "#F59E0B"}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M14 28L36 50" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M20 44L10 54"
        stroke={theme === "tabletop" ? "#991B1B" : "#EC4899"}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle
        cx="9"
        cy="55"
        r="5"
        fill={theme === "tabletop" ? "#DC2626" : "#F472B6"}
        stroke={theme === "tabletop" ? "#5D2E0C" : "#831843"}
        strokeWidth="2.5"
      />
    </svg>
  );
}
