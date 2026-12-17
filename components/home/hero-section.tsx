"use client";

import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#FBF6F1]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#F3D8CF]/50 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#F7E7D7] blur-3xl" />
      </div>
      <div className="container-shell grid items-center gap-10 py-16 md:py-20 lg:grid-cols-2 lg:gap-8">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10">
          <p className="inline-flex items-center rounded-full border border-[#E8D2C8] bg-white/70 px-4 py-1.5 text-sm font-medium text-[#8E3225] shadow-sm">
            Fresh from the oven
          </p>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight text-[#2A1A17] sm:text-6xl xl:text-7xl">
            Handcrafted
            <span className="block text-primary">Pizza</span>
            <span className="block">Delivered to You</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[#6F5B55]">
            Discover authentic pizzas from trusted local vendors. Fresh ingredients, bold flavors, and fast delivery to your door.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/menu">
              <Button size="lg" className="h-12 rounded-full bg-primary px-8 text-base hover:bg-[#8E3225]">
                Order Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/menu">
              <Button size="lg" variant="outline" className="h-12 rounded-full border-[#D9C4B8] bg-transparent px-8 text-base text-[#5A1712] hover:bg-white">
                View Menu
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1,2,3,4].map((i) => (
                <div key={i} className="h-10 w-10 rounded-full border-2 border-[#FBF6F1] bg-[#E8D2C8] overflow-hidden">
                  <Image src={`https://images.unsplash.com/photo-${["1535713875002-d1d0cf377fde","1494790108377-be9c29b29330","1507003211169-0a1dd7228f2d","1527980965255-d3b416303d12"][i-1]}?q=80&w=100&auto=format&fit=crop`} alt="Customer" width={40} height={40} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map((i) => <Star key={i} className="h-4 w-4 fill-[#D9A15B] text-[#D9A15B]" />)}
                <span className="ml-1 text-sm font-semibold text-[#2A1A17]">4.9</span>
              </div>
              <p className="text-sm text-[#6F5B55]">Loved by 2,000+ pizza fans</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
          <div className="relative mx-auto aspect-square max-w-[620px]">
            <div className="absolute inset-4 rounded-full bg-[#EEDDD5]/60" />
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <Image
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1400&auto=format&fit=crop"
                alt="Delicious handcrafted pizza"
                width={900}
                height={900}
                className="rounded-full object-cover shadow-[0_25px_80px_rgba(90,23,18,0.28)] aspect-square"
                priority
              />
            </div>
            <div className="absolute left-0 top-10 hidden sm:block rounded-2xl bg-white px-4 py-3 shadow-[0_10px_30px_rgba(42,26,23,0.12)]">
              <p className="text-xs text-[#6F5B55]">Starting from</p>
              <p className="font-display text-2xl font-bold text-primary">$12.99</p>
            </div>
            <div className="absolute bottom-10 right-0 hidden sm:block rounded-2xl bg-[#5A1712] px-4 py-3 text-white shadow-[0_10px_30px_rgba(42,26,23,0.2)]">
              <p className="text-sm font-semibold">100% Fresh</p>
              <p className="text-xs text-[#F0D9D2]">Quality ingredients</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
