import React from "react";

export default function EmptyState({ title, description }) {
  return (
    <div className="text-center py-10">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {description ? <p className="text-xs text-slate-500 mt-1">{description}</p> : null}
    </div>
  );
}
