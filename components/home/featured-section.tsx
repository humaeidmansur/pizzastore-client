import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MenuItem } from "@/lib/types";
import { FeaturedClient } from "./featured-client";

export function FeaturedSection({ items }: { items: MenuItem[] }) {
  return (
    <section className="section-pad bg-[#FBF6F1]">
      <div className="container-shell">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our Best Sellers</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-[#2A1A17] sm:text-5xl">Featured Pizzas</h2>
            <p className="mt-4 text-[#6F5B55]">Handpicked favorites loved by our customers, made fresh by top vendors.</p>
          </div>
          <Link href="/menu">
            <Button variant="outline" className="rounded-full border-[#D9C4B8] bg-transparent text-[#5A1712] hover:bg-white">
              View All Menu <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-white/60 p-12 text-center text-[#6F5B55]">
            No featured items available right now. Please check back soon.
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <FeaturedClient items={items} />
          </div>
        )}
      </div>
    </section>
  );
}
