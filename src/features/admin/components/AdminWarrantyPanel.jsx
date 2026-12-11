"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, RefreshCw, ShieldCheck, ShieldPlus } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminStatusBadge from "./AdminStatusBadge";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function AdminWarrantyPanel({
  inputClass = "admin-input",
  warrantyForm,
  setWarrantyForm,
  users = [],
  submitWarranty,
  warranties = [],
  onRefresh,
  loading = false,
  error = ""
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [formError, setFormError] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const perPage = 8;

  const userMap = useMemo(
    () => new Map(users.map((user) => [user.id, user.name || user.email || user.id])),
    [users]
  );

  const counts = useMemo(
    () => ({
      active: warranties.filter((item) => item.status === "active").length,
      pending: warranties.filter((item) => item.status === "pending").length,
      expired: warranties.filter((item) => item.status === "expired").length
    }),
    [warranties]
  );

  const filtered = useMemo(() => {
    return warranties.filter((warranty) => {
      const matchesQuery =
        !query ||
        [
          warranty.product_name,
          warranty.serial_number,
          warranty.ticket_number,
          userMap.get(warranty.client_id)
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus = statusFilter === "all" || warranty.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [warranties, query, statusFilter, userMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setFormStatus("");

    if (!warrantyForm.clientId) {
      setFormError("Select the client this warranty belongs to.");
      return;
    }
    if (!String(warrantyForm.productName || "").trim() || warrantyForm.productName.trim().length < 2) {
      setFormError("Enter a product name with at least 2 characters.");
      return;
    }

    setSaving(true);
    const result = await submitWarranty(event);
    setSaving(false);

    if (!result?.ok) {
      setFormError(result?.error || "The warranty could not be saved.");
      return;
    }
    setFormStatus("Warranty added and the client notification flow has run.");
  };

  const updateFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="Operations"
        title="Warranties"
        description="Register coverage for client equipment and track active, pending and expired warranties."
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

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Active coverage", value: counts.active, tone: "bg-emerald-50 text-emerald-700" },
          { label: "Pending", value: counts.pending, tone: "bg-amber-50 text-amber-700" },
          { label: "Expired", value: counts.expired, tone: "bg-rose-50 text-rose-700" }
        ].map((item) => (
          <div key={item.label} className="admin-card flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {item.label}
              </p>
              <p className="admin-count mt-1 text-2xl font-semibold text-admin-ink">{item.value}</p>
            </div>
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,380px),minmax(0,1fr)]">
        <AdminPanel
          title="Add warranty"
          description="Warranty writes are validated by the existing API before storage."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="admin-label" htmlFor="admin-warranty-client">
                Client <span className="text-rose-600">*</span>
              </label>
              <select
                id="admin-warranty-client"
                className={inputClass}
                value={warrantyForm.clientId}
                onChange={(event) =>
                  setWarrantyForm({ ...warrantyForm, clientId: event.target.value })
                }
                required
              >
                <option value="">Select client</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="admin-label" htmlFor="admin-warranty-product">
                Product name <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-warranty-product"
                className={inputClass}
                placeholder="Product or equipment name"
                value={warrantyForm.productName}
                onChange={(event) =>
                  setWarrantyForm({ ...warrantyForm, productName: event.target.value })
                }
                required
                minLength={2}
                maxLength={160}
              />
            </div>

            <div>
              <label className="admin-label" htmlFor="admin-warranty-serial">
                Serial number
              </label>
              <input
                id="admin-warranty-serial"
                className={inputClass}
                placeholder="Manufacturer serial"
                value={warrantyForm.serialNumber}
                onChange={(event) =>
                  setWarrantyForm({ ...warrantyForm, serialNumber: event.target.value })
                }
                maxLength={120}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="admin-label" htmlFor="admin-warranty-purchase">
                  Purchase date
                </label>
                <input
                  id="admin-warranty-purchase"
                  type="date"
                  className={inputClass}
                  value={warrantyForm.purchaseDate}
                  onChange={(event) =>
                    setWarrantyForm({ ...warrantyForm, purchaseDate: event.target.value })
                  }
                />
              </div>
              <div>
                <label className="admin-label" htmlFor="admin-warranty-status">
                  Status
                </label>
                <select
                  id="admin-warranty-status"
                  className={inputClass}
                  value={warrantyForm.status}
                  onChange={(event) =>
                    setWarrantyForm({ ...warrantyForm, status: event.target.value })
                  }
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
              <div>
                <label className="admin-label" htmlFor="admin-warranty-start">
                  Coverage start
                </label>
                <input
                  id="admin-warranty-start"
                  type="date"
                  className={inputClass}
                  value={warrantyForm.warrantyStart}
                  onChange={(event) =>
                    setWarrantyForm({ ...warrantyForm, warrantyStart: event.target.value })
                  }
                />
              </div>
              <div>
                <label className="admin-label" htmlFor="admin-warranty-end">
                  Coverage end
                </label>
                <input
                  id="admin-warranty-end"
                  type="date"
                  className={inputClass}
                  value={warrantyForm.warrantyEnd}
                  onChange={(event) =>
                    setWarrantyForm({ ...warrantyForm, warrantyEnd: event.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="admin-label" htmlFor="admin-warranty-ticket">
                Ticket number
              </label>
              <input
                id="admin-warranty-ticket"
                className={inputClass}
                placeholder="Optional support reference"
                value={warrantyForm.ticketNumber}
                onChange={(event) =>
                  setWarrantyForm({ ...warrantyForm, ticketNumber: event.target.value })
                }
                maxLength={120}
              />
            </div>

            <div>
              <label className="admin-label" htmlFor="admin-warranty-notes">
                Notes
              </label>
              <textarea
                id="admin-warranty-notes"
                className={inputClass}
                rows={3}
                placeholder="Internal warranty notes"
                value={warrantyForm.notes}
                onChange={(event) =>
                  setWarrantyForm({ ...warrantyForm, notes: event.target.value })
                }
                maxLength={2000}
              />
            </div>

            {formError ? (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {formError}
              </div>
            ) : null}
            {formStatus ? (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
              >
                {formStatus}
              </div>
            ) : null}

            <Button type="submit" className="min-h-[42px] w-full px-4 py-2.5" disabled={saving}>
              <ShieldPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {saving ? "Adding warranty…" : "Add warranty"}
            </Button>
          </form>
        </AdminPanel>

        <AdminPanel
          title="Warranty register"
          description="Search and filter every warranty record stored in Supabase."
          bodyClassName="p-4 sm:p-5"
        >
          <AdminToolbar resultLabel={`${filtered.length} warranty record${filtered.length === 1 ? "" : "s"}`}>
            <AdminSearch
              value={query}
              onChange={updateFilter(setQuery)}
              placeholder="Search product, serial, ticket or client"
              label="Search warranties"
            />
            <AdminFilter
              label="Filter warranties by status"
              value={statusFilter}
              onChange={updateFilter(setStatusFilter)}
              options={[
                { value: "all", label: "All statuses" },
                { value: "active", label: "Active" },
                { value: "pending", label: "Pending" },
                { value: "expired", label: "Expired" }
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
                icon={ShieldCheck}
                title={warranties.length ? "No warranties match these filters" : "No warranties yet"}
                description={
                  warranties.length
                    ? "Try a different search term or status."
                    : "Add the first warranty using the form on the left."
                }
                action={
                  warranties.length ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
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
              <>
                <div className="admin-scroll hidden overflow-x-auto md:block">
                  <table className="admin-table">
                    <caption className="sr-only">Warranty records with client and coverage period.</caption>
                    <thead>
                      <tr>
                        <th scope="col">Product</th>
                        <th scope="col">Client</th>
                        <th scope="col">Status</th>
                        <th scope="col">Coverage ends</th>
                        <th scope="col">Ticket</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paged.map((warranty) => (
                        <tr key={warranty.id}>
                          <td>
                            <p className="font-semibold text-admin-ink">{warranty.product_name}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {warranty.serial_number || "No serial number"}
                            </p>
                          </td>
                          <td className="max-w-[180px]">
                            <p className="truncate text-sm text-slate-700">
                              {userMap.get(warranty.client_id) || warranty.client_id}
                            </p>
                          </td>
                          <td>
                            <AdminStatusBadge status={warranty.status} />
                          </td>
                          <td className="whitespace-nowrap text-xs text-slate-500">
                            {formatDate(warranty.warranty_end)}
                          </td>
                          <td className="whitespace-nowrap text-xs text-slate-500">
                            {warranty.ticket_number || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="space-y-3 md:hidden">
                  {paged.map((warranty) => (
                    <li key={warranty.id} className="rounded-xl border border-admin-line p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-admin-ink">
                            {warranty.product_name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {userMap.get(warranty.client_id) || warranty.client_id}
                          </p>
                        </div>
                        <AdminStatusBadge status={warranty.status} />
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <dt className="text-slate-500">Coverage ends</dt>
                          <dd className="mt-0.5 font-medium text-slate-700">
                            {formatDate(warranty.warranty_end)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Ticket</dt>
                          <dd className="mt-0.5 font-medium text-slate-700">
                            {warranty.ticket_number || "—"}
                          </dd>
                        </div>
                      </dl>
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
    </div>
  );
}
