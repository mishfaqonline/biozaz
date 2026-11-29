"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useRequireAuth } from "../../lib/useAuth";

export default function ClientFeedbackPage() {
  const session = useRequireAuth("/login");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  const loadFeedback = async () => {
    if (!session?.access_token) return;
    setListLoading(true);
    const res = await fetch("/api/feedback", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setItems(json.data || []);
    setListLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadFeedback();
  }, [session]);

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!session?.access_token) return;
    setLoading(true);
    setStatus("");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ rating, message })
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setStatus(json.error || "Failed to submit feedback.");
    } else {
      setStatus("Feedback sent.");
      setMessage("");
      setRating(5);
      await loadFeedback();
    }
    setLoading(false);
  };

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Feedback is unavailable because Supabase environment variables are missing.
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
        <div className="flex flex-col lg:flex-row gap-6">
          <ClientSidebar active="feedback" />
          <div className="flex-1">
            <h1 className="section-heading">Feedback</h1>
            <p className="text-slate-600 mt-2">Share your experience.</p>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="card p-6">
                <form onSubmit={submitFeedback} className="space-y-4">
                  <select
                    className="input"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        Rating {r}
                      </option>
                    ))}
                  </select>
                  <textarea
                    className="input"
                    placeholder="Share feedback"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button className="w-full" disabled={loading}>
                    {loading ? "Sending..." : "Submit Feedback"}
                  </Button>
                  {status && <p className="text-sm text-slate-600">{status}</p>}
                </form>
              </div>

              <div className="card p-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Your Feedback</h2>
                {listLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="card p-3">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/2 mt-2" />
                      </div>
                    ))}
                  </div>
                ) : items.length === 0 ? (
                  <EmptyState title="No feedback yet" description="Your feedback will appear here." />
                ) : (
                  <div className="space-y-3">
                    {items.map((f) => (
                      <div key={f.id} className="card p-3">
                        <div className="text-xs text-slate-500">Rating: {f.rating}</div>
                        <p className="text-sm text-slate-700 mt-2">{f.message || "—"}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
    </PageShell>
  );
}
