"use client";

import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type { Appearance } from "@stripe/stripe-js";
import { useLang } from "@/components/language-provider";

const T = {
  fr: {
    paymentError: "Erreur de paiement.",
    processing: "Traitement…",
    subscribe: "S'abonner →",
    buy: "Acheter →",
    initError: "Impossible d'initialiser le paiement.",
    networkError: "Erreur réseau.",
    manage: "Gérer mon abonnement →",
    loadingForm: "Chargement du formulaire de paiement…",
  },
  en: {
    paymentError: "Payment error.",
    processing: "Processing…",
    subscribe: "Subscribe →",
    buy: "Buy →",
    initError: "Couldn't initialize the payment.",
    networkError: "Network error.",
    manage: "Manage my subscription →",
    loadingForm: "Loading the payment form…",
  },
};

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const appearance: Appearance = {
  theme: "night",
  variables: {
    colorPrimary: "#FF0050",
    colorBackground: "#141414",
    colorText: "#ffffff",
    colorTextSecondary: "#888888",
    colorDanger: "#ff4444",
    fontFamily: "Plus Jakarta Sans, sans-serif",
    borderRadius: "8px",
    spacingUnit: "4px",
  },
};

type Props = {
  mode: "subscription" | "pack";
  priceId: string;
  billingCycle: "monthly" | "annual";
  plan: string | null;
  email: string;
};

function PaymentForm({ mode, returnUrl }: { mode: "subscription" | "pack"; returnUrl: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = T[useLang().lang];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message ?? t.paymentError);
      setLoading(false);
      return;
    }

    const confirmFn = mode === "subscription"
      ? stripe.confirmPayment
      : stripe.confirmPayment;

    const { error: confirmError } = await confirmFn({
      elements,
      confirmParams: { return_url: returnUrl },
    });

    if (confirmError) {
      setError(confirmError.message ?? t.paymentError);
      setLoading(false);
    }
    // On success Stripe redirects — no need to handle here
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PaymentElement options={{ layout: "tabs" }} />

      {error && (
        <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || !stripe || !elements}
        className="btn-glow w-full rounded-xl bg-accent py-3.5 font-display text-sm font-bold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            {t.processing}
          </span>
        ) : mode === "subscription" ? (
          t.subscribe
        ) : (
          t.buy
        )}
      </button>
    </form>
  );
}

export default function CheckoutForm({ mode, priceId, billingCycle, plan, email }: Props) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const { lang } = useLang();
  const t = T[lang];

  void email; // passed for display in parent

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "https://metatik.fr";
  const returnUrl = `${appUrl}/dashboard?payment=success`;

  useEffect(() => {
    const endpoint =
      mode === "subscription"
        ? "/api/stripe/create-subscription"
        : "/api/stripe/create-pack-payment";

    const body =
      mode === "subscription"
        ? { priceId, billingCycle }
        : { priceId };

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.clientSecret) {
          setClientSecret(d.clientSecret);
        } else {
          setAlreadySubscribed(d.code === "ALREADY_SUBSCRIBED");
          setInitError(d.error ?? t.initError);
        }
      })
      .catch(() => setInitError(t.networkError));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  void plan;

  if (initError) {
    return (
      <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-400">
        {initError}
        {alreadySubscribed && (
          <a href="/dashboard/settings" className="ml-2 font-semibold underline">
            {t.manage}
          </a>
        )}
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-ink-faint">
        <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        {t.loadingForm}
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{ clientSecret, appearance, locale: lang }}
    >
      <PaymentForm mode={mode} returnUrl={returnUrl} />
    </Elements>
  );
}
