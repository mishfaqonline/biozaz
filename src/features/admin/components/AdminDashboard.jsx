"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCheck,
  Clock3,
  Inbox,
  LifeBuoy,
  MessageSquareQuote,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  UsersRound,
  Zap
} from "lucide-react";
import AdminPanel from "./AdminPanel";
import AdminStats from "./AdminStats";
import AdminEmptyState from "./AdminEmptyState";
import AdminStatusBadge from "./AdminStatusBadge";
import { DistributionBars, DonutChart, RatingSummary } from "./AdminCharts";

const CATEGORY_COLORS = ["#1D4ED8", "#0F766E", "#7C3AED", "#D97706", "#DB2777", "#64748B"];

const QUICK_ACTIONS = [
  { id: "productForm", label: "Add product", icon: Plus },
  { id: "client", label: "Register client", icon: UserPlus },
  { id: "support", label: "Review support", icon: LifeBuoy },
  { id: "warranty", label: "Add warranty", icon: ShieldCheck },
  { id: "users", label: "Manage users", icon: UsersRound },
  { id: "productList", label: "Manage products", icon: Package },
  { id: "feedback", label: "Client feedback", icon: MessageSquareQuote },
  { id: "enquiries", label: "View enquiries", icon: Inbox }
];

const formatDate = (value, options = {}) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", ...options });
};

const relativeTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  if (Number.isNaN(diff)) return "";
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
};

const ACTIVITY_STYLES = {
  warranty: {
    icon: ShieldCheck,
    className: "bg-emerald-50 text-emerald-600"
  },
  support: {
    icon: LifeBuoy,
    className: "bg-amber-50 text-amber-700"
  },
  feedback: {
    icon: MessageSquareQuote,
    className: "bg-sky-50 text-sky-600"
  },
  product: {
    icon: Package,
    className: "bg-admin-blue-soft text-admin-blue"
  }
};

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="admin-card p-5">
            <div className="admin-skeleton h-3 w-24" />
            <div className="admin-skeleton mt-3 h-8 w-16" />
            <div className="admin-skeleton mt-3 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="admin-card h-[286px] p-5">
            <div className="admin-skeleton h-4 w-32" />
            <div className="admin-skeleton mt-5 h-40 w-full" />
            <div className="admin-skeleton mt-4 h-3 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard({
  user,
  profile,
  products = [],
  users = [],
  warranties = [],
  tickets = [],
  feedbackItems = [],
  enquiries = [],
  enquiriesState = "ready",
  loading = false,
  refreshing = false,
  lastUpdated,
  openPanel,
  onRefresh
}) {
  const [notifications, setNotifications] = useState([]);
  const [notificationsState, setNotificationsState] = useState("loading");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    fetch("/api/notifications?limit=5", { cache: "no-store" })
      .then((response) => response.json().then((json) => ({ response, json })))
      .then(({ response, json }) => {
        if (cancelled) return;
        if (!response.ok || json.error) {
          setNotificationsState("error");
          return;
        }
        setNotifications(json.data || []);
        setUnreadCount(Number(json.unreadCount || 0));
        setNotificationsState("ready");
      })
      .catch(() => {
        if (!cancelled) setNotificationsState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const metrics = useMemo(() => {
    const clients = users.filter((item) => item.role !== "admin");
    const adminCount = users.filter((item) => item.role === "admin").length;
    const suspendedCount = users.filter((item) => item.bannedUntil).length;
    const activeWarranties = warranties.filter((item) => item.status === "active").length;
    const pendingWarranties = warranties.filter((item) => item.status === "pending").length;
    const expiredWarranties = warranties.filter((item) => item.status === "expired").length;
    const openTickets = tickets.filter((item) => item.status === "open").length;
    const inProgressTickets = tickets.filter((item) => item.status === "in_progress").length;
    const closedTickets = tickets.filter((item) => item.status === "closed").length;
    const pendingTickets = openTickets + inProgressTickets;

    const categoryMap = new Map();
    products.forEach((product) => {
      const category = String(product.category || "").trim() || "Uncategorized";
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
    });

    return {
      clientsCount: clients.length,
      adminCount,
      suspendedCount,
      activeWarranties,
      pendingWarranties,
      expiredWarranties,
      openTickets,
      inProgressTickets,
      closedTickets,
      pendingTickets,
      categoriesCount: categoryMap.size,
      categoryMap
    };
  }, [products, users, warranties, tickets]);

  const categoryData = useMemo(() => {
    const sorted = Array.from(metrics.categoryMap.entries()).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5).reduce((sum, [, value]) => sum + value, 0);
    const data = top.map(([label, value], index) => ({
      label,
      value,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length]
    }));
    if (rest > 0) data.push({ label: "Other categories", value: rest, color: CATEGORY_COLORS[5] });
    return data;
  }, [metrics.categoryMap]);

  const warrantyData = useMemo(
    () => [
      { label: "Active", value: metrics.activeWarranties, color: "#059669" },
      { label: "Pending", value: metrics.pendingWarranties, color: "#D97706" },
      { label: "Expired", value: metrics.expiredWarranties, color: "#E11D48" }
    ],
    [metrics.activeWarranties, metrics.pendingWarranties, metrics.expiredWarranties]
  );

  const ticketData = useMemo(
    () => [
      { label: "Open", value: metrics.openTickets, color: "#0284C7" },
      { label: "In progress", value: metrics.inProgressTickets, color: "#D97706" },
      { label: "Closed", value: metrics.closedTickets, color: "#94A3B8" }
    ],
    [metrics.openTickets, metrics.inProgressTickets, metrics.closedTickets]
  );

  const activities = useMemo(() => {
    const list = [];

    warranties.forEach((item) => {
      list.push({
        id: `warranty-${item.id}`,
        kind: "warranty",
        title: item.product_name || "Warranty record",
        meta: `Warranty ${item.status || "updated"}`,
        at: item.created_at || item.updated_at
      });
    });

    tickets.forEach((item) => {
      list.push({
        id: `support-${item.id}`,
        kind: "support",
        title: item.subject || "Support ticket",
        meta: `${item.ticket_number ? `Ticket ${item.ticket_number} · ` : ""}${String(item.status || "").replace(/_/g, " ")}`,
        at: item.updated_at || item.created_at
      });
    });

    feedbackItems.forEach((item) => {
      list.push({
        id: `feedback-${item.id}`,
        kind: "feedback",
        title: `${item.rating || 0}-star client feedback`,
        meta: item.client_name || item.hospital_name || "Portal feedback",
        at: item.created_at
      });
    });

    products.forEach((item) => {
      if (!item.updated_at && !item.created_at) return;
      list.push({
        id: `product-${item.id}`,
        kind: "product",
        title: item.name || "Product",
        meta: item.updated_at ? "Product record updated" : "Product added",
        at: item.updated_at || item.created_at
      });
    });

    return list
      .filter((item) => item.at)
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 6);
  }, [warranties, tickets, feedbackItems, products]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = String(profile?.name || user?.email || "there")
    .trim()
    .split(/[\s@]/)[0];
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const markAllRead = async () => {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true })
    });
    if (!response.ok) return;
    setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
    setUnreadCount(0);
  };

  const markRead = async (id) => {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    if (!response.ok) return;
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, is_read: true } : item))
    );
    setUnreadCount((current) => Math.max(0, current - 1));
  };

  return (
    <div className="space-y-5">
      <section className="admin-rise relative overflow-hidden rounded-admin border border-admin-line bg-white p-5 shadow-admin sm:p-6">
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-admin-blue-soft blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-admin-line bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
              {today}
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink sm:text-[1.75rem]">
              {greeting}, {firstName}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-admin-muted">
              Here is the live operational picture for Biozaz. Review enquiries, support
              requests and warranty coverage before they become urgent.
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-3 w-3" aria-hidden="true" />
                {lastUpdated
                  ? `Data refreshed ${relativeTime(lastUpdated)}`
                  : "Waiting for the first data refresh"}
              </span>
              {refreshing ? <span className="text-admin-blue">Refreshing…</span> : null}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
            <button
              type="button"
              onClick={() => openPanel("productForm")}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-admin-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-admin-blue-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-blue focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add product
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-admin-line bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {refreshing ? "Refreshing…" : "Refresh data"}
            </button>
          </div>
        </div>
      </section>

      <AdminStats
        productsCount={products.length}
        clientsCount={metrics.clientsCount}
        activeWarranties={metrics.activeWarranties}
        pendingTickets={metrics.pendingTickets}
        pendingWarranties={metrics.pendingWarranties}
        expiredWarranties={metrics.expiredWarranties}
        openTickets={metrics.openTickets}
        inProgressTickets={metrics.inProgressTickets}
        categoriesCount={metrics.categoriesCount}
        adminCount={metrics.adminCount}
        suspendedCount={metrics.suspendedCount}
        loading={loading}
      />

      <AdminPanel
        title="Quick actions"
        description="Common administrative tasks, one click away."
        actions={<Zap className="h-4 w-4 text-slate-500" aria-hidden="true" />}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => openPanel(action.id)}
                className="group flex min-h-[76px] flex-col items-start justify-between gap-2 rounded-xl border border-admin-line bg-slate-50/60 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-admin-blue/30 hover:bg-white hover:shadow-admin"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm transition-colors group-hover:bg-admin-blue-soft group-hover:text-admin-blue">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-slate-700 group-hover:text-admin-ink">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </AdminPanel>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-3">
            <AdminPanel
              title="Product mix"
              description="Live catalogue distribution by category."
              actions={
                <button
                  type="button"
                  onClick={() => openPanel("productList")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                >
                  View products
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              {products.length ? (
                <DonutChart
                  data={categoryData}
                  centerLabel="Products"
                  centerValue={products.length}
                  ariaLabel={`Product distribution across ${metrics.categoriesCount} categories`}
                />
              ) : (
                <AdminEmptyState
                  icon={Package}
                  title="No products yet"
                  description="Add your first product to see the catalogue mix."
                  action={
                    <button
                      type="button"
                      onClick={() => openPanel("productForm")}
                      className="text-xs font-semibold text-admin-blue"
                    >
                      Add product
                    </button>
                  }
                />
              )}
            </AdminPanel>

            <AdminPanel
              title="Support activity"
              description="Current ticket workload by status."
              actions={
                <button
                  type="button"
                  onClick={() => openPanel("support")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                >
                  Open queue
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              <div className="mb-4 grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-sky-50 px-2.5 py-2 text-center">
                  <p className="admin-count text-lg font-semibold text-sky-700">{metrics.openTickets}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-600">Open</p>
                </div>
                <div className="rounded-lg bg-amber-50 px-2.5 py-2 text-center">
                  <p className="admin-count text-lg font-semibold text-amber-700">
                    {metrics.inProgressTickets}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                    Active
                  </p>
                </div>
                <div className="rounded-lg bg-slate-100 px-2.5 py-2 text-center">
                  <p className="admin-count text-lg font-semibold text-slate-700">{metrics.closedTickets}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Closed</p>
                </div>
              </div>
              <DistributionBars data={ticketData} emptyLabel="No support tickets yet." />
            </AdminPanel>

            <AdminPanel
              title="Warranty coverage"
              description="Coverage status across all client equipment."
              actions={
                <button
                  type="button"
                  onClick={() => openPanel("warranty")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              {warranties.length ? (
                <DonutChart
                  data={warrantyData}
                  centerLabel="Warranties"
                  centerValue={warranties.length}
                  ariaLabel={`Warranty coverage: ${metrics.activeWarranties} active, ${metrics.pendingWarranties} pending, ${metrics.expiredWarranties} expired`}
                />
              ) : (
                <AdminEmptyState
                  icon={ShieldCheck}
                  title="No warranties yet"
                  description="Register coverage to keep clients informed."
                  action={
                    <button
                      type="button"
                      onClick={() => openPanel("warranty")}
                      className="text-xs font-semibold text-admin-blue"
                    >
                      Add warranty
                    </button>
                  }
                />
              )}
            </AdminPanel>
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <AdminPanel
              className="xl:col-span-2"
              title="Recent activity"
              description="The latest warranty, support, feedback and catalogue events."
              actions={
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <ActivityIcon />
                  Live records
                </span>
              }
              bodyClassName="p-0"
            >
              {activities.length ? (
                <ul className="divide-y divide-admin-line/70">
                  {activities.map((activity) => {
                    const style = ACTIVITY_STYLES[activity.kind] || ACTIVITY_STYLES.product;
                    const Icon = style.icon;
                    return (
                      <li key={activity.id} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                        <span
                          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${style.className}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {activity.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                            {activity.meta}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-slate-500">
                          {relativeTime(activity.at)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="p-4 sm:p-5">
                  <AdminEmptyState
                    icon={Clock3}
                    title="No recent activity"
                    description="New warranties, tickets and feedback will appear here."
                  />
                </div>
              )}
            </AdminPanel>

            <AdminPanel
              title="Recent enquiries"
              description="Latest messages from the public website."
              actions={
                <button
                  type="button"
                  onClick={() => openPanel("enquiries")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
              bodyClassName="p-0"
            >
              {enquiriesState === "loading" ? (
                <div className="space-y-3 p-4 sm:p-5" aria-hidden="true">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index}>
                      <div className="admin-skeleton h-3 w-2/3" />
                      <div className="admin-skeleton mt-2 h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : enquiriesState === "unavailable" ? (
                <div className="p-4 sm:p-5">
                  <AdminEmptyState
                    icon={Inbox}
                    title="Enquiry storage is not configured"
                    description="The website enquiry table is unavailable in this environment. No data is being fabricated."
                  />
                </div>
              ) : enquiries.length ? (
                <ul className="divide-y divide-admin-line/70">
                  {enquiries.slice(0, 4).map((enquiry) => (
                    <li key={enquiry.id} className="px-4 py-3.5 sm:px-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {enquiry.name || "Website enquiry"}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {enquiry.organization || enquiry.email || "No organization provided"}
                          </p>
                        </div>
                        <AdminStatusBadge status={enquiry.status} />
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
                        {enquiry.message || "No message provided."}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {formatDate(enquiry.created_at)} ·{" "}
                        {enquiry.type ? String(enquiry.type).replace(/_/g, " ") : "general"}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 sm:p-5">
                  <AdminEmptyState
                    icon={Inbox}
                    title="No enquiries yet"
                    description="New website enquiries will appear here."
                  />
                </div>
              )}
            </AdminPanel>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <AdminPanel
              title="Client feedback"
              description="Ratings captured through the client portal."
              actions={
                <button
                  type="button"
                  onClick={() => openPanel("feedback")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                >
                  View feedback
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              {feedbackItems.length ? (
                <>
                  <RatingSummary items={feedbackItems} />
                  <div className="mt-4 space-y-2">
                    {feedbackItems.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-admin-line bg-slate-50/60 px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-slate-700">
                            {item.client_name || "Client"}
                          </p>
                          <AdminStatusBadge
                            status={`${item.rating || 0} stars`}
                            tone={item.rating >= 4 ? "emerald" : item.rating >= 3 ? "amber" : "rose"}
                          />
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                          {item.message || "No comment provided."}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <AdminEmptyState
                  icon={MessageSquareQuote}
                  title="No feedback yet"
                  description="Client ratings and comments will appear here."
                />
              )}
            </AdminPanel>

            <AdminPanel
              title="Notifications"
              description="In-app updates for your administrator account."
              actions={
                unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
                  >
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark all read
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">
                    {unreadCount} unread
                  </span>
                )
              }
              bodyClassName="p-0"
            >
              {notificationsState === "loading" ? (
                <div className="space-y-3 p-4 sm:p-5" aria-hidden="true">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index}>
                      <div className="admin-skeleton h-3 w-1/2" />
                      <div className="admin-skeleton mt-2 h-3 w-3/4" />
                    </div>
                  ))}
                </div>
              ) : notificationsState === "error" ? (
                <div className="p-4 sm:p-5">
                  <AdminEmptyState
                    icon={Bell}
                    title="Notifications unavailable"
                    description="We could not load notifications right now. Try refreshing the dashboard."
                  />
                </div>
              ) : notifications.length ? (
                <ul className="divide-y divide-admin-line/70">
                  {notifications.map((notification) => (
                    <li
                      key={notification.id}
                      className={`px-4 py-3.5 sm:px-5 ${
                        notification.is_read ? "" : "bg-admin-blue-soft/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <Bell className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {notification.title || "Notification"}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
                            {notification.message}
                          </p>
                          <div className="mt-1 flex items-center gap-3 text-[11px]">
                            <span className="text-slate-500">
                              {relativeTime(notification.created_at)}
                            </span>
                            {notification.link ? (
                              <Link
                                href={notification.link}
                                onClick={() => markRead(notification.id)}
                                className="font-semibold text-admin-blue hover:text-admin-blue-strong"
                              >
                                Open
                              </Link>
                            ) : !notification.is_read ? (
                              <button
                                type="button"
                                onClick={() => markRead(notification.id)}
                                className="font-semibold text-admin-blue hover:text-admin-blue-strong"
                              >
                                Mark read
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 sm:p-5">
                  <AdminEmptyState
                    icon={Bell}
                    title="You are all caught up"
                    description="New support and account notifications will appear here."
                  />
                </div>
              )}
            </AdminPanel>
          </div>
        </>
      )}
    </div>
  );
}

function ActivityIcon() {
  return <Bell className="h-3 w-3" aria-hidden="true" />;
}
