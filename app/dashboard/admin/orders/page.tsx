"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatPrice, formatDate } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = { pending: "bg-amber-50 text-amber-700 border-amber-200", accepted: "bg-blue-50 text-blue-700 border-blue-200", delivered: "bg-green-50 text-green-700 border-green-200", cancelled: "bg-gray-100 text-gray-700 border-gray-200", rejected: "bg-red-50 text-red-700 border-red-200" };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || ""}`}>{status}</span>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ orders: Order[] }>("/orders/admin/all")
      .then((d) => { if (active) setOrders(d.orders || []); })
      .catch((e: unknown) => { if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load orders."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => orders.filter((o) => {
    if (status !== "all" && o.status !== status) return false;
    const hay = `${o.id} ${o.customerName} ${o.customerEmail} ${o.vendorName} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase();
    return hay.includes(q.toLowerCase().trim());
  }), [orders, status, q]);

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Orders" description="View and monitor all customer orders across the platform.">
        <div className="surface rounded-2xl p-6">
          <div className="mb-5 grid gap-3 md:grid-cols-[1fr_200px]">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order, customer, vendor, or item" className="bg-white" />
            <Select value={status} onValueChange={(v) => v && setStatus(v)}>
              <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No orders found.</div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">Order</th><th className="py-3 pr-4 font-medium">Customer</th><th className="py-3 pr-4 font-medium">Vendor</th><th className="py-3 pr-4 font-medium">Items</th><th className="py-3 pr-4 font-medium">Total</th><th className="py-3 pr-4 font-medium">Status</th><th className="py-3 font-medium">Date</th></tr></thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="border-b border-border/60 last:border-0 align-top">
                      <td className="py-3 pr-4 font-medium text-[#2A1A17]">#{o.id.slice(-6).toUpperCase()}</td>
                      <td className="py-3 pr-4 text-[#5A4A45]"><div>{o.customerName}</div><div className="text-xs text-[#8A7A74]">{o.customerEmail}</div></td>
                      <td className="py-3 pr-4 text-[#5A4A45]">{o.vendorName}</td>
                      <td className="py-3 pr-4 text-[#5A4A45] max-w-[260px]"><div className="line-clamp-2">{o.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}</div></td>
                      <td className="py-3 pr-4 text-[#2A1A17]">{formatPrice(o.totalAmount)}</td>
                      <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                      <td className="py-3 text-[#6F5B55] whitespace-nowrap">{formatDate(o.createdAt)}</td>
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
