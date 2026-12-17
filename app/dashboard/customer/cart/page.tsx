"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/components/cart/cart-context";
import { formatPrice } from "@/lib/format";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { authClient } from "@/app/lib/auth-client";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clear, total } = useCart();
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [addressInput, setAddressInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionUser = session?.user as { address?: string; phone?: string } | undefined;
  const address = addressInput ?? sessionUser?.address ?? "";
  const phone = phoneInput ?? sessionUser?.phone ?? "";
  const setAddress = (v: string) => setAddressInput(v);
  const setPhone = (v: string) => setPhoneInput(v);

  async function placeOrder() {
    if (items.length === 0) return;
    if (!address.trim() || !phone.trim()) { toast.error("Please provide delivery address and phone number."); return; }
    setLoading(true);
    try {
      await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
          deliveryAddress: address,
          phone,
          note,
        }),
      });
      clear();
      toast.success("Order placed successfully!");
      router.push("/dashboard/customer/orders");
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to place order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <RoleGuard allow={["customer"]}>
      <DashboardShell role="customer" title="My Cart" description="Review your items and place your order.">
        {items.length === 0 ? (
          <div className="surface rounded-2xl p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EAE3] text-primary"><ShoppingBag className="h-6 w-6" /></div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#2A1A17]">Your cart is empty</h2>
            <p className="mt-2 text-[#6F5B55]">Add some delicious pizzas from our menu.</p>
            <Link href="/menu"><Button className="mt-6 rounded-full bg-primary hover:bg-[#8E3225]">Browse Menu <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="surface rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Cart Items</h2>
                <Button variant="ghost" onClick={clear} className="text-red-700 hover:text-red-800 hover:bg-red-50">Clear cart</Button>
              </div>
              <div className="mt-6 divide-y divide-border">
                {items.map((item) => (
                  <div key={item.menuItemId} className="py-4 flex gap-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F3EAE3]">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#2A1A17]">{item.name}</p>
                          <p className="text-sm text-[#6F5B55]">{item.vendorName}</p>
                        </div>
                        <button onClick={() => removeItem(item.menuItemId)} className="text-[#8A7A74] hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center rounded-full border border-border bg-[#FBF6F1]">
                          <button onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} className="h-8 w-8 flex items-center justify-center text-[#5A1712]"><Minus className="h-3 w-3" /></button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} className="h-8 w-8 flex items-center justify-center text-[#5A1712]"><Plus className="h-3 w-3" /></button>
                        </div>
                        <p className="font-semibold text-primary">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="surface rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold text-[#2A1A17]">Delivery Details</h2>
                <div className="mt-4 space-y-4">
                  <div className="space-y-2"><Label htmlFor="address">Delivery address *</Label><Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your full delivery address" className="bg-white" /></div>
                  <div className="space-y-2"><Label htmlFor="phone">Phone number *</Label><Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your phone number" className="bg-white" /></div>
                  <div className="space-y-2"><Label htmlFor="note">Note (optional)</Label><Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any delivery instructions..." className="bg-white" /></div>
                </div>
              </div>
              <div className="surface rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold text-[#2A1A17]">Order Summary</h2>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-[#6F5B55]"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
                  <div className="flex justify-between text-[#6F5B55]"><span>Delivery</span><span className="text-green-700">Free</span></div>
                  <div className="border-t border-border pt-2 flex justify-between font-semibold text-[#2A1A17] text-base"><span>Total</span><span className="text-primary">{formatPrice(total)}</span></div>
                </div>
                <Button onClick={placeOrder} disabled={loading} className="mt-5 w-full rounded-full bg-primary hover:bg-[#8E3225] h-11">
                  {loading ? "Placing order..." : "Place Order"}
                </Button>
                <p className="mt-3 text-xs text-[#8A7A74] text-center">Cash on delivery. Payment at your door.</p>
              </div>
            </div>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}



