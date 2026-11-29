"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import Card from "./ui/Card";

export default function NotificationBell({ accessToken }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    const res = await fetch("/api/notifications?limit=8", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store"
    });
    const json = await res.json();
    if (res.ok && !json.error) {
      setItems(json.data || []);
      setUnreadCount(Number(json.unreadCount || 0));
    }
    setLoading(false);
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    queueMicrotask(loadNotifications);
    const interval = setInterval(loadNotifications, 45000);
    return () => clearInterval(interval);
  }, [accessToken, loadNotifications]);

  const markRead = async (id) => {
    if (!accessToken || !id) return;
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ id })
    });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllRead = async () => {
    if (!accessToken) return;
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ markAll: true })
    });
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const clearRead = async () => {
    if (!accessToken) return;
    await fetch("/api/notifications?read=true", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    setItems((prev) => prev.filter((n) => !n.is_read));
  };

  if (!accessToken) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications();
        }}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <Card className="absolute right-0 mt-2 w-72 p-0 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Notifications
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-semibold text-sky-700"
              >
                Mark all read
              </button>
              <button
                type="button"
                onClick={clearRead}
                className="text-xs font-semibold text-slate-500"
              >
                Clear read
              </button>
            </div>
          </div>
          <div className="max-h-80 overflow-auto">
            {loading ? (
              <div className="p-3 text-sm text-slate-500">Loading...</div>
            ) : items.length === 0 ? (
              <div className="p-3 text-sm text-slate-500">No notifications yet.</div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`border-b border-slate-100 px-3 py-2 text-sm ${
                    item.is_read ? "text-slate-600" : "text-slate-900 bg-sky-50/40"
                  }`}
                >
                  <div className="font-semibold">{item.title}</div>
                  <p className="text-xs text-slate-500">{item.message}</p>
                  {item.link ? (
                    <Link
                      href={item.link}
                      onClick={() => {
                        markRead(item.id);
                        setOpen(false);
                      }}
                      className="mt-1 inline-block text-xs font-semibold text-sky-700"
                    >
                      View
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markRead(item.id)}
                      className="mt-1 text-xs font-semibold text-sky-700"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
