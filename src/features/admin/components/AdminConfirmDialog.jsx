"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

const TONES = {
  danger: {
    icon: ShieldAlert,
    iconClass: "bg-rose-50 text-rose-600",
    buttonClass: "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500"
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "bg-amber-50 text-amber-700",
    buttonClass: "bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-500"
  },
  primary: {
    icon: Info,
    iconClass: "bg-admin-blue-soft text-admin-blue",
    buttonClass: "bg-admin-blue text-white hover:bg-admin-blue-strong focus-visible:ring-admin-blue"
  }
};

export default function AdminConfirmDialog({ open, title, description, confirmLabel, tone = "primary", onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    cancelRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancelRef.current?.();
      }
      if (event.key !== "Tab") return;
      const first = cancelRef.current;
      const last = confirmRef.current;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (!document.querySelector("[data-admin-drawer]")) {
        document.body.classList.remove("no-scroll");
      }
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);

  if (!open) return null;

  const styles = TONES[tone] || TONES.primary;
  const Icon = styles.icon;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center px-4 pb-4 sm:items-center sm:pb-0"
      data-admin-confirm=""
    >
      <button
        type="button"
        className="admin-fade absolute inset-0 h-full w-full cursor-default bg-admin-ink/45 backdrop-blur-sm"
        onClick={onCancel}
        aria-label="Close dialog"
        tabIndex={-1}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby={description ? "admin-confirm-description" : undefined}
        className="admin-pop relative w-full max-w-md overflow-hidden rounded-2xl border border-admin-line bg-white shadow-admin-lg"
      >
        <div className="flex items-start gap-3 p-5">
          <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.iconClass}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="admin-confirm-title" className="text-base font-semibold text-admin-ink">
              {title || "Confirm action"}
            </h2>
            {description ? (
              <p id="admin-confirm-description" className="mt-1.5 text-sm leading-6 text-admin-muted">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-admin-line bg-slate-50/70 px-5 py-3.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-admin-line bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-blue focus-visible:ring-offset-2"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className={`inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${styles.buttonClass}`}
          >
            {confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
