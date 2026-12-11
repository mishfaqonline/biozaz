import React from "react";

const TONES = {
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  rose: "border-rose-200 bg-rose-50 text-rose-700",
  sky: "border-sky-200 bg-sky-50 text-sky-700",
  slate: "border-slate-200 bg-slate-50 text-slate-600",
  violet: "border-violet-200 bg-violet-50 text-violet-700"
};

const DOT_TONES = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  slate: "bg-slate-400",
  violet: "bg-violet-500"
};

const STATUS_MAP = {
  active: { label: "Active", tone: "emerald" },
  inactive: { label: "Inactive", tone: "slate" },
  suspended: { label: "Suspended", tone: "rose" },
  expired: { label: "Expired", tone: "rose" },
  pending: { label: "Pending", tone: "amber" },
  open: { label: "Open", tone: "sky" },
  in_progress: { label: "In progress", tone: "amber" },
  closed: { label: "Closed", tone: "slate" },
  new: { label: "New", tone: "violet" },
  contacted: { label: "Contacted", tone: "sky" },
  quoted: { label: "Quoted", tone: "amber" },
  won: { label: "Won", tone: "emerald" },
  lost: { label: "Lost", tone: "rose" },
  urgent: { label: "Urgent", tone: "rose" },
  high: { label: "High", tone: "rose" },
  normal: { label: "Normal", tone: "sky" },
  low: { label: "Low", tone: "slate" },
  admin: { label: "Admin", tone: "violet" },
  client: { label: "Client", tone: "slate" }
};

export default function AdminStatusBadge({ status, label, tone, dot = true, className = "" }) {
  const key = String(status || "").toLowerCase();
  const config = STATUS_MAP[key] || { label: label || status || "—", tone: tone || "slate" };
  const resolvedTone = tone || config.tone;
  const resolvedLabel =
    label ||
    config.label ||
    key.replace(/_/g, " ").replace(/^\w/, (character) => character.toUpperCase()) ||
    "—";

  return (
    <span className={`admin-chip ${TONES[resolvedTone] || TONES.slate} ${className}`.trim()}>
      {dot ? (
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_TONES[resolvedTone] || DOT_TONES.slate}`}
          aria-hidden="true"
        />
      ) : null}
      {resolvedLabel}
    </span>
  );
}
