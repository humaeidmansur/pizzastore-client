"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MenuCard } from "@/components/menu/menu-card";
import { apiFetch } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { useCart } from "@/components/cart/cart-context";
import { usePurchaseAccess } from "@/lib/use-purchase-access";
import { toast } from "sonner";

export default function MenuPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { addItem } = useCart();
  const { canPurchase, purchaseBlocked, blockedMessage } = usePurchaseAccess();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const queryString = useMemoString(search, category, sort);

  useEffect(() => {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (category !== "all") p.set("category", category);
    if (sort !== "newest") p.set("sort", sort);
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [search, category, sort, pathname, router]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch<{ items: MenuItem[] }>(`/menu${queryString ? `?${queryString}` : ""}`);
        if (!ignore) setItems(data.items || []);
      } catch (e: unknown) {
        if (!ignore) setError(e instanceof Error ? e.message : "Failed to load menu.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, [queryString]);

  function handleAdd(item: MenuItem) {
    if (!canPurchase) {
      toast.error(blockedMessage || "You cannot add items to the cart.");
      return;
    }
    const res = addItem(item, 1);
    if (!res.ok) { toast.error(res.message || "Could not add item to cart."); return; }
    toast.success(`${item.name} added to cart.`);
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setSort("newest");
  }

  const hasFilters = !!search || category !== "all" || sort !== "newest";

  return (
    <div className="bg-[#FBF6F1] min-h-screen">
      <section className="bg-[#5A1712] text-white py-14">
        <div className="container-shell">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#F2C9A0]">PizzaHub Menu</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Find Your Perfect Pizza</h1>
          <p className="mt-3 text-[#F0D9D2] max-w-2xl">Browse handcrafted pizzas from our trusted vendors. Search, filter, and order in minutes.</p>
        </div>
      </section>

      <div className="container-shell py-10">
        {purchaseBlocked && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {blockedMessage}
          </div>
        )}
        <div className="surface rounded-2xl p-4 md:p-5 mb-8">
          <div className="grid gap-4 md:grid-cols-[1fr_220px_220px_auto] md:items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#4A3A35]">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7A74]" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pizzas..." className="pl-10 bg-white" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#4A3A35]">Category</label>
              <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
                <SelectTrigger className="bg-white w-full"><SelectValue placeholder="All categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#4A3A35]">Sort by</label>
              <Select value={sort} onValueChange={(v) => setSort(v ?? "newest")}>
                <SelectTrigger className="bg-white w-full"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Top Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              {hasFilters && (
                <Button variant="outline" onClick={clearFilters} className="bg-white">
                  <X className="h-4 w-4" /> Clear
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mb-6">
          <p className="text-sm text-[#6F5B55]">{loading ? "Loading menu..." : `${items.length} item${items.length === 1 ? "" : "s"} found`}</p>
          <div className="hidden sm:flex items-center gap-2 text-sm text-[#6F5B55]"><SlidersHorizontal className="h-4 w-4" /> Live filters</div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-red-700 font-medium">Could not load the menu.</p>
            <p className="mt-1 text-sm text-red-600">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-4 rounded-full bg-primary hover:bg-[#8E3225]">Try Again</Button>
          </div>
        )}

        {!error && loading && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="surface rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#EFE3DA]" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-[#EFE3DA] rounded w-2/3" />
                  <div className="h-4 bg-[#EFE3DA] rounded w-full" />
                  <div className="h-4 bg-[#EFE3DA] rounded w-1/2" />
                  <div className="h-10 bg-[#EFE3DA] rounded-full w-28 ml-auto" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-white/60 p-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EAE3] text-primary"><Search className="h-6 w-6" /></div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#2A1A17]">No pizzas found</h2>
            <p className="mt-2 text-[#6F5B55]">Try a different search, category, or sort option.</p>
            {hasFilters && <Button onClick={clearFilters} className="mt-5 rounded-full bg-primary hover:bg-[#8E3225]">Clear Filters</Button>}
          </div>
        )}

        {!error && !loading && items.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onAdd={handleAdd}
                canPurchase={canPurchase}
                purchaseBlocked={purchaseBlocked}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function useMemoString(search: string, category: string, sort: string) {
  const p = new URLSearchParams();
  if (search) p.set("search", search);
  if (category && category !== "all") p.set("category", category);
  if (sort && sort !== "newest") p.set("sort", sort);
  return p.toString();
}
