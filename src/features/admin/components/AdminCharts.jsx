"use client";

import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return mounted;
}

export function DonutChart({ data = [], centerLabel = "Total", centerValue, size = 168, ariaLabel }) {
  const mounted = useMounted();
  const items = data.filter((item) => Number(item.value) > 0);
  const total = items.reduce((sum, item) => sum + Number(item.value), 0);

  if (!items.length) {
    return (
      <p className="rounded-lg border border-dashed border-admin-line bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
        No data available yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          role="img"
          aria-label={ariaLabel || `${centerLabel}: ${total}`}
          className="-rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#EEF2F7"
            strokeWidth="11"
          />
          {items.map((item, index) => {
            const value = Number(item.value);
            const length = (value / total) * CIRCUMFERENCE;
            const dashOffset = -items
              .slice(0, index)
              .reduce((sum, previous) => sum + (Number(previous.value) / total) * CIRCUMFERENCE, 0);
            return (
              <circle
                key={item.label}
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke={item.color || "#1D4ED8"}
                strokeWidth="11"
                strokeLinecap="butt"
                strokeDasharray={mounted ? `${length} ${CIRCUMFERENCE - length}` : `0 ${CIRCUMFERENCE}`}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dasharray 850ms cubic-bezier(0.22, 1, 0.36, 1)" }}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="admin-count text-2xl font-semibold leading-none text-admin-ink">
            {centerValue ?? total}
          </span>
          <span className="mt-1 max-w-[90px] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            {centerLabel}
          </span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-2">
        {items.map((item) => {
          const percentage = Math.round((Number(item.value) / total) * 100);
          return (
            <li key={item.label} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-2 text-slate-600">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color || "#1D4ED8" }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 font-semibold text-slate-800">
                {item.value}
                <span className="ml-1 font-normal text-slate-500">({percentage}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DistributionBars({ data = [], emptyLabel = "No data available yet." }) {
  const mounted = useMounted();
  const items = data.filter((item) => Number(item.value) > 0);
  const max = Math.max(...items.map((item) => Number(item.value)), 1);

  if (!items.length) {
    return (
      <p className="rounded-lg border border-dashed border-admin-line bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul className="space-y-3.5">
      {items.map((item) => {
        const width = Math.max(4, Math.round((Number(item.value) / max) * 100));
        return (
          <li key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-slate-600">{item.label}</span>
              <span className="shrink-0 font-semibold text-slate-800">{item.value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{
                  width: mounted ? `${width}%` : "0%",
                  backgroundColor: item.color || "#1D4ED8",
                  transition: "width 850ms cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function RatingSummary({ items = [] }) {
  const count = items.length;
  const average = count
    ? items.reduce((sum, item) => sum + Number(item.rating || 0), 0) / count
    : 0;
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    label: `${rating} star${rating === 1 ? "" : "s"}`,
    value: items.filter((item) => Number(item.rating) === rating).length,
    color:
      rating >= 4 ? "#059669" : rating === 3 ? "#D97706" : "#E11D48"
  }));

  return (
    <div className="grid gap-5 sm:grid-cols-[auto,1fr] sm:items-center">
      <div className="flex flex-col items-center justify-center rounded-xl border border-admin-line bg-slate-50/70 px-5 py-4 text-center">
        <span className="admin-count text-3xl font-semibold text-admin-ink">
          {count ? average.toFixed(1) : "—"}
        </span>
        <span className="mt-1 flex items-center gap-0.5" aria-label={`Average rating ${average.toFixed(1)} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                count && average >= star - 0.5
                  ? "fill-amber-400 text-amber-400"
                  : "fill-slate-200 text-slate-200"
              }`}
              aria-hidden="true"
            />
          ))}
        </span>
        <span className="mt-1 text-[11px] font-medium text-slate-500">
          {count} response{count === 1 ? "" : "s"}
        </span>
      </div>
      <DistributionBars data={distribution} emptyLabel="No feedback yet." />
    </div>
  );
}
