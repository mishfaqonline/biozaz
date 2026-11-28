"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/client";

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(num);
};

/**
 * Client pricing is fetched only after the server has verified the session and
 * the account's authorization. The price is never rendered into public HTML.
 */
const ClientPrice = ({ productId, className = "" }) => {
  const [price, setPrice] = useState(null);

  useEffect(() => {
    if (!supabase || !productId) return undefined;
    let cancelled = false;

    const loadPrice = async (session) => {
      if (!session?.access_token) {
        if (!cancelled) setPrice(null);
        return;
      }

      try {
        const res = await fetch(
          `/api/products/price?id=${encodeURIComponent(productId)}`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
            cache: "no-store"
          }
        );
        const json = await res.json();
        if (cancelled) return;
        setPrice(res.ok ? json?.data?.price ?? null : null);
      } catch {
        if (!cancelled) setPrice(null);
      }
    };

    supabase.auth.getSession().then(({ data }) => loadPrice(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      loadPrice(session);
    });

    return () => {
      cancelled = true;
      sub?.subscription?.unsubscribe();
    };
  }, [productId]);

  const formatted = formatPrice(price);
  if (!formatted) return null;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 text-sm font-semibold ${className}`}
    >
      Client Price: {formatted}
    </div>
  );
};

export default ClientPrice;
