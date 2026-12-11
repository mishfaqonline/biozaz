"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Globe2, X } from "lucide-react";
import logo from "../../../assets/images/biozaz-logo.png";
import { ADMIN_NAV_GROUPS } from "./adminNav";

export default function AdminSidebar({
  activePanel,
  openPanel,
  collapsed = false,
  onToggleCollapse,
  mobile = false,
  onClose,
  badges = {}
}) {
  const compact = collapsed && !mobile;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div
        className={`flex h-16 shrink-0 items-center border-b border-admin-line px-4 ${
          compact ? "justify-center px-2" : "justify-between"
        }`}
      >
        <Link
          href="/"
          aria-label="Biozaz website"
          className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-blue"
        >
          {compact ? (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-admin-blue text-sm font-bold text-white">
              B
            </span>
          ) : (
            <Image
              src={logo}
              alt="Biozaz"
              width={132}
              height={44}
              className="h-9 w-auto"
              priority
            />
          )}
        </Link>
        {mobile ? (
          <button type="button" onClick={onClose} className="admin-icon-button h-9 w-9" aria-label="Close menu">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Admin sections"
        className="admin-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            {!compact ? (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {group.label}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-slate-200" aria-hidden="true" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePanel === item.id;
                const badge = badges[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openPanel(item.id)}
                    className={`admin-nav-item ${active ? "admin-nav-item-active" : ""} ${
                      compact ? "justify-center px-0" : ""
                    }`}
                    aria-current={active ? "page" : undefined}
                    title={compact ? item.label : undefined}
                  >
                    <span className="relative inline-flex shrink-0">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      {compact && badge ? (
                        <span
                          className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                    {!compact ? (
                      <>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {badge ? (
                          <span
                            className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              active ? "bg-white/70 text-admin-blue-strong" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {badge > 99 ? "99+" : badge}
                          </span>
                        ) : null}
                      </>
                    ) : null}
                    {compact && badge ? (
                      <span className="sr-only">{badge} pending</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-admin-line p-3">
        <Link
          href="/"
          className={`admin-nav-item ${compact ? "justify-center px-0" : ""}`}
          title={compact ? "View website" : undefined}
        >
          <Globe2 className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!compact ? <span className="flex-1 truncate">View website</span> : null}
          {!compact ? <span className="text-[10px] font-semibold uppercase text-slate-500">Live</span> : null}
        </Link>
        {!mobile ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`admin-nav-item mt-0.5 ${compact ? "justify-center px-0" : ""}`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="admin-sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            )}
            {!compact ? <span>Collapse sidebar</span> : null}
          </button>
        ) : null}
      </div>
    </div>
  );
}
