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
  const rank = idx >= 0 ? idx + 1 : 1;

  const title = contender?.title ?? slug;
  const decree =
    contender?.royal_decree ??
    contender?.tagline ??
    "Claim the top of the internet before it freezes forever.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(180deg, #DCEBFF 0%, #F2EEFF 50%, #FFE9F3 100%)",
          padding: "96px 72px",
          fontFamily: "sans-serif",
          color: "#2B213A",
        }}
      >
        {/* Top Wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: "44px", fontWeight: 700 }}>👑 DETHRONE</div>
          <div
            style={{
              backgroundColor: "#FEF3C7",
              border: "4px solid #F59E0B",
              color: "#78350F",
              padding: "14px 32px",
              borderRadius: "999px",
              fontSize: "34px",
              fontWeight: 700,
            }}
          >
            RANK #{rank}
          </div>
        </div>

        {/* Center Flex Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "28px",
            backgroundColor: "#FFF2B8",
            border: "6px solid #F59E0B",
            borderRadius: "48px",
            padding: "72px 56px",
          }}
        >
          <div style={{ fontSize: "36px", fontWeight: 700, color: "#92400E" }}>
            {rank === 1 ? "I SEIZED THE #1 THRONE!" : "CHALLENGING FOR #1"}
          </div>
          <div style={{ fontSize: "84px", fontWeight: 700, lineHeight: 1.1 }}>
            {title}
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "28px",
              padding: "24px 36px",
              fontSize: "36px",
              color: "#5B4B70",
              fontWeight: 600,
            }}
          >
            &ldquo;{decree}&rdquo;
          </div>
        </div>

        {/* Footer CTA */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              backgroundColor: "#F79FB5",
              color: "#611132",
              padding: "22px 48px",
              borderRadius: "999px",
              fontSize: "40px",
              fontWeight: 700,
            }}
          >
            ⚔️ Can you dethrone me?
          </div>
          <div style={{ fontSize: "28px", color: "#5B4B70", fontWeight: 600 }}>
            Locks forever at $1,000,000
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
    }
  );
}
