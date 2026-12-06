import { describe, expect, it } from "vitest";
import { validateContenderSubmission } from "../moderation";
import { createInitialSeed } from "../mock-data";
import {
  applyBidToSnapshot,
  applyCheerToSnapshot,
  sortContendersByRank,
} from "../game-engine";

describe("validateContenderSubmission", () => {
  it("accepts a clean HTTPS contender submission", () => {
    const res = validateContenderSubmission({
      title: "MochiCloud AI",
      tagline: "Cozy GPUs for indie apps",
      url: "https://mochicloud.example.com",
      handle: "@mochicloud",
      imageMime: "image/png",
      imageBytes: 1024 * 200,
    });
    expect(res.allowed).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });

  it("rejects non-HTTPS URLs and URL shorteners", () => {
    const httpRes = validateContenderSubmission({
      title: "Test App",
      url: "http://example.com",
    });
    expect(httpRes.allowed).toBe(false);

    const shortRes = validateContenderSubmission({
      title: "Test App",
      url: "https://bit.ly/abc123",
    });
    expect(shortRes.allowed).toBe(false);
  });

  it("rejects oversized images and invalid MIME types", () => {
    const res = validateContenderSubmission({
      title: "Test App",
      url: "https://example.com",
      imageMime: "image/gif",
      imageBytes: 5 * 1024 * 1024,
    });
    expect(res.allowed).toBe(false);
    expect(res.reasons.length).toBeGreaterThanOrEqual(2);
  });
});

describe("game-engine", () => {
  it("dethrones #1 when a challenger boosts past the current king", () => {
    const seed = createInitialSeed();
    const rankedBefore = sortContendersByRank(seed.contenders);
    const currentKing = rankedBefore[0];
    const challenger = rankedBefore[1];

    const boostNeeded =
      currentKing.total_spent_cents - challenger.total_spent_cents + 100;

    const { next, outcome } = applyBidToSnapshot(seed, {
      mode: "boost",
      contenderId: challenger.id,
      amount_cents: boostNeeded,
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.causedDethrone).toBe(true);
    expect(outcome.newRank).toBe(1);
    expect(next.gameState.current_king_id).toBe(challenger.id);
    expect(next.bids[0].caused_dethrone).toBe(true);
  });

  it("activates overtime at $995k+ and rejects bids when frozen", () => {
    const seed = createInitialSeed();
    const hugeAmount = 90000000; // $900,000

    const { next, outcome } = applyBidToSnapshot(seed, {
      mode: "new",
      draft: {
        title: "Mega Whale",
        tagline: "Going for the Digital Amber crown",
        url: "https://megawhale.example.com",
        handle: "@whale",
        owner_email: "whale@example.com",
        image_url: null,
        amount_cents: hugeAmount,
      },
    });

    expect(outcome.ok).toBe(true);
    expect(next.gameState.overtime_ends_at).not.toBeNull();

    // Force-freeze and verify new bids are rejected
    const frozenSnapshot = {
      ...next,
      gameState: { ...next.gameState, is_frozen: true },
    };
    const blocked = applyBidToSnapshot(frozenSnapshot, {
      mode: "boost",
      contenderId: seed.contenders[0].id,
      amount_cents: 100,
    });
    expect(blocked.outcome.ok).toBe(false);
  });

  it("increments cheer_count and persists royal_decree", () => {
    const seed = createInitialSeed();
    const cheered = applyCheerToSnapshot(seed, seed.contenders[0].id);
    expect(cheered.contenders[0].cheer_count).toBe(
      seed.contenders[0].cheer_count + 1
    );

    const { next, outcome } = applyBidToSnapshot(seed, {
      mode: "new",
      draft: {
        title: "Decree King",
        tagline: "Kneel!",
        royal_decree: "Kneel!",
        url: "https://decree.example.com",
        handle: "",
        owner_email: "king@example.com",
        image_url: null,
        amount_cents: 1000,
      },
    });
    expect(outcome.ok).toBe(true);
    const created = next.contenders.find((c) => c.title === "Decree King");
    expect(created?.royal_decree).toBe("Kneel!");
  });
});
