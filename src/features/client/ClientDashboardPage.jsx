"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  LifeBuoy,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  UsersRound,
  ArrowRight
} from "lucide-react";
import { useRequireAuth } from "../../lib/useAuth";
import AdminPageHeader from "../../features/admin/components/AdminPageHeader";
import AdminStatCard from "../../features/admin/components/AdminStatCard";
import AdminPanel from "../../features/admin/components/AdminPanel";
import AdminEmptyState from "../../features/admin/components/AdminEmptyState";
import { DonutChart, DistributionBars, RatingSummary } from "../../features/admin/components/AdminCharts";

const QUICK_ACTIONS = [
  {
    id: "warranty",
    label: "Warranty Tracking",
    href: "/client/warranty",
    description: "View your warranty items and status.",
    icon: ShieldCheck,
    tone: "emerald"
  },
  {
    id: "support",
    label: "Support Tickets",
    href: "/client/support",
    description: "Create and track support tickets.",
    icon: LifeBuoy,
    tone: "blue"
  },
  {
    id: "feedback",
    label: "Feedback",
    href: "/client/feedback",
    description: "Share your overall experience.",
    icon: MessageSquareQuote,
    tone: "amber"
  },
  {
    id: "profile",
    label: "Profile",
    href: "/client/profile",
    description: "Update contact and organization details.",
    icon: UsersRound,
    tone: "teal"
  }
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
  warranty: { icon: ShieldCheck, className: "bg-emerald-50 text-emerald-600", label: "Warranty" },
  support: { icon: LifeBuoy, className: "bg-blue-50 text-blue-600", label: "Support" },
  feedback: { icon: MessageSquareQuote, className: "bg-amber-50 text-amber-600", label: "Feedback" }
};

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="admin-card p-4 sm:p-5">
            <div className="admin-skeleton h-3 w-24" />
            <div className="admin-skeleton mt-3 h-8 w-16" />
            <div className="admin-skeleton mt-3 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="admin-card h-[240px] p-5">
            <div className="admin-skeleton h-4 w-32" />
            <div className="admin-skeleton mt-5 h-40 w-full" />
            <div className="admin-skeleton mt-4 h-3 w-2/3" />
          </div>
        ))}
      </div>
      <div className="admin-card p-5">
        <div className="admin-skeleton h-4 w-32" />
        <div className="admin-skeleton mt-4 h-3 w-full" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="admin-skeleton mt-3 h-3 w-3/4" />
        ))}
      </div>
    </div>
  );
}

export default function ClientDashboardPage() {
  const session = useRequireAuth("/login");
  const [warranties, setWarranties] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifStatus, setNotifStatus] = useState("");

  const loadData = useCallback(async () => {
    if (!session?.id) return;
    setLoading(true);
    try {
      const [w, s, f] = await Promise.all([
        fetch("/api/warranties", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/support", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/feedback", { cache: "no-store" }).then((r) => r.json())
      ]);
      setWarranties(w?.data || []);
      setTickets(s?.data || []);
      setFeedbackItems(f?.data || []);
    } catch {
      // Keep empty arrays; the UI shows empty states gracefully.
    }
    const res = await fetch("/api/client-profile", { cache: "no-store" }).catch(() => ({ ok: false, json: async () => ({}) }));
    const json = await res.json().catch(() => ({}));
    if (res.ok && !json.error) {
      setProfile(json.data || null);
    }
    setLoading(false);
  }, [session?.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional initial data fetch when authenticated session is available
    if (session?.id) loadData();
  }, [session?.id, loadData]);

  const metrics = useMemo(() => {
    const activeWarranties = warranties.filter((item) => item.status === "active").length;
    const pendingWarranties = warranties.filter((item) => item.status === "pending").length;
    const expiredWarranties = warranties.filter((item) => item.status === "expired").length;
    const openTickets = tickets.filter((item) => item.status === "open").length;
    const inProgressTickets = tickets.filter((item) => item.status === "in_progress").length;
    const closedTickets = tickets.filter((item) => item.status === "closed").length;
    const ratingValues = feedbackItems.map((item) => Number(item.rating || 0)).filter(Boolean);
    const avgRating =
      ratingValues.length > 0
        ? (ratingValues.reduce((sum, value) => sum + value, 0) / ratingValues.length).toFixed(1)
        : "—";

    return {
      activeWarranties,
      pendingWarranties,
      expiredWarranties,
      openTickets,
      inProgressTickets,
      closedTickets,
      pendingTickets: openTickets + inProgressTickets,
      avgRating,
      ratingCount: ratingValues.length
    };
  }, [warranties, tickets, feedbackItems]);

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
    return list
      .filter((item) => item.at)
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 6);
  }, [warranties, tickets, feedbackItems]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = useMemo(
    () => String(profile?.name || session?.email || "there").trim().split(/[\s@]/)[0],
    [profile, session]
  );

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const clearReadNotifications = async () => {
    if (!session?.id) return;
    setNotifStatus("");
    const res = await fetch("/api/notifications?read=true", {
      method: "DELETE"
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setNotifStatus(json.error || "Failed to clear notifications.");
    } else {
      setNotifStatus("Read notifications cleared.");
    }
  };

  if (loading) {
    return (
      <PageShell>
        <DashboardSkeleton />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <AdminPageHeader
        eyebrow="Client Portal"
        title={`${greeting}, ${firstName}`}
        description={`Here is your account overview for ${today}. Manage warranties, support tickets and feedback from one place.`}
        actions={
          <button
            type="button"
            onClick={loadData}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-admin-line bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-blue focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh data
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Warranties"
          value={warranties.length}
          hint={`${metrics.activeWarranties} active · ${metrics.expiredWarranties} expired`}
          icon={ShieldCheck}
          tone="emerald"
          loading={false}
        />
        <AdminStatCard
          label="Support Tickets"
          value={tickets.length}
          hint={`${metrics.openTickets} open · ${metrics.inProgressTickets} in progress`}
          icon={LifeBuoy}
          tone="blue"
          loading={false}
        />
        <AdminStatCard
          label="Feedback"
          value={feedbackItems.length}
          hint={`${metrics.ratingCount} response${metrics.ratingCount === 1 ? "" : "s"} · avg ${metrics.avgRating}★`}
          icon={MessageSquareQuote}
          tone="amber"
          loading={false}
        />
        <AdminStatCard
          label="Profile"
          value={1}
          hint={profile ? `${profile.hospital_name || "Hospital"} · ${profile.contact || "No contact"}` : "Incomplete"}
          icon={UsersRound}
          tone="teal"
          loading={false}
        />
      </div>

      <AdminPanel
        title="Quick actions"
        description="Pick a task to continue."
        actions={<ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.id}
                href={action.href}
                className="group flex min-h-[80px] flex-col items-start justify-between gap-2 rounded-xl border border-admin-line bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-admin-blue/30 hover:bg-admin-blue-soft/50 hover:shadow-admin"
              >
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white ${action.tone === "emerald" ? "bg-emerald-50 text-emerald-600" : action.tone === "blue" ? "bg-blue-50 text-blue-600" : action.tone === "amber" ? "bg-amber-50 text-amber-600" : "bg-teal-50 text-teal-600"} shadow-sm transition-colors group-hover:bg-white group-hover:text-admin-ink`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-slate-700 group-hover:text-admin-ink leading-none">
                  {action.label}
                </span>
                <span className="mt-auto text-[10px] leading-4 text-slate-500 line-clamp-2">{action.description}</span>
              </Link>
            );
          })}
        </div>
      </AdminPanel>

      <div className="grid gap-5 lg:grid-cols-2">
        <AdminPanel
          title="Warranty coverage"
          description="Your warranty mix by status."
          actions={
            <Link
              href="/client/warranty"
              className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {warranties.length ? (
            <DonutChart
              data={warrantyData}
              centerLabel="Warranties"
              centerValue={warranties.length}
              ariaLabel={`Warranty distribution: ${metrics.activeWarranties} active, ${metrics.pendingWarranties} pending, ${metrics.expiredWarranties} expired`}
            />
          ) : (
            <AdminEmptyState
              icon={ShieldCheck}
              title="No warranties yet"
              description="Your warranties will appear here once added by your administrator."
              action={
                <Link href="/client/warranty" className="text-xs font-semibold text-admin-blue">
                  Go to Warranty Tracking
                </Link>
              }
            />
          )}
        </AdminPanel>

        <AdminPanel
          title="Support tickets"
          description="Your tickets by status."
          actions={
            <Link
              href="/client/support"
              className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue hover:text-admin-blue-strong"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {tickets.length ? (
            <DistributionBars data={ticketData} emptyLabel="No tickets yet." />
          ) : (
            <p className="rounded-lg border border-dashed border-admin-line bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
              No tickets yet. Submit one from Support Tickets.
            </p>
          )}
        </AdminPanel>
      </div>

      <AdminPanel title="Recent activity" description="Your latest warranty, support and feedback updates.">
        {activities.length ? (
          <div className="space-y-3">
            {activities.map((item) => {
              const style = ACTIVITY_STYLES[item.kind];
              return (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg border border-admin-line/60 bg-slate-50/50">
                  <span className={`shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-lg ${style.className} flex-shrink-0`}>
                    <style.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-[11px] leading-4 text-slate-500">
                      {item.meta} · {relativeTime(item.at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <AdminEmptyState
            icon={CalendarDays}
            title="No recent activity"
            description="Your warranty, support and feedback updates will appear here."
          />
        )}
      </AdminPanel>

      <AdminPanel title="Notifications" description="Remove old read notifications from your list.">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Read notifications</p>
            <p className="text-xs text-slate-500 mt-1">
              Cleared notifications are removed from your notification list.
            </p>
          </div>
          <Button variant="secondary" className="px-4" onClick={clearReadNotifications}>
            Delete Read
          </Button>
        </div>
        {notifStatus && <p className="text-sm text-slate-600 mt-3">{notifStatus}</p>}
      </AdminPanel>
    </PageShell>
  );
}
