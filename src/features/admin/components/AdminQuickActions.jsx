"use client";

import React from "react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";

export default function AdminQuickActions({ openPanel }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
        <span className="text-xs text-slate-500">Choose a task</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Button variant="primary" className="text-xs px-2 py-2" onClick={() => openPanel("client")}>
          Register Client
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("productForm")}>
          Add Product
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("productList")}>
          Edit Products
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("users")}>
          Manage Users
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("warranty")}>
          Warranty
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("support")}>
          Support Tickets
        </Button>
        <Button variant="secondary" className="text-xs px-2 py-2" onClick={() => openPanel("feedback")}>
          Feedback
        </Button>
      </div>
    </Card>
  );
}
