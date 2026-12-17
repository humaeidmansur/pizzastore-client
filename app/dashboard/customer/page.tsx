"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ShoppingBag, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function CustomerOverviewPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ orders: Order[] }>("/orders/my")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pending = orders.filter((o) => o.status === "pending").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const cancelled = orders.filter((o) => o.status === "cancelled" || o.status === "rejected").length;

  const stats = [
    { label: "Total Orders", value: orders.length, icon: ShoppingBag, color: "bg-[#F8EAE5] text-primary" },
    { label: "Pending", value: pending, icon: Clock, color: "bg-amber-50 text-amber-700" },
    { label: "Delivered", value: delivered, icon: CheckCircle2, color: "bg-green-50 text-green-700" },
    { label: "Cancelled/Rejected", value: cancelled, icon: XCircle, color: "bg-red-50 text-red-700" },
  ];

  return (
    <RoleGuard allow={["customer"]}>
      <DashboardShell role="customer" title="Overview" description="Track your pizza orders and account activity.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="surface rounded-2xl p-5">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-5 w-5" /></div>
              <p className="mt-4 text-2xl font-bold text-[#2A1A17]">{loading ? "—" : s.value}</p>
              <p className="text-sm text-[#6F5B55]">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 surface rounded-2xl p-6">
          <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Recent Orders</h2>
          <p className="mt-1 text-sm text-[#6F5B55]">Your latest pizza orders.</p>
          {loading ? (
            <div className="mt-6 space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          ) : orders.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No orders yet. Your next favorite pizza is waiting!</div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">Order</th><th className="py-3 pr-4 font-medium">Vendor</th><th className="py-3 pr-4 font-medium">Total</th><th className="py-3 pr-4 font-medium">Status</th></tr></thead>
                <tbody>
                  {orders.slice(0,5).map((o) => (
                    <tr key={o.id} className="border-b border-border/60 last:border-0">
                      <td className="py-3 pr-4 font-medium text-[#2A1A17]">#{o.id.slice(-6).toUpperCase()}</td>
                      <td className="py-3 pr-4 text-[#5A4A45]">{o.vendorName}</td>
                      <td className="py-3 pr-4 text-[#2A1A17]">{formatPrice(o.totalAmount)}</td>
                      <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    accepted: "bg-blue-50 text-blue-700 border-blue-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-gray-100 text-gray-700 border-gray-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || "bg-gray-100 text-gray-700 border-gray-200"}`}>{status}</span>;
}
