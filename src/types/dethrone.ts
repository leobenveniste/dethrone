export type MascotMood = "royal" | "happy" | "shocked" | "sleepy" | "frozen";
export type BubbleColor = "mint" | "lavender" | "blue" | "pink" | "gold";

export interface GameState {
  id: number;
  total_pot_cents: number;
  target_pot_cents: number;
  is_frozen: boolean;
  frozen_at: string | null;
  overtime_ends_at: string | null;
  current_king_id: string | null;
  current_daily_king_id: string | null;
  daily_reset_at: string;
}

export interface Contender {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  url: string;
  image_url: string | null;
  handle: string | null;
  bubble_color?: BubbleColor;
  royal_decree?: string | null;
  cheer_count: number;
  owner_email?: string;
  total_spent_cents: number;
  daily_spent_cents: number;
  daily_cycle_date: string;
  peak_rank: number;
  total_reign_seconds: number;
  crowned_at: string | null;
  status: "active" | "hidden_moderation";
  created_at: string;
  updated_at: string;
}

export interface BidEvent {
  id: string;
  contender_id: string;
  contender_title: string;
  contender_handle: string | null;
  contender_slug: string;
  amount_cents: number;
  is_boost: boolean;
  caused_dethrone: boolean;
  previous_king_title: string | null;
  created_at: string;
}

export type LeaderboardSort = "top_stacked" | "longest_reign" | "newest";

export interface NewContenderDraft {
  title: string;
  tagline: string;
  url: string;
  handle: string;
  bubble_color?: BubbleColor;
  royal_decree?: string;
  owner_email: string;
  image_url: string | null;
  amount_cents: number;
}

export interface ModerationResult {
  allowed: boolean;
  reasons: string[];
  sanitizedUrl?: string;
}

export interface BidOutcome {
  ok: boolean;
  reason?: string;
  causedDethrone: boolean;
  tookDailyCrown: boolean;
  newRank: number;
  contenderSlug: string;
}
