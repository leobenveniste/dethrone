"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import confetti from "canvas-confetti";
import type {
  BidEvent,
  BidOutcome,
  Contender,
  GameState,
  MascotMood,
  NewContenderDraft,
} from "@/types/dethrone";
import { createInitialSeed } from "@/lib/mock-data";
import {
  applyBidToSnapshot,
  applyCheerToSnapshot,
  getDailyCrownHolder,
  sortContendersByRank,
  type GameSnapshot,
} from "@/lib/game-engine";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

const DEMO_STORAGE_KEY = "dethrone_demo_snapshot_v3";
const CHEER_STORAGE_KEY = "dethrone_daily_cheer_date_v1";

export interface DethroneCelebration {
  newKingTitle: string;
  newKingSlug: string;
  previousKingTitle: string | null;
  royalDecree?: string | null;
}

interface GameContextValue {
  gameState: GameState;
  rankedContenders: Contender[];
  king: Contender | null;
  dailyKing: Contender | null;
  bids: BidEvent[];
  mascotMood: MascotMood;
  isDemoMode: boolean;
  hasCheeredToday: boolean;
  lastCheered: { title: string; slug: string } | null;
  clearCheerPrompt: () => void;
  cheerContender: (contenderId: string) => boolean;
  dethroneCelebration: DethroneCelebration | null;
  clearDethroneCelebration: () => void;
  submitNewContender: (draft: NewContenderDraft) => BidOutcome;
  boostContender: (contenderId: string, amountCents: number) => BidOutcome;
  simulateRivalDethrone: () => void;
  toggleFreezePreview: () => void;
  resetDemo: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function fireKawaiiConfetti(isBig: boolean) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  confetti({
    particleCount: isBig ? 90 : 45,
    spread: isBig ? 85 : 60,
    origin: { y: 0.6 },
    colors: ["#FCD34D", "#6EE7B7", "#F9A8D4", "#C4B5FD", "#F59E0B"],
  });
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => createInitialSeed());
  const [mascotMood, setMascotMood] = useState<MascotMood>("royal");
  const [todayUtc, setTodayUtc] = useState<string>("2026-12-05");
  const [hasCheeredToday, setHasCheeredToday] = useState<boolean>(false);
  const [lastCheered, setLastCheered] = useState<{ title: string; slug: string } | null>(
    null
  );
  const [dethroneCelebration, setDethroneCelebration] =
    useState<DethroneCelebration | null>(null);

  const clearDethroneCelebration = useCallback(() => {
    setDethroneCelebration(null);
  }, []);

  const clearCheerPrompt = useCallback(() => {
    setLastCheered(null);
  }, []);

  // Sync client UTC date & daily cheer status on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const today = new Date().toISOString().slice(0, 10);
      setTodayUtc(today);
      try {
        const cheeredDate = window.localStorage.getItem(CHEER_STORAGE_KEY);
        setHasCheeredToday(cheeredDate === today);
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Load persisted Demo Mode snapshot or connect to Supabase Realtime
  useEffect(() => {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const loadInitial = async () => {
        const [{ data: gs }, { data: ct }, { data: bd }] = await Promise.all([
          supabase.from("game_state").select("*").eq("id", 1).single(),
          supabase.from("contenders").select("*").eq("status", "active"),
          supabase
            .from("bids")
            .select("*, contenders(title, handle, slug)")
            .order("created_at", { ascending: false })
            .limit(20),
        ]);

        if (gs && ct) {
          const mappedBids: BidEvent[] = (bd ?? []).map((row: Record<string, unknown>) => {
            const c = row.contenders as { title?: string; handle?: string; slug?: string } | null;
            return {
              id: String(row.id),
              contender_id: String(row.contender_id),
              contender_title: c?.title ?? "Contender",
              contender_handle: c?.handle ?? null,
              contender_slug: c?.slug ?? "",
              amount_cents: Number(row.amount_cents),
              is_boost: Boolean(row.is_boost),
              caused_dethrone: Boolean(row.caused_dethrone),
              previous_king_title: (row.previous_king_title as string) ?? null,
              created_at: String(row.created_at),
            };
          });

          setSnapshot({
            gameState: gs as GameState,
            contenders: ct as Contender[],
            bids: mappedBids,
          });
        }
      };

      void loadInitial();

      const channel = supabase
        .channel("dethrone-live")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "game_state" },
          () => void loadInitial()
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "contenders" },
          () => void loadInitial()
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "bids" },
          () => void loadInitial()
        )
        .subscribe();

      return () => {
        void supabase.removeChannel(channel);
      };
    }

    // Demo Mode: restore from localStorage if available, otherwise seed with live client clock
    const hydrateTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as GameSnapshot;
          if (parsed?.gameState && Array.isArray(parsed?.contenders)) {
            setSnapshot(parsed);
            return;
          }
        }
      } catch {
        // Ignore corrupt localStorage
      }
      setSnapshot(createInitialSeed(Date.now()));
    }, 0);
    return () => window.clearTimeout(hydrateTimer);
  }, []);

  const persistDemo = useCallback((next: GameSnapshot) => {
    if (isSupabaseConfigured) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const triggerMoodReaction = useCallback((mood: MascotMood, durationMs = 3600) => {
    setMascotMood(mood);
    window.setTimeout(() => {
      setMascotMood((current) => (current === mood ? "royal" : current));
    }, durationMs);
  }, []);

  const submitNewContender = useCallback(
    (draft: NewContenderDraft): BidOutcome => {
      const { next, outcome } = applyBidToSnapshot(snapshot, {
        mode: "new",
        draft,
      });
      if (outcome.ok) {
        setSnapshot(next);
        persistDemo(next);
        if (outcome.causedDethrone) {
          fireKawaiiConfetti(true);
          triggerMoodReaction("shocked");
          const latest = next.bids[0];
          const newKingObj = next.contenders.find((c) => c.id === next.gameState.current_king_id);
          setDethroneCelebration({
            newKingTitle: latest?.contender_title ?? "New King",
            newKingSlug: latest?.contender_slug ?? outcome.contenderSlug,
            previousKingTitle: latest?.previous_king_title ?? null,
            royalDecree: newKingObj?.royal_decree ?? null,
          });
        } else if (outcome.tookDailyCrown) {
          fireKawaiiConfetti(false);
          triggerMoodReaction("happy");
        } else {
          triggerMoodReaction("happy");
        }
      }
      return outcome;
    },
    [snapshot, persistDemo, triggerMoodReaction]
  );

  const boostContender = useCallback(
    (contenderId: string, amountCents: number): BidOutcome => {
      const { next, outcome } = applyBidToSnapshot(snapshot, {
        mode: "boost",
        contenderId,
        amount_cents: amountCents,
      });
      if (outcome.ok) {
        setSnapshot(next);
        persistDemo(next);
        if (outcome.causedDethrone) {
          fireKawaiiConfetti(true);
          triggerMoodReaction("shocked");
          const latest = next.bids[0];
          const newKingObj = next.contenders.find((c) => c.id === next.gameState.current_king_id);
          setDethroneCelebration({
            newKingTitle: latest?.contender_title ?? "New King",
            newKingSlug: latest?.contender_slug ?? outcome.contenderSlug,
            previousKingTitle: latest?.previous_king_title ?? null,
            royalDecree: newKingObj?.royal_decree ?? null,
          });
        } else if (outcome.tookDailyCrown) {
          fireKawaiiConfetti(false);
          triggerMoodReaction("happy");
        } else {
          triggerMoodReaction("happy");
        }
      }
      return outcome;
    },
    [snapshot, persistDemo, triggerMoodReaction]
  );

  const simulateRivalDethrone = useCallback(() => {
    if (snapshot.gameState.is_frozen) return;
    const ranked = sortContendersByRank(snapshot.contenders);
    const king = ranked[0];
    const challenger = ranked[1] ?? ranked[0];
    if (!king || !challenger) return;

    const neededCents = Math.max(100, king.total_spent_cents - challenger.total_spent_cents + 5000);
    boostContender(challenger.id, neededCents);
  }, [snapshot, boostContender]);

  const toggleFreezePreview = useCallback(() => {
    setSnapshot((prev) => {
      const nextFrozen = !prev.gameState.is_frozen;
      setMascotMood(nextFrozen ? "frozen" : "royal");
      const next: GameSnapshot = {
        ...prev,
        gameState: {
          ...prev.gameState,
          is_frozen: nextFrozen,
          frozen_at: nextFrozen ? new Date().toISOString() : null,
          total_pot_cents: nextFrozen
            ? prev.gameState.target_pot_cents
            : prev.contenders.reduce((acc, c) => acc + c.total_spent_cents, 0),
        },
      };
      persistDemo(next);
      return next;
    });
  }, [persistDemo]);

  const cheerContender = useCallback(
    (contenderId: string): boolean => {
      if (hasCheeredToday) return false;
      const target = snapshot.contenders.find((c) => c.id === contenderId);
      if (!target) return false;

      const next = applyCheerToSnapshot(snapshot, contenderId);
      setSnapshot(next);
      persistDemo(next);
      setHasCheeredToday(true);
      setLastCheered({ title: target.title, slug: target.slug });
      triggerMoodReaction("happy", 2200);

      try {
        window.localStorage.setItem(CHEER_STORAGE_KEY, todayUtc);
      } catch {
        // Ignore storage errors
      }

      if (isSupabaseConfigured) {
        const supabase = getSupabaseClient();
        if (supabase) {
          void supabase.rpc("increment_royal_cheer", { p_contender_id: contenderId });
        }
      }

      return true;
    },
    [hasCheeredToday, snapshot, persistDemo, todayUtc, triggerMoodReaction]
  );

  const resetDemo = useCallback(() => {
    const fresh = createInitialSeed(Date.now());
    setSnapshot(fresh);
    setMascotMood("royal");
    persistDemo(fresh);
  }, [persistDemo]);

  const rankedContenders = useMemo(
    () => sortContendersByRank(snapshot.contenders),
    [snapshot.contenders]
  );

  const king = rankedContenders[0] ?? null;

  const dailyKing = useMemo(
    () => getDailyCrownHolder(snapshot.contenders, todayUtc),
    [snapshot.contenders, todayUtc]
  );

  const effectiveMood: MascotMood = snapshot.gameState.is_frozen ? "frozen" : mascotMood;

  const value: GameContextValue = {
    gameState: snapshot.gameState,
    rankedContenders,
    king,
    dailyKing,
    bids: snapshot.bids,
    mascotMood: effectiveMood,
    isDemoMode: !isSupabaseConfigured,
    hasCheeredToday,
    lastCheered,
    clearCheerPrompt,
    cheerContender,
    dethroneCelebration,
    clearDethroneCelebration,
    submitNewContender,
    boostContender,
    simulateRivalDethrone,
    toggleFreezePreview,
    resetDemo,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame must be used inside a GameProvider");
  }
  return ctx;
}
