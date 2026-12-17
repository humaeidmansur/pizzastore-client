import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="py-20 bg-white">
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#A33B2B] px-8 py-14 text-center text-white shadow-[0_20px_60px_rgba(163,59,43,0.25)] md:px-16">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-white/10" />
          <p className="relative text-sm font-semibold uppercase tracking-[0.2em] text-[#F8DCCF]">Ready to order?</p>
          <h2 className="relative mt-4 font-display text-4xl font-bold sm:text-5xl">Your Next Favorite Pizza Awaits</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-[#F8EAE5]">
            Browse our menu and get a hot, handcrafted pizza delivered to your door.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/menu"><Button size="lg" className="h-12 rounded-full bg-white px-8 text-[#A33B2B] hover:bg-[#FFF5F2]">Browse Menu</Button></Link>
            <Link href="/register"><Button size="lg" variant="outline" className="h-12 rounded-full border-white/50 bg-transparent px-8 text-white hover:bg-white/10">Become a Vendor</Button></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
