"use client";

import React from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";
import EmptyState from "../../../components/ui/EmptyState";
import Badge from "../../../components/ui/Badge";

export default function AdminFeedbackPanel({
  activePanel,
  openPanel,
  onClose,
  feedbackItems
}) {
  return (
    <OverlayPanel
      title="Feedback"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <Card className="p-6">
        {feedbackItems.length === 0 ? (
          <EmptyState title="No feedback yet" description="Feedback will appear here." />
        ) : (
          <div className="space-y-3">
            {feedbackItems.map((f) => (
              <Card key={f.id} className="p-3">
                <div className="text-xs text-slate-500">
                  {f.client_name || "Client"} · {f.hospital_name || "Hospital"}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Badge
                    variant={
                      f.rating >= 4 ? "emerald" : f.rating >= 3 ? "amber" : "rose"
                    }
                  >
                    Rating {f.rating}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    {f.created_at ? new Date(f.created_at).toLocaleDateString() : "—"}
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-2">{f.message || "—"}</p>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </OverlayPanel>
  );
}
