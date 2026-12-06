import { NextResponse } from "next/server";
import { validateContenderSubmission } from "@/lib/moderation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = validateContenderSubmission({
      title: body.title,
      tagline: body.tagline,
      url: body.url,
      handle: body.handle,
      imageMime: body.imageMime,
      imageBytes: body.imageBytes,
    });

    return NextResponse.json(result, {
      status: result.allowed ? 200 : 422,
    });
  } catch {
    return NextResponse.json(
      { allowed: false, reasons: ["Invalid moderation request payload."] },
      { status: 400 }
    );
  }
}
