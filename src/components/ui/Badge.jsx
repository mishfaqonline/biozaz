import React from "react";

const variants = {
  sky: "bg-brand-mist text-brand-teal border-brand-teal/20",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  navy: "bg-[#163b5c] text-white border-[#163b5c]"
};

export default function Badge({ children, variant = "slate", className = "" }) {
  const style = variants[variant] || variants.slate;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${style} ${className}`.trim()}>
      {children}
    </span>
  );
}
