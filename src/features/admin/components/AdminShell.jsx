"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

const STORAGE_KEY = "biozaz.admin.sidebar.collapsed";

export default function AdminShell({
  activePanel,
  openPanel,
  meta,
  user,
  profile,
  onLogout,
  badges,
  children
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef(null);
  const previousFocus = useRef(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "1");
      } catch {
        // Storage can be unavailable in privacy modes; the default is expanded.
      }
    });
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    if (previousFocus.current instanceof HTMLElement) {
      previousFocus.current.focus();
    }
  }, []);

  const openMobile = useCallback(() => {
    previousFocus.current = document.activeElement;
    setMobileOpen(true);
  }, []);

  const navigate = useCallback(
    (panel) => {
      openPanel(panel);
      setMobileOpen(false);
    },
    [openPanel]
  );

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const drawer = drawerRef.current;
    const focusables = drawer?.querySelectorAll(
      'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobile();
        return;
      }
      if (event.key !== "Tab" || !drawer) return;
      const nodes = Array.from(
        drawer.querySelectorAll(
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
    };
  }, [mobileOpen, closeMobile]);

  return (
    <div className="admin-app">
      <a
        href="#admin-main"
        className="sr-only z-[90] rounded-md bg-white px-4 py-2 text-sm font-semibold text-admin-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-admin-blue"
      >
        Skip to admin content
      </a>

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-admin-line bg-white shadow-sm transition-[width] duration-300 ease-admin lg:block ${
          collapsed ? "w-20" : "w-72"
        }`}
        aria-label="Admin navigation"
      >
        <AdminSidebar
          activePanel={activePanel}
          openPanel={navigate}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapsed}
          badges={badges}
        />
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <button
            type="button"
            className="admin-fade absolute inset-0 h-full w-full cursor-default bg-admin-ink/40 backdrop-blur-sm"
            onClick={closeMobile}
            aria-label="Close menu"
            tabIndex={-1}
          />
          <div
            id="admin-mobile-sidebar"
            ref={drawerRef}
            className="admin-drawer absolute inset-y-0 left-0 w-[min(20rem,86vw)] overflow-hidden bg-white shadow-admin-lg"
          >
            <AdminSidebar
              activePanel={activePanel}
              openPanel={navigate}
              mobile
              onClose={closeMobile}
              badges={badges}
            />
          </div>
        </div>
      ) : null}

      <div
        className={`min-h-screen min-w-0 transition-[padding] duration-300 ease-admin ${
          collapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        <AdminHeader
          title={meta?.label || "Dashboard"}
          subtitle={meta?.description}
          user={user}
          profile={profile}
          onOpenMobile={openMobile}
          mobileOpen={mobileOpen}
          onLogout={onLogout}
        />
        <main
          id="admin-main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1600px] min-w-0 px-4 py-5 outline-none sm:px-6 sm:py-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
