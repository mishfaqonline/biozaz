"use client";

import React from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";
import EmptyState from "../../../components/ui/EmptyState";
import Skeleton from "../../../components/ui/Skeleton";
import Badge from "../../../components/ui/Badge";

export default function AdminUsersPanel({
  activePanel,
  openPanel,
  onClose,
  onRefresh,
  inputClass,
  usersError,
  usersLoading,
  filteredUsers,
  pagedUsers,
  userQuery,
  setUserQuery,
  userStatusFilter,
  setUserStatusFilter,
  userPage,
  totalUserPages,
  setUserPage,
  setActiveUser,
  startEditUser,
  toggleSuspendUser,
  deleteUser
}) {
  return (
    <OverlayPanel
      title="Registered Users"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
      actions={
        <Button variant="secondary" className="px-4" onClick={onRefresh}>
          Refresh
        </Button>
      }
    >
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
          <span>{filteredUsers.length} total</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            className={inputClass}
            placeholder="Search by name, email, hospital, contact"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
          />
          <select
            className={inputClass}
            value={userStatusFilter}
            onChange={(e) => setUserStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        {usersError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {usersError}
          </div>
        )}
        {usersLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : pagedUsers.length === 0 ? (
          <EmptyState title="No users found" description="Try adjusting your search or filter." />
        ) : (
          <div className="space-y-3 max-h-[70vh] overflow-auto">
            {pagedUsers.map((u) => (
              <Card key={u.id} className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                      {u.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={u.photoUrl}
                          alt={u.name || "Client"}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {u.name || "Unnamed Client"}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                  <Badge variant={u.bannedUntil ? "rose" : "emerald"}>
                    {u.bannedUntil ? "Suspended" : "Active"}
                  </Badge>
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  {u.hospitalName || "No hospital"} · {u.contact || "No contact"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Last sign-in:{" "}
                  {u.lastSignInAt ? new Date(u.lastSignInAt).toLocaleDateString() : "—"}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveUser(u)}
                    className="text-sm text-slate-700 underline"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditUser(u)}
                    className="text-sm text-sky-700 underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSuspendUser(u)}
                    className="text-sm text-amber-700 underline"
                  >
                    {u.bannedUntil ? "Unsuspend" : "Suspend"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteUser(u)}
                    className="text-sm text-red-600 underline"
                  >
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
          <span>
            Page {userPage} of {totalUserPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setUserPage((p) => Math.max(1, p - 1))}
              disabled={userPage === 1}
            >
              Prev
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
              disabled={userPage === totalUserPages}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </OverlayPanel>
  );
}
