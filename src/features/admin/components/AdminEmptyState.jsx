import React from "react";
import { Inbox } from "lucide-react";

export default function AdminEmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description,
  action
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-admin-line bg-slate-50/60 px-5 py-10 text-center">
      <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
