"use client";

import React, { useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";
import EmptyState from "../../../components/ui/EmptyState";
import Badge from "../../../components/ui/Badge";

export default function AdminWarrantyPanel({
  activePanel,
  openPanel,
  onClose,
  inputClass,
  warrantyForm,
  setWarrantyForm,
  users,
  submitWarranty,
  warranties
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.name || u.email || u.id])),
    [users]
  );

  const filtered = useMemo(() => {
    return warranties.filter((w) => {
      const matchesQuery =
        !query ||
        [w.product_name, w.serial_number, w.ticket_number, userMap.get(w.client_id)]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus = statusFilter === "all" || w.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [warranties, query, statusFilter, userMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <OverlayPanel
      title="Warranty Tracking"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <form onSubmit={submitWarranty} className="space-y-3">
            <select
              className={inputClass}
              value={warrantyForm.clientId}
              onChange={(e) => setWarrantyForm({ ...warrantyForm, clientId: e.target.value })}
            >
              <option value="">Select Client</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || u.email}
                </option>
              ))}
            </select>
            <input
              className={inputClass}
              placeholder="Product name"
              value={warrantyForm.productName}
              onChange={(e) => setWarrantyForm({ ...warrantyForm, productName: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Serial number"
              value={warrantyForm.serialNumber}
              onChange={(e) => setWarrantyForm({ ...warrantyForm, serialNumber: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className={inputClass}
                value={warrantyForm.purchaseDate}
                onChange={(e) => setWarrantyForm({ ...warrantyForm, purchaseDate: e.target.value })}
              />
              <input
                type="date"
                className={inputClass}
                value={warrantyForm.warrantyStart}
                onChange={(e) => setWarrantyForm({ ...warrantyForm, warrantyStart: e.target.value })}
              />
              <input
                type="date"
                className={inputClass}
                value={warrantyForm.warrantyEnd}
                onChange={(e) => setWarrantyForm({ ...warrantyForm, warrantyEnd: e.target.value })}
              />
              <select
                className={inputClass}
                value={warrantyForm.status}
                onChange={(e) => setWarrantyForm({ ...warrantyForm, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <input
              className={inputClass}
              placeholder="Ticket number"
              value={warrantyForm.ticketNumber}
              onChange={(e) => setWarrantyForm({ ...warrantyForm, ticketNumber: e.target.value })}
            />
            <textarea
              className={inputClass}
              rows={3}
              placeholder="Notes"
              value={warrantyForm.notes}
              onChange={(e) => setWarrantyForm({ ...warrantyForm, notes: e.target.value })}
            />
            <Button className="w-full" type="submit">
              Add Warranty
            </Button>
          </form>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Warranty List</h3>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              className={inputClass}
              placeholder="Search warranties"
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
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          {filtered.length === 0 ? (
            <EmptyState title="No warranties yet" description="Add a warranty to see it here." />
          ) : (
            <div className="space-y-3">
              {paged.map((w) => (
                <Card key={w.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <strong>{w.product_name}</strong>
                    <Badge
                      variant={
                        w.status === "active"
                          ? "emerald"
                          : w.status === "expired"
                            ? "rose"
                            : "amber"
                      }
                    >
                      {w.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Client: {userMap.get(w.client_id) || w.client_id} · Ticket:{" "}
                    {w.ticket_number || "—"}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Created: {w.created_at ? new Date(w.created_at).toLocaleDateString() : "—"}
                  </div>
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
      </div>
    </OverlayPanel>
  );
}
