"use client";

import PublicHeader from "./public-header";
import Sidebar from "./sidebar";

type AppShellProps = {
  isSignedIn: boolean;
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
  children: React.ReactNode;
};

export default function AppShell({
  isSignedIn,
  tiktokConnected,
  tiktokDisplayName,
  tiktokAvatarUrl,
  children,
}: AppShellProps) {
  if (!isSignedIn) {
    return (
      <>
        <div className="bg-particles" />
        <PublicHeader />
        <div className="relative z-10">{children}</div>
      </>
    );
  }

  return (
    <div className="flex min-h-screen">
      <div className="bg-particles" />
      <Sidebar
        tiktokConnected={tiktokConnected}
        tiktokDisplayName={tiktokDisplayName}
        tiktokAvatarUrl={tiktokAvatarUrl}
      />
      <div className="relative z-10 ml-60 min-h-screen flex-1">
        {children}
      </div>
    </div>
  );
}
