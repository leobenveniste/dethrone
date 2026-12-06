import { ImageResponse } from "next/og";
import { createInitialSeed } from "@/lib/mock-data";
import { sortContendersByRank } from "@/lib/game-engine";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const seed = createInitialSeed();
  const ranked = sortContendersByRank(seed.contenders);
  const idx = ranked.findIndex((c) => c.slug === slug);
  const contender = idx >= 0 ? ranked[idx] : null;
  const rank = idx >= 0 ? idx + 1 : null;

  const title = contender?.title ?? slug;
  const peak = contender ? `#${contender.peak_rank}` : "#1";
  const tagline =
    contender?.tagline ?? "Claim the top of the internet before it freezes forever.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF9F5",
          padding: "56px",
          fontFamily: "sans-serif",
          color: "#2B213A",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            <span>👑 DETHRONE</span>
          </div>

          <div
            style={{
              backgroundColor: "#FEF3C7",
              border: "3px solid #FCD34D",
              color: "#92400E",
              padding: "10px 24px",
              borderRadius: "999px",
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            {rank ? `RANK #${rank}` : "CONTENDER"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            backgroundColor: "#FFFFFF",
            border: "4px solid #EDE2F7",
            borderRadius: "36px",
            padding: "44px",
          }}
        >
          <div style={{ fontSize: "54px", fontWeight: 700, lineHeight: 1.15 }}>
            {title}
          </div>
          <div style={{ fontSize: "28px", color: "#5B4B70", lineHeight: 1.35 }}>
            {tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              backgroundColor: "#D1FAE5",
              border: "3px solid #6EE7B7",
              color: "#065F46",
              padding: "14px 28px",
              borderRadius: "999px",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            Peak Rank: {peak}
          </div>

          <div style={{ fontSize: "24px", color: "#5B4B70", fontWeight: 600 }}>
            Locks forever at $1,000,000
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
