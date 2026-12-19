"use client";

import { authClient } from "@/app/lib/auth-client";

export function usePurchaseAccess() {
  const { data: session, isPending } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const purchaseBlocked = role === "vendor" || role === "admin";
  const canPurchase = !isPending && !purchaseBlocked;
  const isAuthenticated = Boolean(session?.user);
  const blockedMessage =
    role === "vendor"
      ? "Vendors cannot purchase pizzas. Use your vendor dashboard to manage your menu and customer orders."
      : role === "admin"
        ? "Admins cannot place customer orders."
        : "";

  return { role, canPurchase, purchaseBlocked, blockedMessage, isAuthenticated, isPending };
}
