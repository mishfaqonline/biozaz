"use client";

import React, { useMemo, useState } from "react";
import { MessageSquareQuote, RefreshCw, Star } from "lucide-react";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminStatusBadge from "./AdminStatusBadge";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";
import { RatingSummary } from "./AdminCharts";
import Button from "../../../components/ui/Button";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function AdminFeedbackPanel({
  feedbackItems = [],
  loading = false,
  error = "",
  onRefresh
}) {
  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return feedbackItems
      .filter((item) => {
        const matchesQuery =
          !term ||
          [item.client_name, item.hospital_name, item.message]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(term);
        const rating = Number(item.rating || 0);
        const matchesRating =
          ratingFilter === "all" ||
          (ratingFilter === "positive" && rating >= 4) ||
          (ratingFilter === "neutral" && rating === 3) ||
          (ratingFilter === "negative" && rating <= 2);
        return matchesQuery && matchesRating;
      })
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [feedbackItems, query, ratingFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const update = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="Engagement"
        title="Client feedback"
        description="Ratings and comments submitted by clients through the portal. Average and distribution are calculated from live records."
        actions={
          <Button
            type="button"
            variant="secondary"
            className="min-h-[42px] px-4 py-2.5"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw className={`mr-1.5 h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {feedbackItems.length ? (
        <AdminPanel className="mb-5" title="Rating summary" description="Overall client sentiment from all feedback records.">
          <RatingSummary items={feedbackItems} />
        </AdminPanel>
      ) : null}

      <AdminPanel bodyClassName="p-4 sm:p-5">
        <AdminToolbar
          resultLabel={`${filtered.length} response${filtered.length === 1 ? "" : "s"} found`}
        >
          <AdminSearch
            value={query}
            onChange={update(setQuery)}
            placeholder="Search by client, hospital or comment"
            label="Search feedback"
          />
          <AdminFilter
            label="Filter feedback by rating"
            value={ratingFilter}
            onChange={update(setRatingFilter)}
            options={[
              { value: "all", label: "All ratings" },
              { value: "positive", label: "Positive (4–5)" },
              { value: "neutral", label: "Neutral (3)" },
              { value: "negative", label: "Negative (1–2)" }
            ]}
          />
        </AdminToolbar>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-4">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-xl border border-admin-line p-4">
                  <div className="admin-skeleton h-3 w-1/3" />
                  <div className="admin-skeleton mt-2 h-3 w-2/3" />
                  <div className="admin-skeleton mt-2 h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <AdminEmptyState
              icon={MessageSquareQuote}
              title={feedbackItems.length ? "No feedback matches these filters" : "No feedback yet"}
              description={
                feedbackItems.length
                  ? "Try a different search term or rating group."
                  : "Client ratings and comments will appear here once submitted."
              }
              action={
                feedbackItems.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setRatingFilter("all");
                      setPage(1);
                    }}
                    className="text-xs font-semibold text-admin-blue"
                  >
                    Clear filters
                  </button>
                ) : null
              }
            />
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {paged.map((item) => {
                const rating = Number(item.rating || 0);
                return (
                  <li
                    key={item.id}
                    className="flex flex-col rounded-xl border border-admin-line bg-white p-4 transition-colors hover:border-slate-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-admin-ink">
                          {item.client_name || "Client"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {item.hospital_name || "No hospital provided"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className="flex items-center justify-end gap-0.5"
                          aria-label={`${rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                rating >= star
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-slate-200 text-slate-200"
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {formatDate(item.created_at)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2.5 flex-1 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                      {item.message || "No comment provided."}
                    </p>
                    <div className="mt-3 flex items-center gap-2 border-t border-admin-line/70 pt-2.5">
                      <AdminStatusBadge
                        status={`${rating} stars`}
                        tone={rating >= 4 ? "emerald" : rating >= 3 ? "amber" : "rose"}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          onChange={setPage}
          totalItems={filtered.length}
          pageSize={perPage}
        />
      </AdminPanel>
    </div>
  );
}
