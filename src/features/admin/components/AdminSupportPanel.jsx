"use client";

import React, { useMemo, useState } from "react";
import { LifeBuoy, RefreshCw } from "lucide-react";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminStatusBadge from "./AdminStatusBadge";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";
import Button from "../../../components/ui/Button";

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In progress" },
  { value: "closed", label: "Closed" }
];

export default function AdminSupportPanel({
  tickets = [],
  users = [],
  updateTicketStatus,
  onRefresh,
  loading = false,
  error = ""
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const userMap = useMemo(
    () => new Map(users.map((user) => [user.id, user.name || user.email || user.id])),
    [users]
  );

  const counts = useMemo(
    () => ({
      open: tickets.filter((ticket) => ticket.status === "open").length,
      in_progress: tickets.filter((ticket) => ticket.status === "in_progress").length,
      closed: tickets.filter((ticket) => ticket.status === "closed").length,
      urgent: tickets.filter((ticket) => ticket.priority === "urgent" || ticket.priority === "high").length
    }),
    [tickets]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return tickets
      .filter((ticket) => {
        const matchesQuery =
          !term ||
          [ticket.subject, ticket.ticket_number, ticket.message, userMap.get(ticket.client_id)]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(term);
        const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
        const matchesPriority =
          priorityFilter === "all" ||
          (priorityFilter === "urgent"
            ? ticket.priority === "urgent" || ticket.priority === "high"
            : ticket.priority === priorityFilter);
        return matchesQuery && matchesStatus && matchesPriority;
      })
      .sort(
        (a, b) =>
          new Date(b.updated_at || b.created_at || 0).getTime() -
          new Date(a.updated_at || a.created_at || 0).getTime()
      );
  }, [tickets, query, statusFilter, priorityFilter, userMap]);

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
        eyebrow="Operations"
        title="Support tickets"
        description="Review client requests and keep ticket status current. Every status change is written through the existing support API."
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

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Open", value: counts.open, tone: "bg-sky-50 text-sky-700" },
          { label: "In progress", value: counts.in_progress, tone: "bg-amber-50 text-amber-700" },
          { label: "Closed", value: counts.closed, tone: "bg-slate-100 text-slate-600" },
          { label: "Urgent", value: counts.urgent, tone: "bg-rose-50 text-rose-700" }
        ].map((item) => (
          <div key={item.label} className="admin-card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              {item.label}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="admin-count text-2xl font-semibold text-admin-ink">{item.value}</p>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${item.tone}`}>
                <LifeBuoy className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <AdminPanel bodyClassName="p-4 sm:p-5">
        <AdminToolbar
          resultLabel={`${filtered.length} ticket${filtered.length === 1 ? "" : "s"} found`}
        >
          <AdminSearch
            value={query}
            onChange={update(setQuery)}
            placeholder="Search subject, ticket number, client or message"
            label="Search support tickets"
          />
          <AdminFilter
            label="Filter tickets by status"
            value={statusFilter}
            onChange={update(setStatusFilter)}
            options={[{ value: "all", label: "All statuses" }, ...STATUS_OPTIONS]}
          />
          <AdminFilter
            label="Filter tickets by priority"
            value={priorityFilter}
            onChange={update(setPriorityFilter)}
            options={[
              { value: "all", label: "All priorities" },
              { value: "urgent", label: "Urgent" },
              { value: "normal", label: "Normal" },
              { value: "low", label: "Low" }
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
              icon={LifeBuoy}
              title={tickets.length ? "No tickets match these filters" : "No support tickets"}
              description={
                tickets.length
                  ? "Try a different search term, status or priority."
                  : "New client requests will appear here as they arrive."
              }
              action={
                tickets.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                      setPriorityFilter("all");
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
            <>
              <div className="admin-scroll hidden overflow-x-auto md:block">
                <table className="admin-table">
                  <caption className="sr-only">
                    Support tickets. Change a ticket status from the status selector in each row.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Subject</th>
                      <th scope="col">Client</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Updated</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((ticket) => (
                      <tr key={ticket.id}>
                        <td>
                          <p className="max-w-[280px] truncate font-semibold text-admin-ink">
                            {ticket.subject || "Support ticket"}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {ticket.ticket_number ? `#${ticket.ticket_number}` : "No ticket number"}
                          </p>
                        </td>
                        <td className="max-w-[160px]">
                          <p className="truncate text-sm text-slate-700">
                            {userMap.get(ticket.client_id) || ticket.client_id || "—"}
                          </p>
                        </td>
                        <td>
                          <AdminStatusBadge
                            status={ticket.priority || "normal"}
                            tone={
                              ticket.priority === "urgent" || ticket.priority === "high"
                                ? "rose"
                                : ticket.priority === "low"
                                  ? "slate"
                                  : "sky"
                            }
                          />
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-500">
                          {formatDateTime(ticket.updated_at || ticket.created_at)}
                        </td>
                        <td>
                          <label className="sr-only" htmlFor={`ticket-status-${ticket.id}`}>
                            Update status for {ticket.subject || "support ticket"}
                          </label>
                          <select
                            id={`ticket-status-${ticket.id}`}
                            className="admin-select min-h-[36px] min-w-[140px] py-1.5 text-xs"
                            value={ticket.status}
                            onChange={(event) => updateTicketStatus(ticket.id, event.target.value)}
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="space-y-3 md:hidden">
                {paged.map((ticket) => (
                  <li key={ticket.id} className="rounded-xl border border-admin-line p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-admin-ink">
                          {ticket.subject || "Support ticket"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {ticket.ticket_number ? `#${ticket.ticket_number} · ` : ""}
                          {userMap.get(ticket.client_id) || ticket.client_id || "Unknown client"}
                        </p>
                      </div>
                      <AdminStatusBadge
                        status={ticket.priority || "normal"}
                        tone={
                          ticket.priority === "urgent" || ticket.priority === "high"
                            ? "rose"
                            : ticket.priority === "low"
                              ? "slate"
                              : "sky"
                        }
                      />
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-700">
                      {ticket.message || "No message provided."}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-admin-line/70 pt-3">
                      <span className="text-[11px] text-slate-500">
                        Updated {formatDateTime(ticket.updated_at || ticket.created_at)}
                      </span>
                      <label className="sr-only" htmlFor={`ticket-status-mobile-${ticket.id}`}>
                        Update status for {ticket.subject || "support ticket"}
                      </label>
                      <select
                        id={`ticket-status-mobile-${ticket.id}`}
                        className="admin-select min-h-[36px] w-auto min-w-[130px] py-1.5 text-xs"
                        value={ticket.status}
                        onChange={(event) => updateTicketStatus(ticket.id, event.target.value)}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </li>
                ))}
              </ul>
            </>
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
