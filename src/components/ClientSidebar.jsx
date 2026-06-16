"use client";

import Link from "next/link";

const linkClass = (active) =>
  `block px-3 py-2 rounded-lg text-sm font-semibold ${
    active ? "bg-sky-600 text-white" : "text-slate-700 hover:bg-sky-50"
  }`;

export default function ClientSidebar({ active }) {
  return (
    <aside className="w-full lg:w-64">
      <div className="card p-4 sticky top-24">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-4">Menu</p>
        <div className="space-y-2">
          <Link href="/client/dashboard" className={linkClass(active === "dashboard")}>
            Dashboard
          </Link>
          <Link href="/client/profile" className={linkClass(active === "profile")}>
            Profile
          </Link>
          <Link href="/client/warranty" className={linkClass(active === "warranty")}>
            Warranty Tracking
          </Link>
          <Link href="/client/support" className={linkClass(active === "support")}>
            Support Tickets
          </Link>
          <Link href="/client/feedback" className={linkClass(active === "feedback")}>
            Feedback
          </Link>
        </div>
      </div>
    </aside>
  );
}
