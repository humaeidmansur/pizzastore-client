"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Crown, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

type Config = { plan: { name: string; priceLabel: string; amount: number; currency: string; interval: string }; vendorStatus: string; subscriptionStatus: string };

export default function VendorSubscriptionPage() {
  const search = useSearchParams();
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setConfig(await apiFetch<Config>("/payments/config")); }
    catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Failed to load subscription details."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    apiFetch<Config>("/payments/config")
      .then((d) => { if (active) setConfig(d); })
      .catch((e: unknown) => { if (active) toast.error((e instanceof Error ? e.message : "") || "Failed to load subscription details."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const success = search.get("success");
    const sessionId = search.get("session_id");
    if (success === "1" && sessionId) {
      (async () => {
        try {
          await apiFetch("/payments/confirm-session", { method: "POST", body: JSON.stringify({ sessionId }) });
          toast.success("Premium subscription activated!");
          load();
        } catch (e: unknown) {
          toast.error((e instanceof Error ? e.message : "") || "Payment completed, but activation confirmation failed. It may update shortly.");
          load();
        }
      })();
    } else if (search.get("canceled") === "1") {
      toast.info("Checkout was canceled.");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function subscribe() {
    setBusy(true);
    try {
      const res = await apiFetch<{ url: string }>("/payments/create-checkout-session", { method: "POST" });
      window.location.href = res.url;
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Could not start checkout.");
      setBusy(false);
    }
  }

  const isPremium = config?.vendorStatus === "premium";

  return (
    <RoleGuard allow={["vendor"]}>
      <DashboardShell role="vendor" title="Subscription" description="Manage your PizzaHub vendor plan.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8EAE5] text-primary"><Crown className="h-6 w-6" /></div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Current Plan</h2>
                <p className="text-sm text-[#6F5B55]">Your vendor subscription status.</p>
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-[#FBF6F1] border border-border p-5">
              {loading ? <div className="h-16 animate-pulse bg-[#EFE3DA] rounded-lg" /> : (
                <>
                  <p className="text-sm text-[#6F5B55]">Plan</p>
                  <p className="mt-1 font-display text-3xl font-bold text-[#2A1A17] capitalize">{config?.vendorStatus || "free"}</p>
                  <p className="mt-2 text-sm text-[#6F5B55]">Subscription status: <span className="font-medium text-[#2A1A17] capitalize">{config?.subscriptionStatus || "none"}</span></p>
                </>
              )}
            </div>
            {isPremium ? (
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-green-800">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-medium">Premium is active. You can publish unlimited menu items.</span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-amber-800 text-sm">
                Free plan: you can have up to <strong>3 active menu items</strong>. Upgrade to Premium for unlimited items.
              </div>
            )}
          </div>

          <div className="surface rounded-2xl p-6 border-primary/20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">Premium</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#2A1A17]">{config?.plan?.priceLabel || "$19.99/month"}</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white"><Sparkles className="h-5 w-5" /></div>
            </div>
            <ul className="mt-6 space-y-3">
              {["Unlimited active menu items", "Premium vendor badge", "Priority visibility for your pizzas", "Secure Stripe subscription billing"].map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-[#4A3A35]">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Button onClick={subscribe} disabled={loading || busy || isPremium} className="mt-8 w-full rounded-full bg-primary hover:bg-[#8E3225] h-11">
              {isPremium ? "Already Premium" : busy ? "Redirecting to Stripe..." : "Upgrade to Premium"}
            </Button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#6F5B55]"><ShieldCheck className="h-4 w-4" /> Payments are securely processed by Stripe.</p>
          </div>
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}

