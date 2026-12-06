-- Seed initial game_state and starter contenders for a fresh Supabase database
INSERT INTO game_state (id, total_pot_cents, target_pot_cents, is_frozen, daily_reset_at)
VALUES (
  1,
  14285000,
  100000000,
  FALSE,
  date_trunc('day', NOW() AT TIME ZONE 'UTC') + INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO contenders (slug, title, tagline, url, handle, owner_email, total_spent_cents, daily_spent_cents, peak_rank, total_reign_seconds, crowned_at)
VALUES
  ('mochi-cloud', 'MochiCloud AI', 'Tiny pastel cloud GPUs for indie makers & cozy apps.', 'https://mochicloud.example.com', '@mochicloud', 'hello@mochicloud.example.com', 4850000, 125000, 1, 51729, NOW() - INTERVAL '14 hours 22 minutes'),
  ('matcha-notes', 'MatchaNotes', 'Calm, keyboard-first markdown notebooks with zero bloat.', 'https://matchanotes.example.com', '@matchanotes', 'team@matchanotes.example.com', 3120000, 95000, 1, 84210, NULL),
  ('boba-pay', 'BobaPay', 'Instant tip jars & micro-checkout for digital creators.', 'https://bobapay.example.com', '@bobapay', 'hi@bobapay.example.com', 2140000, 180000, 2, 12400, NULL),
  ('pixel-bunny', 'PixelBunny Studio', 'Hand-crafted kawaii icon packs & cozy game UI kits.', 'https://pixelbunny.example.com', '@pixelbunny', 'art@pixelbunny.example.com', 1650000, 42000, 2, 6200, NULL),
  ('starlight-db', 'StarlightDB', 'Zero-config serverless Postgres that scales in milliseconds.', 'https://starlightdb.example.com', '@starlightdb', 'ops@starlightdb.example.com', 1120000, 30000, 3, 0, NULL)
ON CONFLICT (slug) DO NOTHING;

UPDATE game_state
SET
  current_king_id = (SELECT id FROM contenders WHERE slug = 'mochi-cloud' LIMIT 1),
  current_daily_king_id = (SELECT id FROM contenders WHERE slug = 'boba-pay' LIMIT 1)
WHERE id = 1;
