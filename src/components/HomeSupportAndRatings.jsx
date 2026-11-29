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
      try {
        const res = await fetch("/api/feedback/public", { cache: "no-store" });
        const json = await res.json();
        setRatings(json.data || []);
      } catch {
        setRatings([]);
      }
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
    try {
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
    } catch {
      setTicketError("Ticket lookup is unavailable. Please try again.");
    }
    setTicketLoading(false);
  };

  const numericRatings = ratings
    .map((item) => Number(item.rating))
    .filter((value) => Number.isFinite(value));
  const averageRating = numericRatings.length
    ? numericRatings.reduce((sum, value) => sum + value, 0) / numericRatings.length
    : null;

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
          Feedback submitted through the Biozaz client portal.
        </p>
        {averageRating !== null ? (
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i <= Math.round(averageRating)
                    ? "text-amber-500 fill-amber-500"
                    : "text-slate-300"
                }`}
              />
            ))}
            <span className="text-sm font-semibold text-slate-700">
              {averageRating.toFixed(1)}/5 from {numericRatings.length} submission
              {numericRatings.length === 1 ? "" : "s"}
            </span>
          </div>
        ) : (
          <p className="text-sm text-slate-600 mt-4">No client ratings have been submitted yet.</p>
        )}
        <div className="mt-4 space-y-3">
          {ratings.length === 0 ? null : (
            ratings.map((r) => (
              <Card key={r.id} className="p-3">
                <div className="text-sm font-semibold text-slate-900">
                  {r.client_name || "Verified client"}
                  {r.hospital_name ? ` · ${r.hospital_name}` : ""}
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
