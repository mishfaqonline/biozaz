"use client";

import React from "react";
import { LifeBuoy, Package, ShieldCheck, UsersRound } from "lucide-react";
import AdminStatCard from "./AdminStatCard";

export default function AdminStats({
  productsCount = 0,
  clientsCount = 0,
  activeWarranties = 0,
  pendingTickets = 0,
  pendingWarranties = 0,
  expiredWarranties = 0,
  openTickets = 0,
  inProgressTickets = 0,
  categoriesCount = 0,
  adminCount = 0,
  suspendedCount = 0,
  loading = false
}) {
  const cards = [
    {
      label: "Total products",
      value: productsCount,
      hint: `${categoriesCount} categor${categoriesCount === 1 ? "y" : "ies"} in the catalogue`,
      icon: Package,
      tone: "blue"
    },
    {
      label: "Total clients",
      value: clientsCount,
      hint: `${adminCount} admin${adminCount === 1 ? "" : "s"} · ${suspendedCount} suspended`,
      icon: UsersRound,
      tone: "teal"
    },
    {
      label: "Active warranties",
      value: activeWarranties,
      hint: `${pendingWarranties} pending · ${expiredWarranties} expired`,
      icon: ShieldCheck,
      tone: "emerald"
    },
    {
      label: "Pending support",
      value: pendingTickets,
      hint: `${openTickets} open · ${inProgressTickets} in progress`,
      icon: LifeBuoy,
      tone: "amber"
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <AdminStatCard key={card.label} {...card} loading={loading} />
      ))}
    </div>
  );
}
