"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import { useRequireAuth } from "../../lib/useAuth";
import Button from "../../components/ui/Button";

export default function ClientDashboardPage() {
  const session = useRequireAuth("/login");
  const [warrantyCount, setWarrantyCount] = useState(0);
  const [ticketCount, setTicketCount] = useState(0);
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [profile, setProfile] = useState(null);
  const [notifStatus, setNotifStatus] = useState("");

  const loadCounts = async () => {
    if (!session?.access_token) return;
    const headers = { Authorization: `Bearer ${session.access_token}` };
    const [w, s, f] = await Promise.all([
      fetch("/api/warranties", { headers, cache: "no-store" }).then((r) => r.json()),
      fetch("/api/support", { headers, cache: "no-store" }).then((r) => r.json()),
      fetch("/api/feedback", { headers, cache: "no-store" }).then((r) => r.json())
    ]);
    setWarrantyCount((w?.data || []).length);
    setTicketCount((s?.data || []).length);
    setFeedbackCount((f?.data || []).length);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadCounts();
  }, [session]);

  const loadProfile = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/client-profile", {
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    const json = await res.json();
    setProfile(json?.data || null);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadProfile();
  }, [session]);

  const clearReadNotifications = async () => {
    if (!session?.access_token) return;
    setNotifStatus("");
    const res = await fetch("/api/notifications?read=true", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setNotifStatus(json.error || "Failed to clear notifications.");
    } else {
      setNotifStatus("Read notifications cleared.");
    }
  };

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Client dashboard is unavailable because Supabase environment variables are missing.
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div>
            <h1 className="section-heading">Client Dashboard</h1>
            <p className="text-slate-600 text-sm mt-1">Manage your account and requests.</p>
          </div>
        </div>

        <div className="flex flex-row gap-6">
          <ClientSidebar active="dashboard" />

          <div className="flex-1">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card p-4 border-l-4 border-emerald-500">
            <p className="text-xs uppercase tracking-wide text-slate-500">Warranties</p>
            <p className="text-slate-900 font-semibold">{warrantyCount}</p>
          </div>
          <div className="card p-4 border-l-4 border-sky-500">
            <p className="text-xs uppercase tracking-wide text-slate-500">Support Tickets</p>
            <p className="text-slate-900 font-semibold">{ticketCount}</p>
          </div>
          <div className="card p-4 border-l-4 border-amber-500">
            <p className="text-xs uppercase tracking-wide text-slate-500">Feedback</p>
            <p className="text-slate-900 font-semibold">{feedbackCount}</p>
          </div>
          <div className="card p-4 border-l-4 border-slate-900">
            <p className="text-xs uppercase tracking-wide text-slate-500">Profile</p>
            <p className="text-slate-900 font-semibold">
              {profile?.name || "Client"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {profile?.hospital_name || "Hospital"}
            </p>
          </div>
        </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <a href="/client/warranty" className="card p-5">
                <h3 className="text-lg font-semibold text-slate-900">Warranty Tracking</h3>
                <p className="text-sm text-slate-600 mt-2">
                  View your warranty items and status.
                </p>
              </a>
              <a href="/client/support" className="card p-5">
                <h3 className="text-lg font-semibold text-slate-900">Support</h3>
                <p className="text-sm text-slate-600 mt-2">
                  Create and track support tickets.
                </p>
              </a>
              <a href="/client/feedback" className="card p-5">
                <h3 className="text-lg font-semibold text-slate-900">Feedback</h3>
                <p className="text-sm text-slate-600 mt-2">
                  Share your overall experience.
                </p>
              </a>
              <a href="/client/profile" className="card p-5">
                <h3 className="text-lg font-semibold text-slate-900">Profile</h3>
                <p className="text-sm text-slate-600 mt-2">
                  Update contact and organization details.
                </p>
              </a>
            </div>

            <div className="card p-5 mt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Notifications</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Remove old read notifications from your list.
                  </p>
                </div>
                <Button variant="secondary" className="px-4" onClick={clearReadNotifications}>
                  Delete Read
                </Button>
              </div>
              {notifStatus && <p className="text-sm text-slate-600 mt-3">{notifStatus}</p>}
            </div>
          </div>
        </div>
    </PageShell>
  );
}
