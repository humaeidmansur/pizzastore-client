"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import Image from "next/image";
import { apiFetch } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function Badge({ status }: { status: string }) {
  const styles: Record<string, string> = { pending: "bg-amber-50 text-amber-700 border-amber-200", approved: "bg-green-50 text-green-700 border-green-200", rejected: "bg-red-50 text-red-700 border-red-200" };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || ""}`}>{status}</span>;
}

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (selected: "all" | "pending" | "approved" | "rejected") => {
    setLoading(true);
    try {
      const q = selected === "all" ? "" : `?status=${selected}`;
      const d = await apiFetch<{ items: MenuItem[] }>(`/admin/menu${q}`);
      setItems(d.items || []);
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const q = filter === "all" ? "" : `?status=${filter}`;
        const d = await apiFetch<{ items: MenuItem[] }>(`/admin/menu${q}`);
        if (active) setItems(d.items || []);
      } catch (e: unknown) {
        if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load menu items.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [filter]);

  async function setStatus(id: string, status: "approved" | "rejected") {
    setBusyId(id);
    try {
      await apiFetch(`/admin/menu/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(`Item ${status}.`);
      await load(filter);
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update item.");
    } finally {
      setBusyId(null);
    }
  }

  async function setActive(id: string, isActive: boolean) {
    setBusyId(id);
    try {
      await apiFetch(`/admin/menu/${id}/active`, { method: "PATCH", body: JSON.stringify({ isActive }) });
      toast.success(isActive ? "Item activated." : "Item deactivated.");
      await load(filter);
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update item visibility.");
    } finally {
      setBusyId(null);
    }
  }

  function onFilterChange(next: "all" | "pending" | "approved" | "rejected") {
    setFilter(next);
    setLoading(true);
  }

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Menu Approvals" description="Review, approve, reject, activate, or deactivate vendor menu submissions.">
        <div className="surface rounded-2xl p-6">
          <div className="flex flex-wrap gap-2 mb-6">
            {(["pending","approved","rejected","all"] as const).map((f) => (
              <Button key={f} variant={filter===f?"default":"outline"} onClick={()=>onFilterChange(f)} className={filter===f?"bg-primary hover:bg-[#8E3225] rounded-full":"rounded-full"}>
                {f[0].toUpperCase()+f.slice(1)}
              </Button>
            ))}
          </div>
          {loading ? <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          : items.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No menu items found for this filter.</div>
          : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-border bg-white p-4 flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="h-20 w-20 rounded-xl overflow-hidden bg-[#F3EAE3] shrink-0 relative"><Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#2A1A17]">{item.name}</p>
                      <Badge status={item.status} />
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${item.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-100 text-gray-700 border-gray-200"}`}>
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-sm text-[#6F5B55] mt-1">{item.category} • {formatPrice(item.price)} • by {item.vendorName}</p>
                    <p className="text-sm text-[#6F5B55] mt-1 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {item.status !== "approved" && <Button size="sm" onClick={()=>setStatus(item.id,"approved")} disabled={busyId===item.id} className="bg-green-700 hover:bg-green-800 text-white">Approve</Button>}
                    {item.status !== "rejected" && <Button size="sm" variant="outline" onClick={()=>setStatus(item.id,"rejected")} disabled={busyId===item.id} className="border-red-200 text-red-700 hover:bg-red-50">Reject</Button>}
                    <Button size="sm" variant="outline" onClick={()=>setActive(item.id, !item.isActive)} disabled={busyId===item.id} className="bg-white">
                      {item.isActive ? "Deactivate" : "Activate"}
                    </Button>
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
