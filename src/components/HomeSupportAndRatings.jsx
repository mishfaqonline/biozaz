"use client";

import React, { useEffect, useId, useState } from "react";
import { Star } from "lucide-react";
import Card from "./ui/Card";
import Button from "./ui/Button";

export default function HomeSupportAndRatings() {
  const [ticketNumber, setTicketNumber] = useState("");
  const [ticketEmail, setTicketEmail] = useState("");
  const [ticketStatus, setTicketStatus] = useState(null);
  const [ticketError, setTicketError] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ratingSummary, setRatingSummary] = useState({ averageRating: null, count: 0 });
  const ticketNumberId = useId();
  const ticketEmailId = useId();

  useEffect(() => {
    const loadRatings = async () => {
      try {
        const res = await fetch("/api/feedback/public", { cache: "no-store" });
        const json = await res.json();
        const summary = json?.data;
        const average = Number(summary?.averageRating);
        const count = Number(summary?.count);
        setRatingSummary({
          averageRating:
            Number.isFinite(average) && average >= 1 && average <= 5 ? average : null,
          count: Number.isInteger(count) && count >= 0 ? count : 0
        });
      } catch {
        setRatingSummary({ averageRating: null, count: 0 });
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

  const { averageRating, count } = ratingSummary;

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h3 className="text-lg font-semibold text-slate-900">Track Support Ticket</h3>
        <p className="text-slate-600 text-sm mt-1">
          Enter your ticket number and email to see the current status.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
          <div>
            <label htmlFor={ticketNumberId} className="sr-only">
              Ticket number
            </label>
            <input
              id={ticketNumberId}
              type="text"
              placeholder="Ticket number"
              className="input"
              value={ticketNumber}
              onChange={(e) => setTicketNumber(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor={ticketEmailId} className="sr-only">
              Email used for the ticket
            </label>
            <input
              id={ticketEmailId}
              type="email"
              placeholder="Email used for the ticket"
              className="input"
              value={ticketEmail}
              onChange={(e) => setTicketEmail(e.target.value)}
            />
          </div>
        </div>
        <div className="flex w-full gap-2 mt-3">
          <Button onClick={trackTicket} className="px-4" disabled={ticketLoading}>
            {ticketLoading ? "Checking..." : "Track"}
          </Button>
        </div>
        {ticketError && (
          <p role="alert" className="text-red-600 text-sm mt-3">
            {ticketError}
          </p>
        )}
        {ticketStatus && (
          <div role="status" aria-live="polite" className="mt-3 text-sm text-slate-700">
            <strong>{ticketStatus.ticket_number}</strong> · {ticketStatus.subject} ·{" "}
            {ticketStatus.status}
          </div>
        )}
      </Card>

      {count > 0 && averageRating !== null ? (
        <Card className="p-5">
          <h3 className="text-lg font-semibold text-slate-900">Client Rating Summary</h3>
          <p className="text-slate-600 text-sm mt-1">
            Anonymous average of ratings submitted through the Biozaz client portal.
          </p>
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
              {averageRating.toFixed(1)}/5 from {count} rating{count === 1 ? "" : "s"}
            </span>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
