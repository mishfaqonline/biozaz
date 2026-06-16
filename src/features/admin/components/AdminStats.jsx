"use client";

import React from "react";
import Card from "../../../components/ui/Card";

const labelClass = "text-xs uppercase tracking-wide text-slate-500";

export default function AdminStats({ email, usersCount, productsCount }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
      <Card className="p-4 border-l-4 border-slate-900">
        <p className={labelClass}>Signed In</p>
        <p className="text-slate-900 font-semibold truncate">{email}</p>
      </Card>
      <Card className="p-4 border-l-4 border-emerald-500">
        <p className={labelClass}>Registered Users</p>
        <p className="text-slate-900 font-semibold">{usersCount}</p>
      </Card>
      <Card className="p-4 border-l-4 border-sky-500">
        <p className={labelClass}>Products</p>
        <p className="text-slate-900 font-semibold">{productsCount}</p>
      </Card>
      <Card className="p-4 border-l-4 border-amber-500">
        <p className={labelClass}>Environment</p>
        <p className="text-slate-900 font-semibold">
          {process.env.NODE_ENV === "production" ? "Production" : "Development"}
        </p>
      </Card>
    </div>
  );
}
