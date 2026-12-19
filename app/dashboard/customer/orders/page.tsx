"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/types";
import { formatPrice, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_FILTERS: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const HIDABLE_STATUSES = new Set<OrderStatus>(["cancelled", "delivered"]);

function orderNumber(order: Order) {
  return `#${order.id.slice(-6).toUpperCase()}`;
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    accepted: "bg-blue-50 text-blue-700 border-blue-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-gray-100 text-gray-700 border-gray-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
      {status}
    </span>
  );
}

function errorMessage(e: unknown, fallback: string) {
  return (e instanceof Error ? e.message : "") || fallback;
}

export default function CustomerOrdersPage() {
  return (
    <RoleGuard allow={["customer"]}>
      <CustomerOrdersInner />
    </RoleGuard>
  );
}

function CustomerOrdersInner() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");
  const [includeHidden, setIncludeHidden] = useState(false);
  const [detail, setDetail] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [hideTarget, setHideTarget] = useState<Order | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const load = useCallback(async (showHidden: boolean) => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ orders: Order[] }>(`/orders/my${showHidden ? "?includeHidden=1" : ""}`);
      setOrders(data.orders || []);
    } catch (e: unknown) {
      const message = errorMessage(e, "Failed to load order history.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<{ orders: Order[] }>(`/orders/my${includeHidden ? "?includeHidden=1" : ""}`)
      .then((data) => {
        if (!active) return;
        setOrders(data.orders || []);
        setError("");
      })
      .catch((e: unknown) => {
        if (!active) return;
        const message = errorMessage(e, "Failed to load order history.");
        setError(message);
        toast.error(message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [includeHidden]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!query) return true;
      const searchable = [
        orderNumber(order),
        order.id,
        order.vendorName,
        order.status,
        order.deliveryAddress,
        order.note || "",
        ...order.items.map((item) => item.name),
      ].join(" ").toLowerCase();
      return searchable.includes(query);
    });
  }, [orders, search, statusFilter]);

  async function openDetails(order: Order) {
    setDetail(order);
    setDetailLoading(true);
    setDetailError("");
    try {
      const data = await apiFetch<{ order: Order }>(`/orders/${order.id}`);
      setDetail(data.order);
    } catch (e: unknown) {
      setDetailError(errorMessage(e, "Failed to load order details."));
    } finally {
      setDetailLoading(false);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    setActionBusy(true);
    try {
      await apiFetch(`/orders/${cancelTarget.id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      setCancelTarget(null);
      await load(includeHidden);
    } catch (e: unknown) {
      toast.error(errorMessage(e, "Failed to cancel order."));
    } finally {
      setActionBusy(false);
    }
  }

  async function confirmHide() {
    if (!hideTarget) return;
    setActionBusy(true);
    try {
      await apiFetch(`/orders/${hideTarget.id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ hidden: true }),
      });
      toast.success("Order removed from your history. The original record is retained.");
      setHideTarget(null);
      await load(includeHidden);
    } catch (e: unknown) {
      toast.error(errorMessage(e, "Failed to hide order."));
    } finally {
      setActionBusy(false);
    }
  }

  async function restoreOrder(order: Order) {
    setActionBusy(true);
    try {
      await apiFetch(`/orders/${order.id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ hidden: false }),
      });
      toast.success("Order restored to your history.");
      await load(includeHidden);
    } catch (e: unknown) {
      toast.error(errorMessage(e, "Failed to restore order."));
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <DashboardShell
      role="customer"
      title="Order History"
      description="Review, search, and manage all of your PizzaHub orders."
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#6F5B55]">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
            {includeHidden ? " including hidden" : " in your history"}
          </p>
        </div>
        <Button variant="outline" onClick={() => void load(includeHidden)} disabled={loading} className="rounded-full self-start">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <Button variant="outline" onClick={() => void load(includeHidden)} className="mt-3 border-red-200 text-red-700 hover:bg-red-50">
            Try Again
          </Button>
        </div>
      )}

      <div className="surface rounded-2xl p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8881]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number, vendor, item, or address"
              className="bg-white pl-9"
              aria-label="Search orders"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#6F5B55]">
            <input
              type="checkbox"
              checked={includeHidden}
              onChange={(e) => { setLoading(true); setIncludeHidden(e.target.checked); }}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            Show hidden orders
          </label>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === filter.value
                  ? "border-primary bg-primary text-white"
                  : "border-[#EADFD8] bg-white text-[#6F5B55] hover:bg-[#FBF6F1]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[0, 1, 2].map((item) => (
            <div key={item} className="surface h-44 animate-pulse rounded-2xl p-6">
              <div className="h-4 w-32 rounded bg-[#F3EAE3]" />
              <div className="mt-4 h-6 w-48 rounded bg-[#F3EAE3]" />
              <div className="mt-6 h-3 w-full rounded bg-[#F3EAE3]" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="surface mt-6 rounded-2xl p-10 text-center">
          <Search className="mx-auto h-8 w-8 text-[#B9A79F]" />
          <h2 className="mt-4 font-display text-xl font-semibold text-[#2A1A17]">No orders found</h2>
          <p className="mt-2 text-sm text-[#6F5B55]">
            {orders.length ? "Try a different status filter or search term." : "Your orders will appear here after you place one."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((order) => (
            <article key={order.id} className="surface rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Order {orderNumber(order)}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#2A1A17]">{order.vendorName}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8A7A74]">
                    <CalendarDays className="h-3.5 w-3.5" /> {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={order.status} />
                  {order.customerHiddenAt && (
                    <span className="inline-flex rounded-full border border-[#EADFD8] bg-[#FBF6F1] px-2.5 py-1 text-xs text-[#6F5B55]">
                      Hidden from history
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Items</p>
                  <ul className="mt-2 space-y-1 text-sm text-[#4F3D38]">
                    {order.items.map((item, index) => (
                      <li key={`${item.menuItemId}-${index}`}>
                        {item.quantity} × {item.name} — {formatPrice(item.price * item.quantity)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2 text-sm text-[#4F3D38]">
                  <p><span className="text-[#8A7A74]">Deliver to:</span> {order.deliveryAddress}</p>
                  <p><span className="text-[#8A7A74]">Total:</span> <span className="font-semibold text-[#2A1A17]">{formatPrice(order.totalAmount)}</span></p>
                  {order.status === "cancelled" && <p className="text-xs text-[#8A7A74]">Cancellation recorded for this order.</p>}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#F1E8E2] pt-4">
                <Button variant="outline" className="rounded-full" onClick={() => void openDetails(order)}>
                  <Eye className="h-4 w-4" /> View Details
                </Button>
                {order.status === "pending" && (
                  <Button variant="destructive" className="rounded-full" onClick={() => setCancelTarget(order)}>
                    Cancel Order
                  </Button>
                )}
                {HIDABLE_STATUSES.has(order.status) && !order.customerHiddenAt && (
                  <Button variant="ghost" className="rounded-full" onClick={() => setHideTarget(order)}>
                    <EyeOff className="h-4 w-4" /> Remove from History
                  </Button>
                )}
                {order.customerHiddenAt && (
                  <Button variant="ghost" className="rounded-full" disabled={actionBusy} onClick={() => void restoreOrder(order)}>
                    <RotateCcw className="h-4 w-4" /> Restore
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={detail !== null} onOpenChange={(open) => { if (!open) { setDetail(null); setDetailError(""); } }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{detail ? `Order ${orderNumber(detail)}` : "Order details"}</DialogTitle>
            <DialogDescription>Full details for this order and its current status.</DialogDescription>
          </DialogHeader>
          {detailLoading ? (
            <p className="py-6 text-center text-sm text-[#6F5B55]">Loading order details...</p>
          ) : detailError ? (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{detailError}</p>
          ) : detail ? (
            <div className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#FBF6F1] p-3">
                  <p className="text-xs text-[#8A7A74]">Status</p>
                  <div className="mt-2"><StatusBadge status={detail.status} /></div>
                  {detail.status === "cancelled" && <p className="mt-2 text-xs text-[#8A7A74]">Cancelled by customer.</p>}
                  {detail.status === "delivered" && <p className="mt-2 text-xs text-[#8A7A74]">Completed and delivered.</p>}
                </div>
                <div className="rounded-xl bg-[#FBF6F1] p-3">
                  <p className="text-xs text-[#8A7A74]">Placed on</p>
                  <p className="mt-2 font-medium text-[#2A1A17]">{formatDate(detail.createdAt)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Vendor</p>
                <p className="mt-1 font-medium text-[#2A1A17]">{detail.vendorName}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Items</p>
                <div className="mt-2 divide-y divide-[#F1E8E2] rounded-xl border border-[#F1E8E2]">
                  {detail.items.map((item, index) => (
                    <div key={`${item.menuItemId}-${index}`} className="flex items-center justify-between gap-3 p-3">
                      <span>{item.quantity} × {item.name}</span>
                      <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Delivery address</p>
                  <p className="mt-1">{detail.deliveryAddress}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Phone</p>
                  <p className="mt-1">{detail.phone}</p>
                </div>
              </div>
              {detail.note && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9A8881]">Note</p>
                  <p className="mt-1">{detail.note}</p>
                </div>
              )}
              <div className="flex items-center justify-between rounded-xl bg-[#F8EAE5] p-3">
                <span className="font-medium">Total</span>
                <span className="text-lg font-bold text-primary">{formatPrice(detail.totalAmount)}</span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={cancelTarget !== null} onOpenChange={(open) => { if (!open) setCancelTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this order?</DialogTitle>
            <DialogDescription>
              Order {cancelTarget ? orderNumber(cancelTarget) : ""} will be marked as cancelled. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)} disabled={actionBusy}>Keep Order</Button>
            <Button variant="destructive" onClick={() => void confirmCancel()} disabled={actionBusy}>
              {actionBusy ? "Cancelling..." : "Yes, Cancel Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={hideTarget !== null} onOpenChange={(open) => { if (!open) setHideTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove from history?</DialogTitle>
            <DialogDescription>
              This hides the order only from your customer view. The original order remains available to vendors and admins for auditing.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHideTarget(null)} disabled={actionBusy}>Keep Visible</Button>
            <Button variant="destructive" onClick={() => void confirmHide()} disabled={actionBusy}>
              <Trash2 className="h-4 w-4" /> {actionBusy ? "Removing..." : "Remove from History"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
