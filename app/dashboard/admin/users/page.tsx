"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import Image from "next/image";
import { formatDate } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type UserRow = { id: string; name: string; email: string; image?: string | null; role: "customer"|"vendor"|"admin"; vendorStatus: string; subscriptionStatus: string; createdAt?: string };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try { const d = await apiFetch<{ users: UserRow[] }>("/admin/users"); setUsers(d.users || []); }
    catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Failed to load users."); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    apiFetch<{ users: UserRow[] }>("/admin/users")
      .then((d) => { if (active) setUsers(d.users || []); })
      .catch((e: unknown) => { if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load users."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function changeRole(id: string, role: string) {
    setBusyId(id);
    try {
      await apiFetch(`/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      toast.success("User role updated.");
      await load();
    } catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Failed to update role."); }
    finally { setBusyId(null); }
  }

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin" title="Users" description="Manage user roles and view account status.">
        <div className="surface rounded-2xl p-6">
          {loading ? <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          : users.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No users found.</div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">User</th><th className="py-3 pr-4 font-medium">Email</th><th className="py-3 pr-4 font-medium">Role</th><th className="py-3 pr-4 font-medium">Vendor Plan</th><th className="py-3 pr-4 font-medium">Joined</th><th className="py-3 font-medium">Action</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border/60 last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-[#F3EAE3] overflow-hidden flex items-center justify-center text-primary font-semibold shrink-0 relative">
                            {u.image ? <Image src={u.image} alt={u.name} fill className="object-cover" sizes="36px" /> : (u.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-[#2A1A17]">{u.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[#5A4A45]">{u.email}</td>
                      <td className="py-3 pr-4 capitalize text-[#2A1A17]">{u.role}</td>
                      <td className="py-3 pr-4 capitalize text-[#5A4A45]">{u.role === "vendor" ? u.vendorStatus : "—"}</td>
                      <td className="py-3 pr-4 text-[#6F5B55]">{formatDate(u.createdAt)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Select value={u.role} onValueChange={(v) => { if (v) changeRole(u.id, v); }} disabled={busyId===u.id}>
                            <SelectTrigger className="w-[140px] bg-white h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="customer">Customer</SelectItem>
                              <SelectItem value="vendor">Vendor</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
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





