-- Dethrone Initial Schema & Atomic Bid Settlement
-- Compatible with Supabase PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Global game state (single row id = 1)
CREATE TABLE IF NOT EXISTS game_state (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  total_pot_cents BIGINT NOT NULL DEFAULT 0,
  target_pot_cents BIGINT NOT NULL DEFAULT 100000000, -- $1,000,000.00
  is_frozen BOOLEAN NOT NULL DEFAULT FALSE,
  frozen_at TIMESTAMPTZ,
  overtime_ends_at TIMESTAMPTZ,
  current_king_id UUID,
  current_daily_king_id UUID,
  daily_reset_at TIMESTAMPTZ NOT NULL DEFAULT (date_trunc('day', NOW() AT TIME ZONE 'UTC') + INTERVAL '1 day')
);

-- 2. Leaderboard entries (Contenders)
CREATE TABLE IF NOT EXISTS contenders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title VARCHAR(60) NOT NULL,
  tagline VARCHAR(120),
  url TEXT NOT NULL,
  image_url TEXT,
  handle VARCHAR(160),
  bubble_color TEXT,
  royal_decree VARCHAR(80),
  cheer_count BIGINT NOT NULL DEFAULT 0,
  owner_email TEXT NOT NULL,
  total_spent_cents BIGINT NOT NULL DEFAULT 0,
  daily_spent_cents BIGINT NOT NULL DEFAULT 0,
  daily_cycle_date DATE NOT NULL DEFAULT CURRENT_DATE,
  peak_rank INT NOT NULL DEFAULT 999,
  total_reign_seconds BIGINT NOT NULL DEFAULT 0,
  crowned_at TIMESTAMPTZ, -- non-null only while currently #1
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden_moderation')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Immutable ledger of all payments / boosts
CREATE TABLE IF NOT EXISTS bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contender_id UUID NOT NULL REFERENCES contenders(id) ON DELETE CASCADE,
  payment_session_id TEXT UNIQUE NOT NULL,
  amount_cents BIGINT NOT NULL CHECK (amount_cents >= 100),
  is_boost BOOLEAN NOT NULL DEFAULT FALSE,
  caused_dethrone BOOLEAN NOT NULL DEFAULT FALSE,
  previous_king_title VARCHAR(60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast ranking queries
CREATE INDEX IF NOT EXISTS idx_contenders_total_spent
  ON contenders (total_spent_cents DESC, updated_at ASC)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_contenders_daily_spent
  ON contenders (daily_cycle_date, daily_spent_cents DESC)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_bids_created_at
  ON bids (created_at DESC);

-- Enable Row-Level Security
ALTER TABLE game_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE contenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;

-- Public read-only access
CREATE POLICY "Public read game_state"
  ON game_state FOR SELECT USING (true);

CREATE POLICY "Public read active contenders"
  ON contenders FOR SELECT USING (status = 'active');

CREATE POLICY "Public read bids"
  ON bids FOR SELECT USING (true);

-- Atomic Bid Processing RPC (called by webhook / server with service_role)
CREATE OR REPLACE FUNCTION process_successful_bid(
  p_contender_id UUID,
  p_payment_session_id TEXT,
  p_amount_cents BIGINT,
  p_is_boost BOOLEAN DEFAULT FALSE
)
RETURNS TABLE (
  ok BOOLEAN,
  reason TEXT,
  caused_dethrone BOOLEAN,
  is_now_frozen BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_state game_state%ROWTYPE;
  v_old_king contenders%ROWTYPE;
  v_new_king contenders%ROWTYPE;
  v_daily_king contenders%ROWTYPE;
  v_today DATE := (NOW() AT TIME ZONE 'UTC')::DATE;
  v_elapsed BIGINT;
  v_caused_dethrone BOOLEAN := FALSE;
  v_prev_king_title VARCHAR(60) := NULL;
BEGIN
  IF p_amount_cents < 100 THEN
    RETURN QUERY SELECT FALSE, 'Minimum bid is $1.00 (100 cents)', FALSE, FALSE;
    RETURN;
  END IF;

  -- Lock singleton game_state row
  SELECT * INTO v_state FROM game_state WHERE id = 1 FOR UPDATE;
  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 'Game state not initialized', FALSE, FALSE;
    RETURN;
  END IF;

  IF v_state.is_frozen THEN
    RETURN QUERY SELECT FALSE, 'Game is permanently frozen in Digital Amber', FALSE, TRUE;
    RETURN;
  END IF;

  -- Idempotency check
  IF EXISTS (SELECT 1 FROM bids WHERE payment_session_id = p_payment_session_id) THEN
    RETURN QUERY SELECT TRUE, 'Already processed', FALSE, v_state.is_frozen;
    RETURN;
  END IF;

  -- Update contender totals and daily cycle
  UPDATE contenders
  SET
    total_spent_cents = total_spent_cents + p_amount_cents,
    daily_spent_cents = CASE
      WHEN daily_cycle_date = v_today THEN daily_spent_cents + p_amount_cents
      ELSE p_amount_cents
    END,
    daily_cycle_date = v_today,
    updated_at = NOW()
  WHERE id = p_contender_id;

  -- Update global pot
  UPDATE game_state
  SET total_pot_cents = total_pot_cents + p_amount_cents
  WHERE id = 1
  RETURNING * INTO v_state;

  -- Determine current #1 king
  SELECT * INTO v_new_king
  FROM contenders
  WHERE status = 'active'
  ORDER BY total_spent_cents DESC, updated_at ASC
  LIMIT 1;

  IF v_state.current_king_id IS DISTINCT FROM v_new_king.id THEN
    v_caused_dethrone := TRUE;

    IF v_state.current_king_id IS NOT NULL THEN
      SELECT * INTO v_old_king FROM contenders WHERE id = v_state.current_king_id FOR UPDATE;
      IF FOUND THEN
        v_prev_king_title := v_old_king.title;
        v_elapsed := GREATEST(0, EXTRACT(EPOCH FROM (NOW() - COALESCE(v_old_king.crowned_at, NOW())))::BIGINT);
        UPDATE contenders
        SET
          total_reign_seconds = total_reign_seconds + v_elapsed,
          crowned_at = NULL
        WHERE id = v_old_king.id;
      END IF;
    END IF;

    UPDATE contenders
    SET
      crowned_at = NOW(),
      peak_rank = 1
    WHERE id = v_new_king.id;

    UPDATE game_state
    SET current_king_id = v_new_king.id
    WHERE id = 1;
  END IF;

  -- Determine today's Daily Crown holder
  SELECT * INTO v_daily_king
  FROM contenders
  WHERE status = 'active' AND daily_cycle_date = v_today
  ORDER BY daily_spent_cents DESC, updated_at ASC
  LIMIT 1;

  IF FOUND THEN
    UPDATE game_state
    SET
      current_daily_king_id = v_daily_king.id,
      daily_reset_at = (date_trunc('day', NOW() AT TIME ZONE 'UTC') + INTERVAL '1 day')
    WHERE id = 1;
  END IF;

  -- Record immutable bid
  INSERT INTO bids (
    contender_id,
    payment_session_id,
    amount_cents,
    is_boost,
    caused_dethrone,
    previous_king_title
  ) VALUES (
    p_contender_id,
    p_payment_session_id,
    p_amount_cents,
    p_is_boost,
    v_caused_dethrone,
    v_prev_king_title
  );

  -- Anti-sniping overtime ($995,000+) & Digital Amber Freeze ($1,000,000+)
  SELECT * INTO v_state FROM game_state WHERE id = 1 FOR UPDATE;

  IF v_state.total_pot_cents >= 99500000 THEN
    UPDATE game_state
    SET overtime_ends_at = GREATEST(COALESCE(overtime_ends_at, NOW()), NOW() + INTERVAL '2 minutes')
    WHERE id = 1
    RETURNING * INTO v_state;
  END IF;

  IF v_state.total_pot_cents >= v_state.target_pot_cents
     AND (v_state.overtime_ends_at IS NULL OR NOW() >= v_state.overtime_ends_at) THEN
    UPDATE game_state
    SET is_frozen = TRUE, frozen_at = NOW()
    WHERE id = 1
    RETURNING * INTO v_state;
  END IF;

  RETURN QUERY SELECT TRUE, 'Processed', v_caused_dethrone, v_state.is_frozen;
END;
$$;

-- Enable Supabase Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE game_state;
ALTER PUBLICATION supabase_realtime ADD TABLE contenders;
ALTER PUBLICATION supabase_realtime ADD TABLE bids;

-- Free daily Royal Cheer RPC
CREATE OR REPLACE FUNCTION increment_royal_cheer(p_contender_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE contenders
  SET cheer_count = cheer_count + 1
  WHERE id = p_contender_id AND status = 'active';
END;
$$;
