"use client";

import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import Card from "./ui/Card";
import Button from "./ui/Button";

export default function HomeSupportAndRatings() {
  const [ticketNumber, setTicketNumber] = useState("");
  const [ticketEmail, setTicketEmail] = useState("");
  const [ticketStatus, setTicketStatus] = useState(null);
  const [ticketError, setTicketError] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    const loadRatings = async () => {
      const res = await fetch("/api/feedback/public", { cache: "no-store" });
      const json = await res.json();
      setRatings(json.data || []);
    };
    loadRatings();
  }, []);

  const trackTicket = async () => {
    const email = ticketEmail.trim();
    if (!ticketNumber || !email) {
      setTicketError("Ticket number and email are required.");
      return;
    }
    setTicketLoading(true);
    setTicketError("");
    setTicketStatus(null);
    const res = await fetch(
      `/api/support/track?ticket=${encodeURIComponent(ticketNumber)}&email=${encodeURIComponent(
        email
      )}`
    );
    const json = await res.json();
    if (!res.ok || json.error) {
      setTicketError(json.error || "Ticket not found.");
    } else {
      setTicketStatus(json.data);
    }
    setTicketLoading(false);
  };

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h3 className="text-lg font-semibold text-slate-900">Track Support Ticket</h3>
        <p className="text-slate-600 text-sm mt-1">
          Enter your ticket number and email to see the current status.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
          <input
            type="text"
            placeholder="Ticket number"
            className="input"
            value={ticketNumber}
            onChange={(e) => setTicketNumber(e.target.value)}
          />
          <input
            type="email"
            placeholder="Email used for the ticket"
            className="input"
            value={ticketEmail}
            onChange={(e) => setTicketEmail(e.target.value)}
          />
        </div>
        <div className="flex w-full gap-2 mt-3">
          <Button onClick={trackTicket} className="px-4" disabled={ticketLoading}>
            {ticketLoading ? "Checking..." : "Track"}
          </Button>
        </div>
        {ticketError && <p className="text-red-600 text-sm mt-3">{ticketError}</p>}
        {ticketStatus && (
          <div className="mt-3 text-sm text-slate-700">
            <strong>{ticketStatus.ticket_number}</strong> · {ticketStatus.subject} ·{" "}
            {ticketStatus.status}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-semibold text-slate-900">Client Ratings</h3>
        <p className="text-slate-600 text-sm mt-1">
          Trusted by clinics and hospitals across the region.
        </p>
        <div className="flex items-center gap-2 mt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="w-5 h-5 text-amber-500 fill-amber-500" />
          ))}
          <span className="text-sm font-semibold text-slate-700">4.8/5</span>
        </div>
        <div className="mt-4 space-y-3">
          {ratings.length === 0 ? (
            <p className="text-sm text-slate-600">No feedback yet.</p>
          ) : (
            ratings.map((r) => (
              <Card key={r.id} className="p-3">
                <div className="text-sm font-semibold text-slate-900">
                  {r.client_name || "Client"} · {r.hospital_name || "Hospital"}
                </div>
                <div className="text-xs text-slate-500 mt-1">Rating: {r.rating}/5</div>
                {r.message ? (
                  <p className="text-sm text-slate-700 mt-2">{r.message}</p>
                ) : null}
              </Card>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
