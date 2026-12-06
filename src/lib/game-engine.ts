import type {
  BidEvent,
  BidOutcome,
  Contender,
  GameState,
  NewContenderDraft,
} from "@/types/dethrone";
import { getTodayUtcDate, slugifyTitle } from "@/lib/format";

export interface GameSnapshot {
  gameState: GameState;
  contenders: Contender[];
  bids: BidEvent[];
}

export function applyCheerToSnapshot(
  snapshot: GameSnapshot,
  contenderId: string
): GameSnapshot {
  return {
    ...snapshot,
    contenders: snapshot.contenders.map((c) =>
      c.id === contenderId ? { ...c, cheer_count: (c.cheer_count ?? 0) + 1 } : c
    ),
  };
}

export function sortContendersByRank(contenders: Contender[]): Contender[] {
  return [...contenders]
    .filter((c) => c.status === "active")
    .sort((a, b) => {
      if (b.total_spent_cents !== a.total_spent_cents) {
        return b.total_spent_cents - a.total_spent_cents;
      }
      return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
    });
}

export function getDailyCrownHolder(
  contenders: Contender[],
  todayUtc = getTodayUtcDate()
): Contender | null {
  const todays = contenders
    .filter((c) => c.status === "active" && c.daily_cycle_date === todayUtc && c.daily_spent_cents > 0)
    .sort((a, b) => {
      if (b.daily_spent_cents !== a.daily_spent_cents) {
        return b.daily_spent_cents - a.daily_spent_cents;
      }
      return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
    });
  return todays[0] ?? null;
}

export function applyBidToSnapshot(
  snapshot: GameSnapshot,
  params:
    | { mode: "new"; draft: NewContenderDraft }
    | { mode: "boost"; contenderId: string; amount_cents: number }
): { next: GameSnapshot; outcome: BidOutcome } {
  const { gameState, contenders, bids } = snapshot;

  if (gameState.is_frozen) {
    return {
      next: snapshot,
      outcome: {
        ok: false,
        reason: "The throne is permanently frozen in Digital Amber.",
        causedDethrone: false,
        tookDailyCrown: false,
        newRank: 0,
        contenderSlug: "",
      },
    };
  }

  const amountCents =
    params.mode === "new" ? params.draft.amount_cents : params.amount_cents;

  if (amountCents < 100) {
    return {
      next: snapshot,
      outcome: {
        ok: false,
        reason: "Minimum bid is $1.00 USD.",
        causedDethrone: false,
        tookDailyCrown: false,
        newRank: 0,
        contenderSlug: "",
      },
    };
  }

  const nowIso = new Date().toISOString();
  const todayUtc = getTodayUtcDate();
  let targetContender: Contender;
  let updatedContenders = [...contenders];

  if (params.mode === "new") {
    const slug = slugifyTitle(params.draft.title);
    targetContender = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slug,
      title: params.draft.title.trim(),
      tagline: params.draft.tagline.trim() || null,
      url: params.draft.url.trim(),
      image_url: params.draft.image_url,
      handle: params.draft.handle.trim() || null,
      bubble_color: params.draft.bubble_color,
      royal_decree: params.draft.royal_decree?.trim() || null,
      cheer_count: 0,
      owner_email: params.draft.owner_email.trim(),
      total_spent_cents: amountCents,
      daily_spent_cents: amountCents,
      daily_cycle_date: todayUtc,
      peak_rank: 999,
      total_reign_seconds: 0,
      crowned_at: null,
      status: "active",
      created_at: nowIso,
      updated_at: nowIso,
    };
    updatedContenders.push(targetContender);
  } else {
    const existing = updatedContenders.find((c) => c.id === params.contenderId);
    if (!existing) {
      return {
        next: snapshot,
        outcome: {
          ok: false,
          reason: "Contender not found.",
          causedDethrone: false,
          tookDailyCrown: false,
          newRank: 0,
          contenderSlug: "",
        },
      };
    }

    const nextDaily =
      existing.daily_cycle_date === todayUtc
        ? existing.daily_spent_cents + amountCents
        : amountCents;

    targetContender = {
      ...existing,
      total_spent_cents: existing.total_spent_cents + amountCents,
      daily_spent_cents: nextDaily,
      daily_cycle_date: todayUtc,
      updated_at: nowIso,
    };
    updatedContenders = updatedContenders.map((c) =>
      c.id === targetContender.id ? targetContender : c
    );
  }

  // Re-rank all contenders
  const ranked = sortContendersByRank(updatedContenders);
  const newKing = ranked[0];
  const newRank = ranked.findIndex((c) => c.id === targetContender.id) + 1;
  const causedDethrone = Boolean(newKing && gameState.current_king_id !== newKing.id);

  let previousKingTitle: string | null = null;

  updatedContenders = updatedContenders.map((c) => {
    const rankIndex = ranked.findIndex((r) => r.id === c.id) + 1;
    const nextPeak = rankIndex > 0 ? Math.min(c.peak_rank, rankIndex) : c.peak_rank;

    if (causedDethrone && c.id === gameState.current_king_id) {
      previousKingTitle = c.title;
      const elapsed = c.crowned_at
        ? Math.max(0, Math.floor((Date.now() - new Date(c.crowned_at).getTime()) / 1000))
        : 0;
      return {
        ...c,
        peak_rank: nextPeak,
        total_reign_seconds: c.total_reign_seconds + elapsed,
        crowned_at: null,
      };
    }

    if (causedDethrone && newKing && c.id === newKing.id) {
      return {
        ...c,
        peak_rank: 1,
        crowned_at: nowIso,
      };
    }

    return { ...c, peak_rank: nextPeak };
  });

  const dailyHolder = getDailyCrownHolder(updatedContenders, todayUtc);
  const tookDailyCrown = Boolean(
    dailyHolder &&
      dailyHolder.id === targetContender.id &&
      gameState.current_daily_king_id !== targetContender.id
  );

  const nextPotCents = gameState.total_pot_cents + amountCents;
  let overtimeEndsAt = gameState.overtime_ends_at;
  if (nextPotCents >= 99500000) {
    const twoMinsFromNow = Date.now() + 120 * 1000;
    const currentOvertime = overtimeEndsAt ? new Date(overtimeEndsAt).getTime() : 0;
    overtimeEndsAt = new Date(Math.max(twoMinsFromNow, currentOvertime)).toISOString();
  }

  const shouldFreeze =
    nextPotCents >= gameState.target_pot_cents &&
    (!overtimeEndsAt || Date.now() >= new Date(overtimeEndsAt).getTime());

  const nextGameState: GameState = {
    ...gameState,
    total_pot_cents: nextPotCents,
    current_king_id: newKing?.id ?? gameState.current_king_id,
    current_daily_king_id: dailyHolder?.id ?? gameState.current_daily_king_id,
    overtime_ends_at: overtimeEndsAt,
    is_frozen: shouldFreeze,
    frozen_at: shouldFreeze ? nowIso : gameState.frozen_at,
  };

  const newBid: BidEvent = {
    id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    contender_id: targetContender.id,
    contender_title: targetContender.title,
    contender_handle: targetContender.handle,
    contender_slug: targetContender.slug,
    amount_cents: amountCents,
    is_boost: params.mode === "boost",
    caused_dethrone: causedDethrone,
    previous_king_title: previousKingTitle,
    created_at: nowIso,
  };

  return {
    next: {
      gameState: nextGameState,
      contenders: updatedContenders,
      bids: [newBid, ...bids].slice(0, 30),
    },
    outcome: {
      ok: true,
      causedDethrone,
      tookDailyCrown,
      newRank,
      contenderSlug: targetContender.slug,
    },
  };
}
