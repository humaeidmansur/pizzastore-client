import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PromoSection() {
  return (
    <section className="section-pad bg-[#FBF6F1] overflow-hidden">
      <div className="container-shell grid items-center gap-10 lg:grid-cols-2">
        <div className="relative">
          <div className="absolute -left-6 -top-6 h-full w-full rounded-[2rem] bg-[#F1DDD5]" />
          <div className="relative overflow-hidden rounded-[2rem] shadow-[0_20px_60px_rgba(90,23,18,0.18)]">
            <Image src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1200&auto=format&fit=crop" alt="Fresh pizza on a table" width={1200} height={900} className="h-full w-full object-cover aspect-[5/4]" />
          </div>
        </div>
        <div className="lg:pl-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Made with Love</p>
          <h2 className="mt-3 font-display text-4xl font-bold text-[#2A1A17] sm:text-5xl">Bring the Pizzeria Experience Home</h2>
          <p className="mt-5 text-lg leading-8 text-[#6F5B55]">
            From crispy crusts to rich sauces and premium toppings, every order is prepared by passionate vendors and delivered fresh. Whether it is a family dinner or a late-night craving, PizzaHub has you covered.
          </p>
          <ul className="mt-6 space-y-3 text-[#4A3A35]">
            {["Real-time order tracking", "Trusted local vendors", "Easy and secure checkout"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {t}
              </li>
            ))}
          </ul>
          <Link href="/menu" className="inline-block mt-8">
            <Button size="lg" className="h-12 rounded-full bg-primary px-8 hover:bg-[#8E3225]">
              Explore Menu <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
