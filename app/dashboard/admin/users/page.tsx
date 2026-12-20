"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import Image from "next/image";
import { formatDate } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type UserRow = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "customer" | "vendor" | "admin";
  vendorStatus: string;
  subscriptionStatus: string;
  accountStatus: "active" | "disabled";
  createdAt?: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<"all" | "customer" | "vendor" | "admin">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "disabled">("all");

  async function load() {
    setLoading(true);
    try {
      const d = await apiFetch<{ users: UserRow[] }>("/admin/users");
      setUsers(d.users || []);
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const d = await apiFetch<{ users: UserRow[] }>("/admin/users");
        if (active) setUsers(d.users || []);
      } catch (e: unknown) {
        if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load users.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  async function changeRole(id: string, role: string) {
    setBusyId(id);
    try {
      const res = await apiFetch<{ user?: UserRow; message?: string }>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(res.message || "User role updated.");
      await load();
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update role.");
    } finally {
      setBusyId(null);
    }
  }

  async function changeStatus(id: string, accountStatus: "active" | "disabled") {
    setBusyId(id);
    try {
      await apiFetch(`/admin/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ accountStatus }),
      });
      toast.success(accountStatus === "active" ? "User account activated." : "User account disabled.");
      await load();
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update account status.");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = useMemo(() => users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (statusFilter !== "all" && u.accountStatus !== statusFilter) return false;
    return true;
  }), [users, roleFilter, statusFilter]);

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Users" description="Manage user roles and account status. Admin roles are protected and cannot be assigned from the dashboard.">
        <div className="surface rounded-2xl p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#6F5B55]">Filter by role</p>
                <Select value={roleFilter} onValueChange={(v) => v && setRoleFilter(v as typeof roleFilter)}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-white h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All roles</SelectItem>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#6F5B55]">Filter by status</p>
                <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v as typeof statusFilter)}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-white h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-sm text-[#6F5B55]">{filtered.length} user{filtered.length === 1 ? "" : "s"}</p>
          </div>

          {loading ? <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No users found for the selected filters.</div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">User</th><th className="py-3 pr-4 font-medium">Email</th><th className="py-3 pr-4 font-medium">Role</th><th className="py-3 pr-4 font-medium">Status</th><th className="py-3 pr-4 font-medium">Vendor Plan</th><th className="py-3 pr-4 font-medium">Joined</th><th className="py-3 font-medium">Actions</th></tr></thead>
                <tbody>
                  {filtered.map((u) => {
                    const isAdmin = u.role === "admin";
                    return (
                      <tr key={u.id} className="border-b border-border/60 last:border-0">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-9 w-9 rounded-full bg-[#F3EAE3] overflow-hidden flex items-center justify-center text-primary font-semibold shrink-0">
                              {u.image ? <Image src={u.image} alt={u.name} fill className="object-cover" sizes="36px" /> : (u.name || "U").charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-[#2A1A17]">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-[#5A4A45]">{u.email}</td>
                        <td className="py-3 pr-4 capitalize text-[#2A1A17]">{u.role}</td>
                        <td className="py-3 pr-4">
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${u.accountStatus === "active" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="py-3 pr-4 capitalize text-[#5A4A45]">{u.role === "vendor" ? u.vendorStatus : "—"}</td>
                        <td className="py-3 pr-4 text-[#6F5B55]">{formatDate(u.createdAt)}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Select value={u.role} onValueChange={(v) => { if (v && v !== u.role) changeRole(u.id, v); }} disabled={busyId===u.id || isAdmin}>
                              <SelectTrigger className="w-[130px] bg-white h-9"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="customer">Customer</SelectItem>
                                <SelectItem value="vendor">Vendor</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busyId===u.id || isAdmin}
                              onClick={() => changeStatus(u.id, u.accountStatus === "active" ? "disabled" : "active")}
                              className={u.accountStatus === "active" ? "border-red-200 text-red-700 hover:bg-red-50" : "border-green-200 text-green-700 hover:bg-green-50"}
                            >
                              {u.accountStatus === "active" ? "Disable" : "Activate"}
                            </Button>
                          </div>
                          {isAdmin && <p className="mt-1 text-xs text-[#8A7A74]">Protected admin account</p>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}
