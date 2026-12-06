import type { ModerationResult } from "@/types/dethrone";

const BLOCKED_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rebrand.ly",
  "shorturl.at",
  "rb.gy",
]);

const BLOCKED_DOMAIN_KEYWORDS = [
  "pornhub",
  "xvideos",
  "xnxx",
  "onlyfans",
  "chaturbate",
  "redtube",
  "youporn",
  "brazzers",
  "malware",
  "phishing",
];

const PROFANITY_TERMS = [
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigger",
  "faggot",
  "retard",
  "porn",
  "nsfw",
  "scam",
];

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB

export function validateContenderSubmission(input: {
  title?: string;
  tagline?: string;
  url?: string;
  handle?: string;
  imageMime?: string;
  imageBytes?: number;
}): ModerationResult {
  const reasons: string[] = [];
  const title = (input.title ?? "").trim();
  const tagline = (input.tagline ?? "").trim();
  const handle = (input.handle ?? "").trim();
  const rawUrl = (input.url ?? "").trim();

  if (title.length < 2 || title.length > 60) {
    reasons.push("Title must be between 2 and 60 characters.");
  }

  if (tagline.length > 120) {
    reasons.push("Tagline cannot exceed 120 characters.");
  }

  if (handle.length > 160) {
    reasons.push("Social profile URL cannot exceed 160 characters.");
  }

  // Validate HTTPS URL
  let sanitizedUrl: string | undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      reasons.push("URL must start with https:// for safety.");
    } else {
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      if (BLOCKED_SHORTENERS.has(host)) {
        reasons.push("URL shorteners are not allowed. Use your direct domain.");
      }
      if (BLOCKED_DOMAIN_KEYWORDS.some((kw) => host.includes(kw))) {
        reasons.push("This domain is not permitted on Dethrone.");
      }
      sanitizedUrl = parsed.toString();
    }
  } catch {
    reasons.push("Please enter a valid https:// URL.");
  }

  // Profanity check across text fields
  const combined = `${title} ${tagline} ${handle}`.toLowerCase();
  const matchedProfanity = PROFANITY_TERMS.some((term) => {
    const pattern = new RegExp(`\\b${term}\\b`, "i");
    return pattern.test(combined);
  });
  if (matchedProfanity) {
    reasons.push("Please keep titles, taglines, and handles clean and friendly.");
  }

  // Image validation (if provided)
  if (input.imageMime && !ALLOWED_IMAGE_MIME_TYPES.has(input.imageMime)) {
    reasons.push("Logo must be a PNG, JPG, or WebP image.");
  }
  if (typeof input.imageBytes === "number" && input.imageBytes > MAX_IMAGE_BYTES) {
    reasons.push("Logo image must be 2MB or smaller.");
  }

  return {
    allowed: reasons.length === 0,
    reasons,
    sanitizedUrl,
  };
}
