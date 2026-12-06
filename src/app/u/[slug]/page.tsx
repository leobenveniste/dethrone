import type { Metadata } from "next";
import { Suspense } from "react";
import { ShareProfileClient } from "@/components/ShareProfileClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ogImage = `/api/og/${encodeURIComponent(slug)}`;

  return {
    title: `${slug} — Dethrone Contender`,
    description:
      "Boost this contender up the Dethrone leaderboard before the $1,000,000 Digital Amber freeze.",
    openGraph: {
      title: `${slug} on Dethrone`,
      description: "Claim the top of the internet before it freezes forever.",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage],
    },
  };
}

async function ContenderProfileResolver({ params }: PageProps) {
  const { slug } = await params;
  return <ShareProfileClient slug={slug} />;
}

export default function ContenderSharePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F5]" />}>
      <ContenderProfileResolver params={params} />
    </Suspense>
  );
}
