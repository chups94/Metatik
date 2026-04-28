"use client";

import { useEffect, useState } from "react";

type Plan = "free" | "pro" | "business";

export function useSubscription() {
  const [plan, setPlan] = useState<Plan>("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        const p = d?.subscription?.plan;
        if (p === "pro" || p === "business") setPlan(p as Plan);
        else setPlan("free");
      })
      .catch(() => setPlan("free"))
      .finally(() => setLoading(false));
  }, []);

  return { plan, loading };
}
