"use client";
import { useCart } from "@/components/cart/cart-context";
import { MenuCard } from "@/components/menu/menu-card";
import { usePurchaseAccess } from "@/lib/use-purchase-access";
import type { MenuItem } from "@/lib/types";
import { toast } from "sonner";

export function FeaturedClient({ items }: { items: MenuItem[] }) {
  const { addItem } = useCart();
  const { canPurchase, purchaseBlocked, blockedMessage } = usePurchaseAccess();

  function onAdd(item: MenuItem) {
    if (!canPurchase) {
      toast.error(blockedMessage || "You cannot add items to the cart.");
      return;
    }
    const res = addItem(item, 1);
    if (!res.ok) { toast.error(res.message || "Could not add item to cart."); return; }
    toast.success(`${item.name} added to cart.`);
  }

  return (
    <>
      {items.map((item) => (
        <MenuCard
          key={item.id}
          item={item}
          onAdd={onAdd}
          canPurchase={canPurchase}
          purchaseBlocked={purchaseBlocked}
        />
      ))}
    </>
  );
}
