"use client";

import React, { useEffect, useRef } from "react";
import { Mail, MapPin, Pencil, Phone, ShieldOff, Trash2, UserRound, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminStatusBadge from "./AdminStatusBadge";

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

const getInitials = (name, email) => {
  const source = String(name || email || "BZ").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {label}
        </p>
        <div className="mt-0.5 break-words text-sm text-slate-700">{children || "—"}</div>
      </div>
    </div>
  );
}

export default function AdminUserDrawer({
  activeUser,
  onClose,
  startEditUser,
  toggleSuspendUser,
  deleteUser,
  currentUserId,
  adminCount,
  requestConfirm
}) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!activeUser) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (document.querySelector("[data-admin-confirm]")) return;
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(
        panelRef.current.querySelectorAll(
          'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'
        )
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("no-scroll");
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [activeUser]);

  if (!activeUser) return null;

  const cannotDelete =
    activeUser.id === currentUserId ||
    (activeUser.role === "admin" && adminCount <= 1);

  const confirmDelete = () => {
    const action = () => deleteUser(activeUser);
    if (!requestConfirm) {
      action();
      return;
    }
    requestConfirm({
      title: "Delete user?",
      description: `${activeUser.email} will lose access immediately. This cannot be undone.`,
      confirmLabel: "Delete user",
      tone: "danger",
      onConfirm: action
    });
  };

  const confirmSuspend = () => {
    const action = () => toggleSuspendUser(activeUser);
    if (!requestConfirm) {
      action();
      return;
    }
    requestConfirm({
      title: activeUser.bannedUntil ? "Unsuspend user?" : "Suspend user?",
      description: activeUser.bannedUntil
        ? `${activeUser.email} will be able to sign in again.`
        : `${activeUser.email} will be blocked from signing in until unsuspended.`,
      confirmLabel: activeUser.bannedUntil ? "Unsuspend user" : "Suspend user",
      tone: activeUser.bannedUntil ? "primary" : "warning",
      onConfirm: action
    });
  };

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        className="admin-fade absolute inset-0 h-full w-full cursor-default bg-admin-ink/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close user details"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        data-admin-drawer=""
        aria-labelledby="admin-user-dialog-title"
        className="admin-drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-admin-lg"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-admin-line px-5 py-4">
          <h2 id="admin-user-dialog-title" className="text-base font-semibold text-admin-ink">
            User details
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="admin-icon-button h-9 w-9"
            aria-label="Close user details"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="admin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-admin-line bg-admin-blue-soft text-sm font-bold text-admin-blue-strong">
              {activeUser.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeUser.photoUrl}
                  alt={activeUser.name || "Client"}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(activeUser.name, activeUser.email)
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-admin-ink">
                {activeUser.name || "Unnamed client"}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">{activeUser.email || "—"}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <AdminStatusBadge
                  status={activeUser.role || "client"}
                  label={activeUser.role === "admin" ? "Admin" : "Client"}
                />
                <AdminStatusBadge status={activeUser.bannedUntil ? "suspended" : "active"} />
              </div>
            </div>
          </div>

          <div className="mt-5 divide-y divide-admin-line/70 rounded-xl border border-admin-line px-3">
            <DetailRow icon={Mail} label="Login email">
              {activeUser.email}
            </DetailRow>
            <DetailRow icon={Mail} label="Contact email">
              {activeUser.contactEmail}
            </DetailRow>
            <DetailRow icon={Phone} label="Contact number">
              {activeUser.contact}
            </DetailRow>
            <DetailRow icon={MapPin} label="Hospital">
              {activeUser.hospitalName}
            </DetailRow>
            <DetailRow icon={MapPin} label="Address">
              {activeUser.address}
            </DetailRow>
            <DetailRow icon={UserRound} label="Last sign-in">
              {formatDateTime(activeUser.lastSignInAt)}
            </DetailRow>
          </div>

          {activeUser.bannedUntil ? (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              This account is suspended until {formatDateTime(activeUser.bannedUntil)}.
            </p>
          ) : null}
        </div>

        <div className="shrink-0 space-y-2 border-t border-admin-line px-5 py-4">
          <Button
            variant="secondary"
            className="min-h-[42px] w-full"
            onClick={() => {
              startEditUser(activeUser);
              onClose();
            }}
          >
            <Pencil className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Edit user
          </Button>
          <Button
            variant="secondary"
            className="min-h-[42px] w-full"
            onClick={confirmSuspend}
          >
            <ShieldOff className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {activeUser.bannedUntil ? "Unsuspend user" : "Suspend user"}
          </Button>
          <Button
            className="min-h-[42px] w-full bg-rose-600 hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={confirmDelete}
            disabled={cannotDelete}
            title={
              activeUser.id === currentUserId
                ? "You cannot delete your own account."
                : activeUser.role === "admin" && adminCount <= 1
                  ? "The last administrator cannot be deleted."
                  : undefined
            }
          >
            <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Delete user
          </Button>
        </div>
      </div>
    </div>
  );
}
