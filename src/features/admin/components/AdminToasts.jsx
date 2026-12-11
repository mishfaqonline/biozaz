"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info
};

const TONES = {
  success: "border-emerald-200 bg-white text-emerald-800",
  error: "border-rose-200 bg-white text-rose-800",
  info: "border-sky-200 bg-white text-sky-800"
};

const ICON_TONES = {
  success: "text-emerald-600",
  error: "text-rose-600",
  info: "text-sky-600"
};

export function useAdminToasts() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (message, tone = "success", title) => {
      if (!message) return;
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current.slice(-3), { id, message, tone, title }]);
      const timer = setTimeout(() => dismiss(id), 4800);
      timers.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
    },
    []
  );

  return { toasts, push, dismiss };
}

export function AdminToasts({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[360px]"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const tone = TONES[toast.tone] ? toast.tone : "info";
        const Icon = ICONS[tone];
        return (
          <div
            key={toast.id}
            className={`admin-toast pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-admin-lg ${TONES[tone]}`}
            role={tone === "error" ? "alert" : "status"}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${ICON_TONES[tone]}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">
                {toast.title || (tone === "error" ? "Something went wrong" : "Done")}
              </p>
              <p className="mt-0.5 break-words text-xs leading-5 text-slate-600">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="mt-0.5 rounded p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
