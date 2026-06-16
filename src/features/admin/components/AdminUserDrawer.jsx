"use client";

import React from "react";
import Button from "../../../components/ui/Button";

export default function AdminUserDrawer({
  activeUser,
  onClose,
  startEditUser,
  toggleSuspendUser,
  deleteUser
}) {
  if (!activeUser) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white h-full shadow-xl p-6 overflow-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">User Details</h3>
          <button type="button" onClick={onClose} className="text-sm text-slate-600 underline">
            Close
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-14 w-14 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
            {activeUser.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeUser.photoUrl}
                alt={activeUser.name || "Client"}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {activeUser.name || "Unnamed Client"}
            </p>
            <p className="text-xs text-slate-500">{activeUser.email || "—"}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3 text-sm text-slate-700">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Name</p>
            <p>{activeUser.name || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Email</p>
            <p>{activeUser.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Hospital</p>
            <p>{activeUser.hospitalName || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Contact</p>
            <p>{activeUser.contact || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Contact Email</p>
            <p>{activeUser.contactEmail || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Address</p>
            <p>{activeUser.address || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
            <p>{activeUser.bannedUntil ? "Suspended" : "Active"}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              startEditUser(activeUser);
              onClose();
            }}
          >
            Edit User
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => toggleSuspendUser(activeUser)}
          >
            {activeUser.bannedUntil ? "Unsuspend User" : "Suspend User"}
          </Button>
          <Button className="w-full" onClick={() => deleteUser(activeUser)}>
            Delete User
          </Button>
        </div>
      </div>
    </div>
  );
}
