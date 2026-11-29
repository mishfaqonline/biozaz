"use client";

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useRequireAuth } from "../../lib/useAuth";

export default function ClientSupportPage() {
  const session = useRequireAuth("/login");
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("normal");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 6;

  const loadTickets = async () => {
    if (!session?.access_token) return;
    setListLoading(true);
    const res = await fetch("/api/support", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setTickets(json.data || []);
    setListLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadTickets();
  }, [session]);

  const submitTicket = async (e) => {
    e.preventDefault();
    if (!session?.access_token) return;
    setLoading(true);
    setStatus("");
    const res = await fetch("/api/support", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ subject, priority, message })
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setStatus(json.error || "Failed to submit ticket.");
    } else {
      setStatus("Ticket submitted.");
      setSubject("");
      setPriority("normal");
      setMessage("");
      await loadTickets();
    }
    setLoading(false);
  };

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [query, statusFilter]);

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Support is unavailable because Supabase environment variables are missing.
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
        <div className="flex flex-row gap-6">
          <ClientSidebar active="support" />
          <div className="flex-1">
            <h1 className="section-heading">Support</h1>
            <p className="text-slate-600 mt-2">Submit a support ticket.</p>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="card p-6">
                <form onSubmit={submitTicket} className="space-y-4">
                  <input
                    className="input"
                    placeholder="Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                  <select
                    className="input"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                  <textarea
                    className="input"
                    placeholder="Describe your issue"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button className="w-full" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Ticket"}
                  </Button>
                  {status && <p className="text-sm text-slate-600">{status}</p>}
                </form>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-slate-900">Your Tickets</h2>
                  <span className="text-xs text-slate-500">{filteredTickets.length} total</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <input
                    className="input"
                    placeholder="Search tickets"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <select
                    className="input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All statuses</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                {listLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="card p-3">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-3 w-1/3 mt-2" />
                      </div>
                    ))}
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <EmptyState title="No tickets yet" description="Submit a ticket to get started." />
                ) : (
                  <div className="space-y-3">
                    {pagedTickets.map((t) => (
                      <div key={t.id} className="card p-3">
                        <div className="flex items-center justify-between">
                          <strong className="text-slate-900">{t.subject}</strong>
                          <span className="text-xs text-slate-500">{t.status}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Priority: {t.priority} · Ticket: {t.ticket_number || "—"} · Updated:{" "}
                          {new Date(t.updated_at || t.created_at).toLocaleDateString()}
                        </div>
                        <p className="text-sm text-slate-700 mt-2">{t.message}</p>
                      </div>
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
              </div>
            </div>
          </div>
        </div>
    </PageShell>
  );
}
