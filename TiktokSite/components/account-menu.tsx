"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, LogIn, UserRound, UserRoundCheck } from "lucide-react";

type User = {
  id: string;
  email: string;
  fullName: string;
  tiktokHandle: string | null;
  phone: string | null;
};

type AuthMode = "login" | "register";

export default function AccountMenu() {
  const [open, setOpen] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [user, setUser] = useState<User | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [tiktokHandle, setTiktokHandle] = useState("");

  const loadUser = async () => {
    setLoadingUser(true);
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      const nextUser = data.user as User | null;
      setUser(nextUser);
      if (nextUser) {
        setFullName(nextUser.fullName ?? "");
        setPhone(nextUser.phone ?? "");
        setTiktokHandle(nextUser.tiktokHandle ?? "");
      }
    } finally {
      setLoadingUser(false);
    }
  };

  useEffect(() => {
    void loadUser();
  }, []);

  const onAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setPending(true);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          fullName,
          phone,
          tiktokHandle,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Authentication failed.");
        return;
      }

      setUser(data.user);
      setMessage("Connected successfully.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const onUpdateProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, tiktokHandle }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error ?? "Could not update profile.");
        return;
      }

      setUser(data.user);
      setMessage("Profile saved.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const onLogout = async () => {
    setPending(true);
    setMessage(null);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setPassword("");
      setMessage("Logged out.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="fixed right-5 top-5 z-50">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="neon-ring inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/90"
        type="button"
      >
        <UserRound className="h-4 w-4 text-neon-cyan" />
        Compte
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="mt-3 w-[min(92vw,360px)] rounded-2xl border border-white/10 bg-[#0d0914]/95 p-4 backdrop-blur"
          >
            {loadingUser ? (
              <div className="flex items-center gap-2 text-sm text-white/75">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading account...
              </div>
            ) : user ? (
              <>
                <div className="mb-4 flex items-center gap-2 rounded-lg bg-neon-green/15 p-2 text-sm text-neon-green">
                  <UserRoundCheck className="h-4 w-4" />
                  {user.email}
                </div>
                <form className="space-y-3" onSubmit={onUpdateProfile}>
                  <input
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-cyan/70"
                  />
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Phone"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-cyan/70"
                  />
                  <input
                    value={tiktokHandle}
                    onChange={(event) => setTiktokHandle(event.target.value)}
                    placeholder="TikTok handle (@username)"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-cyan/70"
                  />
                  <div className="flex gap-2">
                    <button
                      disabled={pending}
                      className="flex-1 rounded-lg border border-neon-cyan/50 bg-neon-cyan/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-neon-cyan disabled:opacity-60"
                      type="submit"
                    >
                      Save
                    </button>
                    <button
                      disabled={pending}
                      className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white/80 disabled:opacity-60"
                      onClick={onLogout}
                      type="button"
                    >
                      Logout
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="mb-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className={`rounded-md px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                      mode === "login" ? "bg-neon-cyan/20 text-neon-cyan" : "text-white/70"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className={`rounded-md px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                      mode === "register" ? "bg-neon-green/20 text-neon-green" : "text-white/70"
                    }`}
                  >
                    Register
                  </button>
                </div>
                <form className="space-y-3" onSubmit={onAuth}>
                  {mode === "register" && (
                    <input
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-green/70"
                    />
                  )}
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email"
                    type="email"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-green/70"
                  />
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                    type="password"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-neon-green/70"
                  />
                  <button
                    disabled={pending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neon-green/40 bg-neon-green/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-neon-green disabled:opacity-60"
                    type="submit"
                  >
                    {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                    {mode === "login" ? "Login" : "Create account"}
                  </button>
                </form>
              </>
            )}

            {message && <p className="mt-3 text-xs text-white/75">{message}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
