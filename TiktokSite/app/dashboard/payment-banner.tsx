"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function PaymentBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (searchParams.get("payment") === "success") {
      setShow(true);
      // Clean the URL
      router.replace("/dashboard");
      const t = setTimeout(() => setShow(false), 6000);
      return () => clearTimeout(t);
    }
  }, [searchParams, router]);

  if (!show) return null;

  return (
    <div className="mb-6 flex items-center gap-3 rounded-xl border border-brand-teal/30 bg-brand-teal/10 px-4 py-3 text-sm text-brand-teal">
      <span className="text-lg">🎉</span>
      <span className="font-semibold">Paiement réussi ! Ton accès est actif. Les vidéos seront disponibles dans quelques instants.</span>
    </div>
  );
}
