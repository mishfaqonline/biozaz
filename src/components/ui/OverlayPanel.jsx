"use client";

import React from "react";
import Button from "./Button";

export default function OverlayPanel({
  title,
  onClose,
  sidebar,
  actions,
  children
}) {
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm">
      <div className="w-full h-full bg-white overflow-auto">
        <div className="max-w-6xl mx-auto px-6 pt-24 pb-10 flex gap-6">
          {sidebar}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
              <div className="flex items-center gap-2">
                {actions}
                <Button variant="secondary" className="px-4" onClick={onClose}>
                  Back to Dashboard
                </Button>
              </div>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
