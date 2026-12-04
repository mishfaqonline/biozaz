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
      <Card className="p-6 sm:p-8">
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-900" role="status" aria-live="polite">
          <h3 className="text-base font-semibold">Enquiry received</h3>
          <p className="mt-2 text-sm leading-6">
            Reference <strong>{status.reference}</strong>. Your enquiry has been saved. We’ll follow up using the contact
            details you provided.
          </p>
          {status.notification === "webhook_failed" ? (
            <p className="mt-2 text-sm leading-6 text-emerald-800">
              The enquiry was saved, but the internal review notification could not be confirmed.
            </p>
          ) : null}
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
    <Card className="p-6 sm:p-8">
      <h3 className="text-xl font-semibold text-ink">{copy.heading}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">
        {ENQUIRY_LABELS[type] || ENQUIRY_LABELS.contact}
        {productName ? ` for ${productName}` : ""}. Fields marked with * are required.
      </p>

      {status?.kind === "error" ? (
        <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert" aria-live="assertive">
          <p>{status.message}</p>
          {fallbackUrl ? (
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-semibold underline"
            >
              Continue on WhatsApp instead
            </a>
          ) : null}
        </div>
      ) : null}



      <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Full name <span className="text-rose-700">*</span></span>
            <input
              type="text"
              name="name"
              className="input"
              autoComplete="name"
              minLength={2}
              maxLength={120}
              required
            />
          </label>
          <label className="block">
            <span className="label">Work email <span className="text-rose-700">*</span></span>
            <input
              type="email"
              name="email"
              className="input"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Phone / WhatsApp</span>
            <input
              type="tel"
              name="phone"
              className="input"
              autoComplete="tel"
              maxLength={40}
              placeholder="+92..."
            />
          </label>
          <label className="block">
            <span className="label">Hospital / organization</span>
            <input
              type="text"
              name="organization"
              className="input"
              autoComplete="organization"
              maxLength={160}
            />
          </label>
        </div>
        <label className="block">
          <span className="label">{copy.messageLabel} <span className="text-rose-700">*</span></span>
          <textarea
            name="message"
            className="input min-h-32"
            rows={5}
            minLength={10}
            maxLength={5000}
            required
          />
        </label>
        <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
          {submitting ? "Saving enquiry..." : copy.button}
        </Button>
      </form>
      <p className="mt-4 text-xs leading-5 text-muted">
        Your enquiry is saved in our system when you submit this form. We’ll use your contact details to respond.
      </p>
    </Card>
  );
};

export default EnquiryFormClient;
