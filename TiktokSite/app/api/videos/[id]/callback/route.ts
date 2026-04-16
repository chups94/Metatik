import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["generating", "uploading", "published", "failed"];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const secret = request.headers.get("x-callback-secret");
  if (!secret || secret !== process.env.N8N_CALLBACK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { status, tiktokPostId, error } = body;

  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` }, { status: 400 });
  }

  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  await prisma.video.update({
    where: { id },
    data: {
      status,
      ...(tiktokPostId ? { tiktokPostId: String(tiktokPostId) } : {}),
      ...(error ? { errorMessage: String(error) } : {}),
    },
  });

  return NextResponse.json({ ok: true });
}