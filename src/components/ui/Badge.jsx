import React from "react";

const variants = {
  sky: "bg-sky-100 text-sky-700 border-sky-200",
  emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
  amber: "bg-amber-100 text-amber-700 border-amber-200",
  rose: "bg-rose-100 text-rose-700 border-rose-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200"
};

export default function Badge({ children, variant = "slate", className = "" }) {
  const style = variants[variant] || variants.slate;
  return (
    <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${style} ${className}`.trim()}>
      {children}
    </span>
  );
}
