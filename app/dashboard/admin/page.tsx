"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Users, Store, Pizza, ShoppingBag, DollarSign, Clock, Receipt } from "lucide-react";

type Stats = { totalUsers:number; customers:number; vendors:number; premiumVendors:number; totalMenuItems:number; pendingMenuItems:number; approvedMenuItems:number; totalOrders:number; pendingOrders:number; revenue:number; totalTransactions:number };

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { apiFetch<{stats:Stats}>("/admin/stats").then(d=>setStats(d.stats)).catch(()=>{}).finally(()=>setLoading(false)); }, []);

  const cards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "bg-[#F8EAE5] text-primary" },
    { label: "Vendors", value: stats?.vendors ?? 0, icon: Store, color: "bg-blue-50 text-blue-700" },
    { label: "Menu Items", value: stats?.totalMenuItems ?? 0, icon: Pizza, color: "bg-amber-50 text-amber-700" },
    { label: "Orders", value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: "bg-purple-50 text-purple-700" },
    { label: "Transactions", value: stats?.totalTransactions ?? 0, icon: Receipt, color: "bg-emerald-50 text-emerald-700" },
    { label: "Revenue", value: formatPrice(stats?.revenue ?? 0), icon: DollarSign, color: "bg-green-50 text-green-700" },
  ];

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Overview" description="Monitor platform activity and manage PizzaHub.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((c) => (
            <div key={c.label} className="surface rounded-2xl p-5">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}><c.icon className="h-5 w-5" /></div>
              <p className="mt-4 text-2xl font-bold text-[#2A1A17]">{loading ? "—" : c.value}</p>
              <p className="text-sm text-[#6F5B55]">{c.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 surface rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Platform Summary</h2>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
            {[
              ["Customers", stats?.customers],
              ["Premium vendors", stats?.premiumVendors],
              ["Approved menu items", stats?.approvedMenuItems],
              ["Pending menu items", stats?.pendingMenuItems],
              ["Pending orders", stats?.pendingOrders],
              ["Total orders", stats?.totalOrders],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between rounded-xl bg-[#FBF6F1] px-4 py-3">
                <span className="text-[#6F5B55]">{label}</span>
                <span className="font-semibold text-[#2A1A17]">{loading ? "—" : value}</span>
              </div>
            ))}
          </div>
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}
