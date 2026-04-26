import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    redirect("/sign-in");
  }

  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    console.error("TikTok OAuth error:", error, searchParams.get("error_description"));
    redirect("/?tiktok=error");
  }

  const storedState = request.cookies.get("tiktok_csrf_state")?.value;
  if (!state || state !== storedState) {
    console.error("CSRF state mismatch");
    redirect("/?tiktok=error");
  }

  if (!code) {
    redirect("/?tiktok=error");
  }

  try {
    const tokenResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_key: process.env.TIKTOK_CLIENT_KEY!,
        client_secret: process.env.TIKTOK_CLIENT_SECRET!,
        code: code!,
        grant_type: "authorization_code",
        redirect_uri: process.env.TIKTOK_REDIRECT_URI!,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      console.error("Token exchange failed:", tokenData);
      redirect("/?tiktok=error");
    }

    const { access_token, refresh_token, expires_in, refresh_expires_in, open_id } = tokenData;

    let displayName = null;
    let avatarUrl = null;

    try {
      const userInfoResponse = await fetch(
        "https://open.tiktokapis.com/v2/user/info/?fields=display_name,avatar_url",
        { headers: { Authorization: `Bearer ${access_token}` } },
      );
      const userInfo = await userInfoResponse.json();
      displayName = userInfo?.data?.user?.display_name || null;
      avatarUrl = userInfo?.data?.user?.avatar_url || null;
    } catch (e) {
      console.warn("Could not fetch TikTok user info:", e);
    }

    const user = await prisma.user.findUnique({ where: { clerkUserId } });

    if (!user) {
      redirect("/?tiktok=error");
    }

    // Check if this TikTok open_id is already linked to a DIFFERENT user
    const existingAccount = await prisma.tikTokAccount.findUnique({
      where: { tiktokOpenId: open_id },
    });

    if (existingAccount && existingAccount.userId !== user!.id) {
      console.error("TikTok account already linked to another user");
      redirect("/dashboard?error=tiktok_already_linked");
    }

    // If current user already has a different TikTok account, remove it first
    await prisma.tikTokAccount.deleteMany({
      where: { userId: user!.id, NOT: { tiktokOpenId: open_id } },
    });

    await prisma.tikTokAccount.upsert({
      where: { tiktokOpenId: open_id },
      update: {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: new Date(Date.now() + expires_in * 1000),
        refreshExpiresAt: new Date(Date.now() + refresh_expires_in * 1000),
        displayName,
        avatarUrl,
        userId: user!.id,
      },
      create: {
        tiktokOpenId: open_id,
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: new Date(Date.now() + expires_in * 1000),
        refreshExpiresAt: new Date(Date.now() + refresh_expires_in * 1000),
        displayName,
        avatarUrl,
        userId: user!.id,
      },
    });

    redirect("/?tiktok=success");
  } catch (error) {
    // redirect() in Next.js throws internally — must re-throw so it isn't swallowed
    if ((error as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("TikTok callback error:", error);
    redirect("/?tiktok=error");
  }
}
