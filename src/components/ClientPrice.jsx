"use client";

import React, { useEffect, useState } from "react";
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

const ClientPrice = ({ price, className = "" }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setIsClient(Boolean(data?.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsClient(Boolean(session));
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  if (!isClient) return null;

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
