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

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    try {
      const d = await apiFetch<{ orders: Order[] }>("/orders/my");
      setOrders(d.orders || []);
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ orders: Order[] }>("/orders/my")
      .then((d) => { if (active) setOrders(d.orders || []); })
      .catch((e: unknown) => { if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load orders."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function cancelOrder(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      await load();
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Could not cancel order.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <RoleGuard allow={["customer"]}>
      <DashboardShell role="customer" title="My Orders" description="Track and manage your pizza orders.">
        <div className="surface rounded-2xl p-6">
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">You have not placed any orders yet.</div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border border-border bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="font-semibold text-[#2A1A17]">Order #{o.id.slice(-6).toUpperCase()}</p>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="mt-1 text-sm text-[#6F5B55]">{formatDate(o.createdAt)} • {o.vendorName}</p>
                      <p className="mt-2 text-sm text-[#5A4A45]">{o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}</p>
                      <p className="mt-2 text-sm text-[#6F5B55]">Delivery to: {o.deliveryAddress}</p>
                    </div>
                    <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                      <p className="font-display text-xl font-bold text-primary">{formatPrice(o.totalAmount)}</p>
                      {o.status === "pending" && (
                        <Button variant="outline" onClick={() => cancelOrder(o.id)} disabled={busyId === o.id} className="border-red-200 text-red-700 hover:bg-red-50">
                          {busyId === o.id ? "Cancelling..." : "Cancel Order"}
                        </Button>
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

