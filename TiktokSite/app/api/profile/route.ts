import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) return NextResponse.json({ profile: null });

  const profile = await prisma.creativeProfile.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ profile });
}

export async function PUT(request: NextRequest) {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await request.json();
  const description = String(body.description ?? "").trim().slice(0, 500);
  const style = body.style || null;
  const tone = body.tone || null;
  const language = body.language || "fr";

  const profile = await prisma.creativeProfile.upsert({
    where: { userId: user.id },
    update: { description, style, tone, language },
    create: { userId: user.id, description, style, tone, language },
  });

  return NextResponse.json({ profile });
}
