"use client";
import { useCart } from "@/components/cart/cart-context";
import { MenuCard } from "@/components/menu/menu-card";
import type { MenuItem } from "@/lib/types";
import { toast } from "sonner";

export function FeaturedClient({ items }: { items: MenuItem[] }) {
  const { addItem } = useCart();
  function onAdd(item: MenuItem) {
    const res = addItem(item, 1);
    if (!res.ok) { toast.error(res.message || "Could not add to cart."); return; }
    toast.success(`${item.name} added to cart.`);
  }
  return <>{items.map((item) => <MenuCard key={item.id} item={item} onAdd={onAdd} />)}</>;
}


