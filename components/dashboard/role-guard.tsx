"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export function RoleGuard({ allow, children }: { allow: Array<"customer" | "vendor" | "admin">; children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = (session?.user as { role?: "customer" | "vendor" | "admin" } | undefined)?.role;

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (!role || !allow.includes(role)) {
      const dest = role === "admin" ? "/dashboard/admin" : role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer";
      router.replace(dest);
    }
  }, [session, isPending, allow, router, role]);

  if (isPending) {
    return <div className="surface rounded-2xl p-10 text-center text-[#6F5B55]">Loading your dashboard...</div>;
  }
  if (!session?.user || !role || !allow.includes(role)) {
    return <div className="surface rounded-2xl p-10 text-center text-[#6F5B55]">Checking access...</div>;
  }
  return <>{children}</>;
}
