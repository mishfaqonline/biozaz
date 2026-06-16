"use client";

import React from "react";
import Button from "../../../components/ui/Button";

export default function AdminHeader({ onLogout }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
      <div>
        <h1 className="section-heading">Admin Dashboard</h1>
        <p className="text-slate-600 text-sm mt-1">
          Manage client operations, support, and product workflows with confidence.
        </p>
      </div>
      <Button variant="secondary" className="px-4" onClick={onLogout}>
        Logout
      </Button>
    </div>
  );
}
