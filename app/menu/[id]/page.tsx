"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Star, ArrowLeft, Minus, Plus, ShoppingCart, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/cart/cart-context";
import { usePurchaseAccess } from "@/lib/use-purchase-access";
import { toast } from "sonner";

export default function MenuItemDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCart();
  const { canPurchase, purchaseBlocked, blockedMessage, isAuthenticated, isPending } = usePurchaseAccess();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch<{ item: MenuItem }>(`/menu/${params.id}`);
        if (!ignore) setItem(data.item);
      } catch (e: unknown) {
        if (!ignore) setError((e instanceof Error ? e.message : "") || "Failed to load item.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    if (params.id) load();
    return () => {
      ignore = true;
    };
  }, [params.id]);

  function handleAdd() {
    if (!item) return;
    if (purchaseBlocked) {
      toast.error(blockedMessage);
      return;
    }
    if (!canPurchase) {
      toast.error("Checking your account permissions. Please try again.");
      return;
    }
    const res = addItem(item, qty);
    if (!res.ok) {
      toast.error(res.message || "Could not add to cart.");
      return;
    }
    toast.success(`${item.name} added to cart.`);
  }

  function handleOrderNow() {
    if (purchaseBlocked) {
      toast.error(blockedMessage);
      return;
    }
    if (!isAuthenticated) {
      router.push(`/login?next=/menu/${params.id}`);
      return;
    }
    handleAdd();
    router.push("/dashboard/customer/cart");
  }

  if (loading) {
    return (
      <div className="container-shell py-16">
        <div className="grid gap-10 lg:grid-cols-2 animate-pulse">
          <div className="aspect-square rounded-3xl bg-[#EFE3DA]" />
          <div className="space-y-4 py-6">
            <div className="h-6 w-28 bg-[#EFE3DA] rounded" />
            <div className="h-12 w-2/3 bg-[#EFE3DA] rounded" />
            <div className="h-24 bg-[#EFE3DA] rounded" />
            <div className="h-12 w-40 bg-[#EFE3DA] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container-shell py-16">
        <div className="max-w-xl mx-auto rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <h1 className="font-display text-3xl font-bold text-[#2A1A17]">Pizza not found</h1>
          <p className="mt-3 text-[#6F5B55]">{error || "This menu item may be unavailable."}</p>
          <Link href="/menu">
            <Button className="mt-6 rounded-full bg-primary hover:bg-[#8E3225]">Back to Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FBF6F1] min-h-screen">
      <div className="container-shell py-10">
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm text-[#6F5B55] hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="grid gap-10 lg:grid-cols-2 items-start">
          <div className="surface rounded-[2rem] overflow-hidden p-3 bg-white">
            <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-[#F3EAE3]">
              <Image src={item.image} alt={item.name} fill className="object-cover" priority sizes="(max-width:1024px) 100vw, 50vw" />
            </div>
          </div>

          <div className="py-2">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-[#F3EAE3] text-[#7E241A] hover:bg-[#F3EAE3]">{item.category}</Badge>
              {item.isFeatured && <Badge className="bg-[#5A1712] text-white hover:bg-[#5A1712]">Featured</Badge>}
            </div>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl font-bold text-[#2A1A17]">{item.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#6F5B55]">
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-[#D9A15B] text-[#D9A15B]" />
                <span className="font-medium text-[#2A1A17]">{item.averageRating?.toFixed(1) || "4.8"}</span> ({item.reviewCount || 0} reviews)
              </span>
              <span className="inline-flex items-center gap-1"><Store className="h-4 w-4" /> {item.vendorName}</span>
            </div>
            <p className="mt-6 text-lg leading-8 text-[#6F5B55]">{item.description}</p>

            <div className="mt-6">
              <h2 className="font-semibold text-[#2A1A17]">Ingredients</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(item.ingredients?.length ? item.ingredients : ["Fresh ingredients"]).map((ing) => (
                  <span key={ing} className="rounded-full bg-white border border-border px-3 py-1.5 text-sm text-[#5A4A45]">
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-white border border-border p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-[#6F5B55]">Price</p>
                  <p className="font-display text-4xl font-bold text-primary">{formatPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#4A3A35]">Quantity</span>
                  <div className="flex items-center rounded-full border border-border bg-[#FBF6F1]">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-10 w-10 flex items-center justify-center text-[#5A1712] hover:bg-[#F3EAE3] rounded-full" aria-label="Decrease quantity">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-medium">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(20, q + 1))} className="h-10 w-10 flex items-center justify-center text-[#5A1712] hover:bg-[#F3EAE3] rounded-full" aria-label="Increase quantity">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              {purchaseBlocked ? (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  {blockedMessage}
                </div>
              ) : (
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Button onClick={handleAdd} size="lg" disabled={isPending} className="rounded-full bg-primary hover:bg-[#8E3225] flex-1">
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </Button>
                  <Button onClick={handleOrderNow} size="lg" variant="outline" disabled={isPending} className="rounded-full border-[#D9C4B8] bg-transparent text-[#5A1712] hover:bg-[#FBF6F1] flex-1">
                    Order Now
                  </Button>
                </div>
              )}
              {!purchaseBlocked && (
                <p className="mt-4 flex items-center gap-2 text-xs text-[#6F5B55]">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Secure ordering and trusted local vendors.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
