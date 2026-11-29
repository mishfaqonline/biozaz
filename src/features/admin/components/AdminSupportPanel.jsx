"use client";

import React, { useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";
import EmptyState from "../../../components/ui/EmptyState";
import Badge from "../../../components/ui/Badge";

export default function AdminSupportPanel({
  activePanel,
  openPanel,
  onClose,
  inputClass,
  tickets,
  updateTicketStatus
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesQuery =
        !query ||
        [t.subject, t.ticket_number, t.message]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [tickets, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / perPage));
  const pagedTickets = filteredTickets.slice((page - 1) * perPage, page * perPage);

  return (
    <OverlayPanel
      title="Support Tickets"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <Card className="p-6">
        <div className="flex items-center justify-between mb-3 text-xs text-slate-500">
          <span>{filteredTickets.length} total</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            className={inputClass}
            placeholder="Search tickets"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          <select
            className={inputClass}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        {filteredTickets.length === 0 ? (
          <EmptyState title="No support tickets" description="All caught up for now." />
        ) : (
          <div className="space-y-3">
            {pagedTickets.map((t) => (
              <Card key={t.id} className="p-3">
                <div className="flex items-center justify-between">
                  <strong>{t.subject}</strong>
                <select
                  className={inputClass}
                  value={t.status}
                  onChange={(e) => updateTicketStatus(t.id, e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      t.status === "open"
                        ? "emerald"
                        : t.status === "in_progress"
                          ? "amber"
                          : "slate"
                    }
                  >
                    {t.status}
                  </Badge>
                  <Badge
                    variant={
                      t.priority === "high" ? "rose" : t.priority === "low" ? "slate" : "sky"
                    }
                  >
                    {t.priority}
                  </Badge>
                  <span>Ticket: {t.ticket_number || "—"}</span>
                  <span>Client: {t.client_id}</span>
                  <span>
                    Updated: {new Date(t.updated_at || t.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-700 mt-2">{t.message}</p>
              </Card>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </OverlayPanel>
  );
}
