"use client";

import Link from "next/link";
import Image from "next/image";
import { Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export function MenuCard({
  item,
  onAdd,
  canPurchase = true,
  purchaseBlocked = false,
}: {
  item: MenuItem;
  onAdd?: (item: MenuItem) => void;
  canPurchase?: boolean;
  purchaseBlocked?: boolean;
}) {
  return (
    <div className="group surface rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(90,23,18,0.12)]">
      <Link href={`/menu/${item.id}`} className="block relative aspect-[4/3] overflow-hidden bg-[#F3EAE3]">
        <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-white/95 text-[#5A1712] hover:bg-white">{item.category}</Badge>
        </div>
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href={`/menu/${item.id}`} className="font-display text-xl font-semibold text-[#2A1A17] hover:text-primary transition-colors line-clamp-1">
              {item.name}
            </Link>
            <p className="mt-1 text-sm text-[#6F5B55] line-clamp-2 min-h-[40px]">{item.description}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1 text-sm text-[#6F5B55]">
          <Star className="h-4 w-4 fill-[#D9A15B] text-[#D9A15B]" />
          <span className="font-medium text-[#3A2A26]">{item.averageRating?.toFixed(1) || "4.8"}</span>
          <span>({item.reviewCount || 0})</span>
          <span className="mx-1 text-[#D8C9C2]">•</span>
          <span className="truncate">{item.vendorName}</span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-2xl font-bold text-primary">{formatPrice(item.price)}</span>
          {onAdd && canPurchase ? (
            <Button onClick={() => onAdd(item)} className="rounded-full bg-primary hover:bg-[#8E3225]">
              <ShoppingCart className="h-4 w-4" /> Add
            </Button>
          ) : (
            <Link href={`/menu/${item.id}`}>
              <Button className="rounded-full bg-primary hover:bg-[#8E3225]">View</Button>
            </Link>
          )}
        </div>
        {purchaseBlocked && (
          <p className="mt-2 text-xs text-[#8A7A74]">Vendors cannot purchase pizzas.</p>
        )}
      </div>
    </div>
  );
}
