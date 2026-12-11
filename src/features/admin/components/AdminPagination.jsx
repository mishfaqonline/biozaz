"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminPagination({ page, totalPages, onChange, totalItems, pageSize }) {
  const safeTotal = Math.max(1, totalPages);
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <nav
      className="mt-4 flex flex-col gap-3 border-t border-admin-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Pagination"
    >
      <p className="text-xs font-medium text-slate-500" aria-live="polite">
        {totalItems === 0 ? "No results" : `Showing ${from}–${to} of ${totalItems}`}
      </p>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-admin-line bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page <= 1}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>
        <span className="px-1 text-xs font-semibold text-slate-600">
          Page {Math.min(page, safeTotal)} of {safeTotal}
        </span>
        <button
          type="button"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-admin-line bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => onChange(Math.min(safeTotal, page + 1))}
          disabled={page >= safeTotal}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
