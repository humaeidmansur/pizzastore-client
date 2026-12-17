"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { MenuItem } from "@/lib/types";

export type CartItem = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  vendorId: string;
  vendorName: string;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: MenuItem, quantity?: number) => { ok: boolean; message?: string };
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "pizzahub_cart";

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const addItem: CartContextValue["addItem"] = (item, quantity = 1) => {
    if (items.length > 0 && items[0].vendorId !== item.vendorId) {
      return { ok: false, message: "You can only order from one vendor at a time. Please clear your cart first." };
    }
    setItems((prev) => {
      const existing = prev.find((p) => p.menuItemId === item.id);
      if (existing) {
        return prev.map((p) => (p.menuItemId === item.id ? { ...p, quantity: Math.min(20, p.quantity + quantity) } : p));
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity, image: item.image, vendorId: item.vendorId, vendorName: item.vendorName }];
    });
    return { ok: true };
  };

  const removeItem = (menuItemId: string) => setItems((prev) => prev.filter((p) => p.menuItemId !== menuItemId));
  const updateQuantity = (menuItemId: string, quantity: number) =>
    setItems((prev) => prev.map((p) => (p.menuItemId === menuItemId ? { ...p, quantity: Math.max(1, Math.min(20, quantity)) } : p)));
  const clear = () => setItems([]);
  const total = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);

  return <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clear, total, count }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
