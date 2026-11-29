"use client";

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useRequireAuth } from "../../lib/useAuth";

export default function ClientWarrantyPage() {
  const session = useRequireAuth("/login");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 6;

  const loadItems = async () => {
    if (!session?.access_token) return;
    setLoading(true);
    const res = await fetch("/api/warranties", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setItems(json.data || []);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadItems();
  }, [session]);

  const filteredItems = useMemo(() => {
    return items.filter((w) => {
      const matchesQuery =
        !query ||
        [w.product_name, w.serial_number, w.ticket_number]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus = statusFilter === "all" || w.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / perPage));
  const pagedItems = filteredItems.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [query, statusFilter]);

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Warranty tracking is unavailable because Supabase environment variables are missing.
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
        <div className="flex flex-col lg:flex-row gap-6">
          <ClientSidebar active="warranty" />
          <div className="flex-1">
            <h1 className="section-heading">Warranty Tracking</h1>
            <p className="text-slate-600 mt-2">View warranties added by admin.</p>

            <div className="mt-6 card p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-900">Your Warranties</h2>
                <span className="text-xs text-slate-500">{filteredItems.length} total</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  className="input"
                  placeholder="Search warranties"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  className="input"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="card p-3">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3 mt-2" />
                    </div>
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <EmptyState title="No warranty items yet" description="Your warranties will appear here." />
              ) : (
                <div className="space-y-3">
                  {pagedItems.map((w) => (
                    <div key={w.id} className="card p-3">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900">{w.product_name}</strong>
                        <span className="text-xs text-slate-500">{w.status}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-2">
                        Serial: {w.serial_number || "—"} · Ticket: {w.ticket_number || "—"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Start: {w.warranty_start || "—"} · End: {w.warranty_end || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn-secondary px-3"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    className="btn-secondary px-3"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
    </PageShell>
  );
}
