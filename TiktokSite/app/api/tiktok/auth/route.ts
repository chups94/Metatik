import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const csrfState = Math.random().toString(36).substring(2);
  const params = new URLSearchParams({
    client_key: process.env.TIKTOK_CLIENT_KEY!,
    response_type: "code",
    scope: "user.info.basic,video.upload,video.publish",
    redirect_uri: process.env.TIKTOK_REDIRECT_URI!,
    state: csrfState,
  });

  const url = `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;

  const response = NextResponse.redirect(url);
  response.cookies.set("tiktok_csrf_state", csrfState, {
    httpOnly: true,
    secure: true,
    maxAge: 300,
    path: "/",
  });

  return response;
}
