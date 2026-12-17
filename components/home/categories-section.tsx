import Link from "next/link";
import Image from "next/image";
import { CATEGORIES } from "@/lib/types";

const categoryImages: Record<string, string> = {
  Cheese: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop",
  Pepperoni: "https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=800&auto=format&fit=crop",
  "BBQ Chicken": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop",
  Vegetarian: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop",
  Spicy: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?q=80&w=800&auto=format&fit=crop",
  Seafood: "https://images.unsplash.com/photo-1595708684082-a173bb3a06c5?q=80&w=800&auto=format&fit=crop",
};

export function CategoriesSection() {
  return (
    <section className="section-pad bg-white">
      <div className="container-shell">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Browse by Category</p>
          <h2 className="mt-3 font-display text-4xl font-bold text-[#2A1A17] sm:text-5xl">Find Your Favorite Slice</h2>
          <p className="mt-4 text-[#6F5B55]">From classic cheese to bold seafood flavors, there is a pizza for every craving.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {CATEGORIES.map((category) => (
            <Link key={category} href={`/menu?category=${encodeURIComponent(category)}`} className="group relative overflow-hidden rounded-2xl bg-[#F8F1EC] border border-border/60 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-[4/5]">
                <Image src={categoryImages[category]} alt={category} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:640px) 50vw, (max-width:1280px) 33vw, 16vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A1210]/80 via-[#2A1210]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-display text-xl font-semibold text-white">{category}</h3>
                  <p className="mt-1 text-xs text-[#F0DDD6]">Explore {category.toLowerCase()} pizzas</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
