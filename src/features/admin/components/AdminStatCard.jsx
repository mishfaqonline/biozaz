"use client";

import React from "react";
import { useCountUp } from "./useCountUp";

const TONES = {
  blue: {
    tile: "bg-admin-blue-soft text-admin-blue",
    accent: "bg-admin-blue"
  },
  teal: {
    tile: "bg-admin-teal-soft text-admin-teal",
    accent: "bg-admin-teal"
  },
  amber: {
    tile: "bg-admin-amber-soft text-admin-amber",
    accent: "bg-amber-500"
  },
  emerald: {
    tile: "bg-emerald-50 text-emerald-600",
    accent: "bg-emerald-500"
  },
  rose: {
    tile: "bg-admin-rose-soft text-admin-rose",
    accent: "bg-rose-500"
  }
};

export default function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
  loading = false,
  className = ""
}) {
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const animated = useCountUp(loading ? 0 : numericValue);
  const styles = TONES[tone] || TONES.blue;

  if (loading) {
    return (
      <div className={`admin-card p-4 sm:p-5 ${className}`.trim()} aria-hidden="true">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="admin-skeleton h-3 w-24" />
            <div className="admin-skeleton mt-3 h-8 w-16" />
            <div className="admin-skeleton mt-3 h-3 w-32" />
          </div>
          <div className="admin-skeleton h-10 w-10 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <article
      className={`admin-card admin-card-hover group relative overflow-hidden p-4 sm:p-5 ${className}`.trim()}
    >
      <span
        className={`absolute inset-x-0 top-0 h-0.5 ${styles.accent} opacity-0 transition-opacity group-hover:opacity-100`}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-slate-500">
            {label}
          </p>
          <p className="admin-count mt-2 text-3xl font-semibold leading-none text-admin-ink">
            {animated}
          </p>
          {hint ? <p className="mt-2 text-xs leading-5 text-admin-muted">{hint}</p> : null}
        </div>
        {Icon ? (
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.tile}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
    </article>
  );
}
