"use client";

import React, { useState } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import { buildWhatsAppUrl, ENQUIRY_LABELS } from "../lib/enquiries";

const COPY = {
  contact: {
    heading: "Send Us Your Requirements",
    messageLabel: "How can we help?",
    button: "Send Enquiry"
  },
  quote: {
    heading: "Request a Quotation",
    messageLabel: "Configuration, quantity and site requirements",
    button: "Request Quote"
  },
  demo: {
    heading: "Book a Demo",
    messageLabel: "What would you like to see in the demo?",
    button: "Request Demo"
  }
};

const EnquiryFormClient = ({ type = "contact", productId = "", productName = "" }) => {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [fallbackUrl, setFallbackUrl] = useState("");
  const copy = COPY[type] || COPY.contact;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const data = new FormData(event.currentTarget);
    const values = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      organization: String(data.get("organization") || ""),
      message: String(data.get("message") || ""),
      website: String(data.get("website") || "")
    };

    setFallbackUrl(buildWhatsAppUrl({ ...values, type, productId }));

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          ...values,
          productId
        })
      });
      const json = await response.json();
      if (response.ok && json.success) {
        setStatus({
          kind: "success",
          reference: json.reference,
          notification: json.notification
        });
      } else {
        setStatus({ kind: "error", message: json.error || "Your enquiry could not be saved." });
      }
    } catch {
      setStatus({ kind: "error", message: "Your enquiry could not be submitted. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (status?.kind === "success") {
    return (
      <Card className="p-6">
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
          <h3 className="font-bold">Enquiry saved</h3>
          <p className="mt-1 text-sm">
            Reference <strong>{status.reference}</strong>. Our team reviews new enquiries and will
            follow up using the contact details you provided.
          </p>
          <p className="mt-2 text-xs">
            {status.notification === "webhook_delivered"
              ? "A notification was sent to the configured review channel."
              : "Email notification is not configured; the enquiry is stored for admin review."}
          </p>
        </div>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => {
            setStatus(null);
            setFallbackUrl("");
          }}
        >
          Submit another enquiry
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-1 text-slate-900">{copy.heading}</h3>
      <p className="text-sm text-slate-600 mb-4">
        {ENQUIRY_LABELS[type] || ENQUIRY_LABELS.contact}
        {productName ? ` · ${productName}` : ""}
      </p>

      {status?.kind === "error" ? (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          <p>{status.message}</p>
          {fallbackUrl ? (
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block font-semibold underline"
            >
              Continue on WhatsApp instead
            </a>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit}>
        <div className="space-y-3">
          <label className="block">
            <span className="sr-only">Full name</span>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              className="input"
              autoComplete="name"
              minLength={2}
              maxLength={120}
              required
            />
          </label>
          <label className="block">
            <span className="sr-only">Email address</span>
            <input
              type="email"
              name="email"
              placeholder="Email"
              className="input"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label className="block">
            <span className="sr-only">Phone or WhatsApp number</span>
            <input
              type="tel"
              name="phone"
              placeholder="Phone / WhatsApp"
              className="input"
              autoComplete="tel"
              maxLength={40}
            />
          </label>
          <label className="block">
            <span className="sr-only">Organization</span>
            <input
              type="text"
              name="organization"
              placeholder="Hospital / Organization (optional)"
              className="input"
              autoComplete="organization"
              maxLength={160}
            />
          </label>
          <label className="block">
            <span className="sr-only">{copy.messageLabel}</span>
            <textarea
              name="message"
              placeholder={copy.messageLabel}
              className="input"
              rows={4}
              minLength={10}
              maxLength={5000}
              required
            />
          </label>
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Saving enquiry…" : copy.button}
          </Button>
        </div>
      </form>
      <p className="text-xs text-slate-500 mt-3">
        Submitting saves your enquiry in our system. We do not claim an email has been sent.
      </p>
    </Card>
  );
};

export default EnquiryFormClient;
