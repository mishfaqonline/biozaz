"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink, LogOut, Menu, ShieldCheck } from "lucide-react";
import NotificationBell from "../../../components/NotificationBell";

const getInitials = (name, email) => {
  const source = String(name || email || "BZ").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

export default function AdminHeader({
  title,
  subtitle,
  user,
  profile,
  onOpenMobile,
  mobileOpen = false,
  onLogout
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (menuRef.current?.contains(event.target) || buttonRef.current?.contains(event.target)) {
        return;
      }
      setMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const displayName = profile?.name || user?.email || "Administrator";
  const initials = getInitials(profile?.name, user?.email);

  return (
    <header className="sticky top-0 z-30 border-b border-admin-line/90 bg-white/90 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          className="admin-icon-button lg:hidden"
          onClick={onOpenMobile}
          aria-label="Open admin menu"
          aria-controls="admin-mobile-sidebar"
          aria-expanded={mobileOpen}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:flex">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-600" aria-current="page">
              {title}
            </span>
          </nav>
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-admin-ink sm:hidden">{title}</h2>
            <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 sm:inline-flex">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Secure admin
            </span>
          </div>
          {subtitle ? (
            <p className="hidden truncate text-[11px] text-slate-500 sm:block">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <NotificationBell enabled={Boolean(user)} />
          <Link
            href="/"
            className="admin-icon-button hidden sm:inline-flex"
            aria-label="View public website"
            title="View public website"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="relative">
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg border border-transparent p-1 pr-1.5 transition-colors hover:border-admin-line hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-blue"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls="admin-user-menu"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-admin-blue-soft text-xs font-bold text-admin-blue-strong">
                {initials}
              </span>
              <span className="hidden max-w-[140px] flex-col text-left xl:flex">
                <span className="truncate text-xs font-semibold text-admin-ink">{displayName}</span>
                <span className="truncate text-[10px] text-slate-500">Administrator</span>
              </span>
              <ChevronDown
                className={`hidden h-3.5 w-3.5 text-slate-500 transition-transform xl:block ${
                  menuOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen ? (
              <div
                id="admin-user-menu"
                ref={menuRef}
                role="menu"
                aria-label="Account menu"
                className="admin-pop absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-admin-line bg-white shadow-admin-lg"
              >
                <div className="border-b border-admin-line px-4 py-3">
                  <p className="truncate text-sm font-semibold text-admin-ink">{profile?.name || "Administrator"}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{user?.email || "—"}</p>
                  {profile?.hospital_name ? (
                    <p className="mt-1 truncate text-[11px] text-slate-500">{profile.hospital_name}</p>
                  ) : null}
                </div>
                <div className="p-1.5">
                  <Link
                    role="menuitem"
                    href="/"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-admin-ink"
                    onClick={() => setMenuOpen(false)}
                  >
                    <ExternalLink className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    View public website
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout?.();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
