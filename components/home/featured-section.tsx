"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MenuItem } from "@/lib/types";
import { FeaturedClient } from "./featured-client";
import { apiFetch } from "@/lib/api";

type LoadState = "loading" | "success" | "empty" | "error";

function LoadingBlock() {
  return (
    <div className="mt-10 py-8 md:py-10">
      <div className="flex flex-col items-center justify-center gap-4 md:gap-5">
        <p className="text-center font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl md:whitespace-nowrap">
          Something Delicious Is Coming
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-10 md:gap-14" aria-live="polite" aria-busy="true">
          <span className="loading loading-ring loading-xs text-primary"></span>
          <span className="loading loading-ring loading-sm text-primary"></span>
          <span className="loading loading-ring loading-md text-primary"></span>
          <span className="loading loading-ring loading-lg text-primary"></span>
          <span className="loading loading-ring loading-xl text-primary"></span>
        </div>
      </div>
    </div>
  );
}

export function FeaturedSection() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiFetch<{ items?: MenuItem[] }>("/menu/featured", { signal: controller.signal });
        const nextItems = Array.isArray(data.items) ? data.items : [];
        if (controller.signal.aborted) return;
        setItems(nextItems);
        setState(nextItems.length > 0 ? "success" : "empty");
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        // Keep the UI unobtrusive on failure (no error card/retry).
        console.error("Failed to load featured pizzas:", err);
        setState("error");
      }
    }

    void load();
    return () => controller.abort();
  }, []);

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

        {state === "loading" && <LoadingBlock />}

        {state === "empty" && (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-card/60 p-10 text-center">
            <p className="font-display text-2xl font-semibold text-foreground">More Delicious Pizzas Coming Soon!</p>
          </div>
        )}

        {state === "error" && (
          <p className="mt-10 text-center text-sm text-muted-foreground">Featured pizzas are temporarily unavailable.</p>
        )}

        {state === "success" && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <FeaturedClient items={items} />
          </div>
        )}
      </div>
    </section>
  );
}
