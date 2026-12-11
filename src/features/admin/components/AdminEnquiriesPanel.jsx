"use client";

import React, { useMemo, useState } from "react";
import { Inbox, Mail, Phone, RefreshCw } from "lucide-react";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminStatusBadge from "./AdminStatusBadge";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";
import Button from "../../../components/ui/Button";
import { ENQUIRY_LABELS } from "../../../lib/enquiries";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const formatTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

export default function AdminEnquiriesPanel({
  enquiries = [],
  state = "ready",
  onRefresh,
  onRetry
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const statuses = useMemo(
    () => Array.from(new Set(enquiries.map((item) => item.status).filter(Boolean))),
    [enquiries]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return enquiries.filter((enquiry) => {
      const matchesQuery =
        !term ||
        [enquiry.name, enquiry.email, enquiry.phone, enquiry.organization, enquiry.message]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesType = typeFilter === "all" || enquiry.type === typeFilter;
      const matchesStatus = statusFilter === "all" || enquiry.status === statusFilter;
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [enquiries, query, typeFilter, statusFilter]);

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
        title="Enquiries"
        description="Messages submitted through the public contact, quotation and demo forms. This view is read-only."
        actions={
          <Button
            type="button"
            variant="secondary"
            className="min-h-[42px] px-4 py-2.5"
            onClick={onRefresh}
          >
            <RefreshCw className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <AdminPanel bodyClassName="p-4 sm:p-5">
        {state === "unavailable" ? (
          <AdminEmptyState
            icon={Inbox}
            title="Enquiry storage is not configured"
            description="The enquiries table is not available in this environment, so no records can be shown. Nothing is being fabricated."
            action={
              onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="text-xs font-semibold text-admin-blue"
                >
                  Try again
                </button>
              ) : null
            }
          />
        ) : state === "error" ? (
          <AdminEmptyState
            icon={Inbox}
            title="Could not load enquiries"
            description="The enquiry service returned an error. Refresh to try again."
            action={
              onRefresh ? (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="text-xs font-semibold text-admin-blue"
                >
                  Retry
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <AdminToolbar
              resultLabel={`${filtered.length} enquir${filtered.length === 1 ? "y" : "ies"} found`}
            >
              <AdminSearch
                value={query}
                onChange={update(setQuery)}
                placeholder="Search by name, email, organization or message"
                label="Search enquiries"
              />
              <AdminFilter
                label="Filter enquiries by type"
                value={typeFilter}
                onChange={update(setTypeFilter)}
                options={[
                  { value: "all", label: "All types" },
                  ...Object.entries(ENQUIRY_LABELS).map(([value, label]) => ({ value, label }))
                ]}
              />
              <AdminFilter
                label="Filter enquiries by status"
                value={statusFilter}
                onChange={update(setStatusFilter)}
                options={[
                  { value: "all", label: "All statuses" },
                  ...statuses.map((status) => ({ value: status, label: status }))
                ]}
              />
            </AdminToolbar>

            <div className="mt-4">
              {state === "loading" ? (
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
                  icon={Inbox}
                  title={enquiries.length ? "No enquiries match these filters" : "No enquiries yet"}
                  description={
                    enquiries.length
                      ? "Try a different search term, type or status."
                      : "New website enquiries will appear here as they arrive."
                  }
                  action={
                    enquiries.length ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setTypeFilter("all");
                          setStatusFilter("all");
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
                <ul className="space-y-3">
                  {paged.map((enquiry) => (
                    <li
                      key={enquiry.id}
                      className="rounded-xl border border-admin-line bg-white p-4 transition-colors hover:border-slate-300"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-admin-ink">
                              {enquiry.name || "Website enquiry"}
                            </p>
                            <AdminStatusBadge status={enquiry.status || "new"} />
                            <span className="admin-chip border-slate-200 bg-slate-50 text-slate-600">
                              {ENQUIRY_LABELS[enquiry.type] || enquiry.type || "General"}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {enquiry.organization || "No organization"}
                            {enquiry.product_id ? ` · Product ref ${enquiry.product_id}` : ""}
                          </p>
                        </div>
                        <div className="shrink-0 text-[11px] text-slate-500 sm:text-right">
                          <p>{formatDate(enquiry.created_at)}</p>
                          <p>{formatTime(enquiry.created_at)}</p>
                        </div>
                      </div>

                      <p className="mt-2.5 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                        {enquiry.message || "No message provided."}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-admin-line/70 pt-2.5 text-xs text-slate-500">
                        {enquiry.email ? (
                          <a
                            href={`mailto:${enquiry.email}`}
                            className="inline-flex items-center gap-1.5 font-medium text-admin-blue hover:text-admin-blue-strong"
                          >
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            {enquiry.email}
                          </a>
                        ) : null}
                        {enquiry.phone ? (
                          <a
                            href={`tel:${enquiry.phone}`}
                            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-admin-ink"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {enquiry.phone}
                          </a>
                        ) : null}
                        {enquiry.source ? (
                          <span className="text-slate-500">Source: {enquiry.source}</span>
                        ) : null}
                      </div>
                    </li>
                  ))}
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
          </>
        )}
      </AdminPanel>
    </div>
  );
}
