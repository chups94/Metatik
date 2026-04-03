import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ZernioConnectResponse = {
  authUrl?: string;
};

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.ZERNIO_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "ZERNIO_API_KEY is missing." }, { status: 500 });
  }

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user?.zernioProfileId) {
    return NextResponse.json({ error: "No Zernio profile found for this user." }, { status: 400 });
  }

  const connectUrl = `https://zernio.com/api/v1/connect/tiktok?profileId=${encodeURIComponent(user.zernioProfileId)}`;

  const response = await fetch(connectUrl, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json(
      { error: `Zernio connect failed (${response.status}): ${text}` },
      { status: 502 },
    );
  }

  const data = (await response.json()) as ZernioConnectResponse;

  if (!data.authUrl) {
    return NextResponse.json({ error: "Zernio did not return authUrl." }, { status: 502 });
  }

  return NextResponse.redirect(data.authUrl);
}
