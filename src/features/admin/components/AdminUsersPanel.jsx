"use client";

import React from "react";
import { Pencil, RefreshCw, ShieldOff, Trash2, UserRound, UsersRound } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";
import AdminStatusBadge from "./AdminStatusBadge";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function AdminUsersPanel({
  inputClass,
  usersError,
  usersLoading,
  filteredUsers = [],
  pagedUsers = [],
  userQuery,
  setUserQuery,
  userStatusFilter,
  setUserStatusFilter,
  userSort,
  setUserSort,
  userPage,
  totalUserPages,
  setUserPage,
  usersPerPage = 8,
  setActiveUser,
  startEditUser,
  toggleSuspendUser,
  deleteUser,
  requestConfirm,
  onRefresh,
  onRegisterClient,
  currentUserId,
  adminCount
}) {
  const canDelete = (user) =>
    user.id !== currentUserId && !(user.role === "admin" && adminCount <= 1);

  const confirmDelete = (target) => {
    const action = () => deleteUser(target);
    if (requestConfirm) {
      requestConfirm({
        title: "Delete user?",
        description: `${target.email} will lose access immediately. This cannot be undone.`,
        confirmLabel: "Delete user",
        tone: "danger",
        onConfirm: action
      });
      return;
    }
    action();
  };

  const confirmSuspend = (target) => {
    const action = () => toggleSuspendUser(target);
    if (!requestConfirm) {
      action();
      return;
    }
    requestConfirm({
      title: target.bannedUntil ? "Unsuspend user?" : "Suspend user?",
      description: target.bannedUntil
        ? `${target.email} will be able to sign in again.`
        : `${target.email} will be blocked from signing in until unsuspended.`,
      confirmLabel: target.bannedUntil ? "Unsuspend user" : "Suspend user",
      tone: target.bannedUntil ? "primary" : "warning",
      onConfirm: action
    });
  };

  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="People"
        title="Clients & users"
        description="Manage client accounts, administrator access and suspension state. Server-side authorization remains enforced on every API call."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onRefresh}
              disabled={usersLoading}
            >
              <RefreshCw
                className={`mr-1.5 h-4 w-4 ${usersLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button
              type="button"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onRegisterClient}
            >
              Register client
            </Button>
          </>
        }
      />

      <AdminPanel bodyClassName="p-4 sm:p-5">
        <AdminToolbar
          resultLabel={`${filteredUsers.length} account${filteredUsers.length === 1 ? "" : "s"} found`}
        >
          <AdminSearch
            value={userQuery}
            onChange={setUserQuery}
            placeholder="Search by name, email, hospital or contact"
            label="Search users"
          />
          <AdminFilter
            label="Filter users by status"
            value={userStatusFilter}
            onChange={setUserStatusFilter}
            options={[
              { value: "all", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "suspended", label: "Suspended" }
            ]}
          />
          <AdminFilter
            label="Sort users"
            value={userSort || "name-asc"}
            onChange={setUserSort}
            options={[
              { value: "name-asc", label: "Name A–Z" },
              { value: "name-desc", label: "Name Z–A" },
              { value: "recent-signin", label: "Recent sign-in" },
              { value: "newest", label: "Newest accounts" }
            ]}
          />
        </AdminToolbar>

        {usersError ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {usersError}
          </div>
        ) : null}

        <div className="mt-4">
          {usersLoading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg border border-admin-line p-3">
                  <div className="admin-skeleton h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <div className="admin-skeleton h-3 w-1/3" />
                    <div className="admin-skeleton mt-2 h-3 w-1/2" />
                  </div>
                  <div className="admin-skeleton h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : pagedUsers.length === 0 ? (
            <AdminEmptyState
              icon={UsersRound}
              title="No accounts match these filters"
              description="Try adjusting the search term or status filter."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setUserQuery("");
                    setUserStatusFilter("all");
                  }}
                  className="text-xs font-semibold text-admin-blue"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="admin-scroll hidden overflow-x-auto md:block">
                <table className="admin-table">
                  <caption className="sr-only">
                    Registered clients and administrators with account status and actions.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Account</th>
                      <th scope="col">Hospital</th>
                      <th scope="col">Role</th>
                      <th scope="col">Status</th>
                      <th scope="col">Last sign-in</th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedUsers.map((user) => {
                      const deletable = canDelete(user);
                      return (
                        <tr key={user.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-admin-line bg-slate-100 text-xs font-semibold text-slate-500">
                                {user.photoUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={user.photoUrl}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <UserRound className="h-4 w-4" aria-hidden="true" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-admin-ink">
                                  {user.name || "Unnamed client"}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="max-w-[180px]">
                            <p className="truncate text-sm text-slate-700">
                              {user.hospitalName || "—"}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {user.contact || "No contact"}
                            </p>
                          </td>
                          <td>
                            <AdminStatusBadge
                              status={user.role || "client"}
                              label={user.role === "admin" ? "Admin" : "Client"}
                            />
                          </td>
                          <td>
                            <AdminStatusBadge status={user.bannedUntil ? "suspended" : "active"} />
                          </td>
                          <td className="whitespace-nowrap text-xs text-slate-500">
                            {formatDate(user.lastSignInAt)}
                          </td>
                          <td>
                            <div className="flex items-center justify-end gap-0.5">
                              <button
                                type="button"
                                onClick={() => setActiveUser(user)}
                                className="rounded-md px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditUser(user)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-admin-blue transition-colors hover:bg-admin-blue-soft"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => confirmSuspend(user)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-50"
                              >
                                <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                                {user.bannedUntil ? "Unsuspend" : "Suspend"}
                              </button>
                              <button
                                type="button"
                                onClick={() => confirmDelete(user)}
                                disabled={!deletable}
                                title={
                                  user.id === currentUserId
                                    ? "You cannot delete your own account."
                                    : user.role === "admin" && adminCount <= 1
                                      ? "The last administrator cannot be deleted."
                                      : undefined
                                }
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-500 disabled:hover:bg-transparent"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="space-y-3 md:hidden">
                {pagedUsers.map((user) => {
                  const deletable = canDelete(user);
                  return (
                    <li key={user.id} className="rounded-xl border border-admin-line p-3.5">
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-admin-line bg-slate-100 text-xs font-semibold text-slate-500">
                          {user.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.photoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <UserRound className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-admin-ink">
                            {user.name || "Unnamed client"}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {user.hospitalName || "No hospital"} · {user.contact || "No contact"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <AdminStatusBadge
                          status={user.role || "client"}
                          label={user.role === "admin" ? "Admin" : "Client"}
                        />
                        <AdminStatusBadge status={user.bannedUntil ? "suspended" : "active"} />
                        <span className="text-[11px] text-slate-500">
                          Last sign-in {formatDate(user.lastSignInAt)}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-admin-line/70 pt-3">
                        <button
                          type="button"
                          onClick={() => setActiveUser(user)}
                          className="min-h-[36px] rounded-lg border border-admin-line text-xs font-semibold text-slate-600"
                        >
                          View profile
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditUser(user)}
                          className="min-h-[36px] rounded-lg border border-admin-line text-xs font-semibold text-admin-blue"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmSuspend(user)}
                          className="min-h-[36px] rounded-lg border border-admin-line text-xs font-semibold text-amber-700"
                        >
                          {user.bannedUntil ? "Unsuspend" : "Suspend"}
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(user)}
                          disabled={!deletable}
                          className="min-h-[36px] rounded-lg border border-admin-line text-xs font-semibold text-rose-600 disabled:text-slate-500"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <AdminPagination
          page={userPage}
          totalPages={totalUserPages}
          onChange={setUserPage}
          totalItems={filteredUsers.length}
          pageSize={usersPerPage}
        />
      </AdminPanel>
    </div>
  );
}
