"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatPrice, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    accepted: "bg-blue-50 text-blue-700 border-blue-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-gray-100 text-gray-700 border-gray-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || "bg-gray-100 text-gray-700 border-gray-200"}`}>{status}</span>;
}

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const d = await apiFetch<{ orders: Order[] }>("/orders/vendor");
      setOrders(d.orders || []);
    } catch (e: unknown) {
      const message = (e instanceof Error ? e.message : "") || "Failed to load orders.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ orders: Order[] }>("/orders/vendor")
      .then((d) => { if (active) setOrders(d.orders || []); })
      .catch((e: unknown) => {
        if (!active) return;
        const message = (e instanceof Error ? e.message : "") || "Failed to load orders.";
        setError(message);
        toast.error(message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function updateStatus(id: string, status: "accepted" | "rejected" | "delivered") {
    setBusyId(id);
    try {
      await apiFetch(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(`Order ${status}.`);
      await load();
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update order.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <RoleGuard allow={["vendor"]}>
      <DashboardShell role="vendor" title="Orders" description="Review and manage incoming customer orders.">
        <div className="surface rounded-2xl p-6">
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
              <p>{error}</p>
              <Button variant="outline" onClick={load} className="mt-4 border-red-200 text-red-700 hover:bg-red-50">Try Again</Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No orders yet. Orders from customers will appear here.</div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border border-border bg-white p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="font-semibold text-[#2A1A17]">Order #{o.id.slice(-6).toUpperCase()}</p>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="mt-1 text-sm text-[#6F5B55]">{formatDate(o.createdAt)} • {o.customerName} ({o.customerEmail})</p>
                      <p className="mt-2 text-sm text-[#5A4A45]">{o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}</p>
                      <p className="mt-2 text-sm text-[#6F5B55]">Deliver to: {o.deliveryAddress} | Phone: {o.phone}</p>
                      {o.note && <p className="mt-1 text-sm text-[#6F5B55]">Note: {o.note}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end">
                      <p className="font-display text-xl font-bold text-primary">{formatPrice(o.totalAmount)}</p>
                      {o.status === "pending" && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => updateStatus(o.id, "accepted")} disabled={busyId === o.id} className="bg-green-700 hover:bg-green-800 text-white">Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => updateStatus(o.id, "rejected")} disabled={busyId === o.id} className="border-red-200 text-red-700 hover:bg-red-50">Reject</Button>
                        </div>
                      )}
                      {o.status === "accepted" && (
                        <Button size="sm" onClick={() => updateStatus(o.id, "delivered")} disabled={busyId === o.id} className="bg-primary hover:bg-[#8E3225] text-white">Mark Delivered</Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}

