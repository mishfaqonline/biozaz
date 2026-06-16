"use client";

import React from "react";
import Card from "../../../components/ui/Card";

const linkClass = (active) =>
  `w-full text-left px-3 py-2 rounded-lg text-sm font-semibold ${
    active ? "bg-sky-600 text-white" : "text-slate-700 hover:bg-sky-50"
  }`;

export default function AdminSidebar({ activePanel, openPanel }) {
  return (
    <aside className="w-full lg:w-64">
      <Card className="p-4 sticky top-24">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-4">Menu</p>
        <div className="space-y-2">
          <button type="button" onClick={() => openPanel("dashboard")} className={linkClass(activePanel === "dashboard")}>
            Dashboard
          </button>
          <button type="button" onClick={() => openPanel("client")} className={linkClass(activePanel === "client")}>
            Register Client
          </button>
          <button type="button" onClick={() => openPanel("productForm")} className={linkClass(activePanel === "productForm")}>
            Add Product
          </button>
          <button type="button" onClick={() => openPanel("productList")} className={linkClass(activePanel === "productList")}>
            Edit Products
          </button>
          <button type="button" onClick={() => openPanel("users")} className={linkClass(activePanel === "users")}>
            Manage Users
          </button>
          <button type="button" onClick={() => openPanel("warranty")} className={linkClass(activePanel === "warranty")}>
            Warranty
          </button>
          <button type="button" onClick={() => openPanel("support")} className={linkClass(activePanel === "support")}>
            Support Tickets
          </button>
          <button type="button" onClick={() => openPanel("feedback")} className={linkClass(activePanel === "feedback")}>
            Feedback
          </button>
        </div>
      </Card>
    </aside>
  );
}
