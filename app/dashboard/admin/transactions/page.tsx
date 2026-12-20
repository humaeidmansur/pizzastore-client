"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Tx = {
  id: string;
  userId: string | null;
  userName: string;
  userEmail: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string | null;
  stripeSubscriptionId: string | null;
  createdAt?: string | null;
};

function Status({ status }: { status: string }) {
  const styles: Record<string, string> = {
    paid: "bg-green-50 text-green-700 border-green-200",
    active: "bg-green-50 text-green-700 border-green-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    cancel_at_period_end: "bg-blue-50 text-blue-700 border-blue-200",
    canceled: "bg-gray-100 text-gray-700 border-gray-200",
    incomplete: "bg-red-50 text-red-700 border-red-200",
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || "bg-gray-100 text-gray-700 border-gray-200"}`}>{status.replaceAll("_", " ")}</span>;
}

function money(amount: number, currency: string) {
  const value = (amount || 0) / 100;
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency: (currency || "usd").toUpperCase() }).format(value); }
  catch { return `$${value.toFixed(2)}`; }
}

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let active = true;
    apiFetch<{ transactions: Tx[] }>("/admin/transactions")
      .then((d) => { if (active) setItems(d.transactions || []); })
      .catch((e: unknown) => { if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load transactions."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => items.filter((t) => {
    if (status !== "all" && t.status !== status) return false;
    const hay = `${t.userName} ${t.userEmail} ${t.type} ${t.status} ${t.stripeSessionId || ""} ${t.stripeSubscriptionId || ""}`.toLowerCase();
    return hay.includes(q.toLowerCase().trim());
  }), [items, status, q]);

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Transactions" description="Review Stripe subscription transactions and payment records.">
        <div className="surface rounded-2xl p-6">
          <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by user, email, type, or Stripe ID" className="bg-white" />
            <Select value={status} onValueChange={(v) => v && setStatus(v)}>
              <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="cancel_at_period_end">Cancel at period end</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No transactions found.</div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">User</th><th className="py-3 pr-4 font-medium">Type</th><th className="py-3 pr-4 font-medium">Amount</th><th className="py-3 pr-4 font-medium">Status</th><th className="py-3 pr-4 font-medium">Stripe Ref</th><th className="py-3 font-medium">Date</th></tr></thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr key={t.id} className="border-b border-border/60 last:border-0 align-top">
                      <td className="py-3 pr-4 text-[#5A4A45]"><div className="font-medium text-[#2A1A17]">{t.userName}</div><div className="text-xs text-[#8A7A74]">{t.userEmail || "—"}</div></td>
                      <td className="py-3 pr-4 capitalize text-[#5A4A45]">{t.type.replaceAll("_", " ")}</td>
                      <td className="py-3 pr-4 text-[#2A1A17]">{money(t.amount, t.currency)}</td>
                      <td className="py-3 pr-4"><Status status={t.status} /></td>
                      <td className="py-3 pr-4 text-xs text-[#6F5B55] max-w-[260px]"><div className="truncate">{t.stripeSubscriptionId || t.stripeSessionId || "—"}</div></td>
                      <td className="py-3 text-[#6F5B55] whitespace-nowrap">{formatDate(t.createdAt || undefined)}</td>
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
