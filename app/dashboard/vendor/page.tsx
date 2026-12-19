"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pizza, ShoppingBag, Clock, DollarSign, PlusSquare, Crown } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

type Stats = {
  totalItems: number;
  activeItems: number;
  pendingItems: number;
  totalOrders: number;
  pendingOrders: number;
  revenue: number;
  vendorStatus: "free" | "premium";
};

export default function VendorOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const d = await apiFetch<{ stats: Stats }>("/vendor/stats");
      setStats(d.stats);
    } catch (e: unknown) {
      setError((e instanceof Error ? e.message : "") || "Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ stats: Stats }>("/vendor/stats")
      .then((d) => { if (active) setStats(d.stats); })
      .catch((e: unknown) => {
        if (active) setError((e instanceof Error ? e.message : "") || "Failed to load dashboard statistics.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cards = [
    { label: "Total Menu Items", value: stats?.totalItems ?? 0, icon: Pizza, color: "bg-[#F8EAE5] text-primary" },
    { label: "Pending Orders", value: stats?.pendingOrders ?? 0, icon: Clock, color: "bg-amber-50 text-amber-700" },
    { label: "Total Orders", value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: "bg-blue-50 text-blue-700" },
    { label: "Revenue", value: formatPrice(stats?.revenue ?? 0), icon: DollarSign, color: "bg-green-50 text-green-700" },
  ];

  return (
    <RoleGuard allow={["vendor"]}>
      <DashboardShell role="vendor" title="Overview" description="Manage your menu, orders, and subscription.">
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <Button variant="outline" onClick={load} className="mt-3 border-red-200 text-red-700 hover:bg-red-50">Try Again</Button>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="surface rounded-2xl p-5">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}><c.icon className="h-5 w-5" /></div>
              <p className="mt-4 text-2xl font-bold text-[#2A1A17]">{loading || error ? "—" : c.value}</p>
              <p className="text-sm text-[#6F5B55]">{c.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="surface rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Quick Actions</h2>
            <p className="mt-1 text-sm text-[#6F5B55]">Common tasks for your vendor account.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/dashboard/vendor/menu"><Button className="rounded-full bg-primary hover:bg-[#8E3225]"><PlusSquare className="h-4 w-4" /> Manage Menu</Button></Link>
              <Link href="/dashboard/vendor/orders"><Button variant="outline" className="rounded-full">View Orders</Button></Link>
              <Link href="/dashboard/vendor/subscription"><Button variant="outline" className="rounded-full"><Crown className="h-4 w-4" /> Subscription</Button></Link>
            </div>
          </div>

          <div className="surface rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Account Status</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-[#FBF6F1] px-4 py-3">
                <span className="text-[#6F5B55]">Vendor plan</span>
                <span className={`font-semibold capitalize ${stats?.vendorStatus === "premium" ? "text-primary" : "text-[#2A1A17]"}`}>{loading ? "—" : stats?.vendorStatus}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#FBF6F1] px-4 py-3">
                <span className="text-[#6F5B55]">Active items</span>
                <span className="font-semibold text-[#2A1A17]">{loading ? "—" : stats?.activeItems}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#FBF6F1] px-4 py-3">
                <span className="text-[#6F5B55]">Pending approval</span>
                <span className="font-semibold text-[#2A1A17]">{loading ? "—" : stats?.pendingItems}</span>
              </div>
              {stats?.vendorStatus !== "premium" && (
                <p className="text-xs text-[#6F5B55] pt-2">Free vendors can have up to 3 active menu items. Upgrade to Premium for unlimited items.</p>
              )}
            </div>
          </div>
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}
