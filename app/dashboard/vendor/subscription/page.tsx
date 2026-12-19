"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CalendarDays, CheckCircle2, Crown, ShieldCheck, Sparkles } from "lucide-react";

type SubscriptionConfig = {
  plan: { name: string; priceLabel: string; amount: number; currency: string; interval: string };
  vendorStatus: "free" | "premium";
  subscriptionStatus: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
  hasSubscription: boolean;
};

type CancelMode = "period_end" | "immediate";

function messageOf(e: unknown, fallback: string) {
  return (e instanceof Error ? e.message : "") || fallback;
}

export default function VendorSubscriptionPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6F5B55]">Loading subscription...</div>}>
      <VendorSubscriptionInner />
    </Suspense>
  );
}

function VendorSubscriptionInner() {
  const search = useSearchParams();
  const [config, setConfig] = useState<SubscriptionConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const load = useCallback(async () => {
    try {
      setConfig(await apiFetch<SubscriptionConfig>("/payments/config"));
    } catch (e: unknown) {
      toast.error(messageOf(e, "Failed to load subscription details."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<SubscriptionConfig>("/payments/config")
      .then((data) => { if (active) setConfig(data); })
      .catch((e: unknown) => {
        if (active) toast.error(messageOf(e, "Failed to load subscription details."));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const success = search.get("success");
    const sessionId = search.get("session_id");
    if (success === "1" && sessionId) {
      (async () => {
        try {
          await apiFetch("/payments/confirm-session", {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          });
          toast.success("Premium subscription activated!");
        } catch (e: unknown) {
          toast.error(messageOf(e, "Payment completed, but activation may update shortly."));
        } finally {
          await load();
        }
      })();
    } else if (search.get("canceled") === "1") {
      toast.info("Checkout was canceled.");
    }
  }, [load, search]);

  async function subscribe() {
    setBusy(true);
    try {
      const res = await apiFetch<{ url: string }>("/payments/create-checkout-session", { method: "POST" });
      window.location.href = res.url;
    } catch (e: unknown) {
      toast.error(messageOf(e, "Could not start checkout."));
      setBusy(false);
    }
  }

  async function cancelSubscription(mode: CancelMode) {
    setBusy(true);
    try {
      const res = await apiFetch<{ message?: string }>("/payments/cancel-subscription", {
        method: "POST",
        body: JSON.stringify({ mode }),
      });
      toast.success(res.message || "Premium subscription updated.");
      setConfirmCancel(false);
      await load();
    } catch (e: unknown) {
      toast.error(messageOf(e, "Failed to cancel Premium subscription."));
    } finally {
      setBusy(false);
    }
  }

  const isPremium = config?.vendorStatus === "premium";
  const isCanceling = Boolean(config?.cancelAtPeriodEnd);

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

            <div className="mt-6 rounded-xl border border-border bg-[#FBF6F1] p-5">
              {loading ? (
                <div className="h-24 animate-pulse rounded-lg bg-[#EFE3DA]" />
              ) : (
                <>
                  <p className="text-sm text-[#6F5B55]">Plan</p>
                  <p className="mt-1 font-display text-3xl font-bold capitalize text-[#2A1A17]">
                    {config?.vendorStatus || "free"}
                  </p>
                  <div className="mt-3 space-y-1 text-sm text-[#6F5B55]">
                    <p>
                      Subscription status:{" "}
                      <span className="font-medium capitalize text-[#2A1A17]">
                        {config?.subscriptionStatus || "none"}
                      </span>
                    </p>
                    {config?.currentPeriodEnd && (
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        {isCanceling ? "Premium access ends" : "Current period ends"}:{" "}
                        <span className="font-medium text-[#2A1A17]">{formatDate(config.currentPeriodEnd)}</span>
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {loading ? null : isPremium && isCanceling ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <p className="font-medium">Cancellation scheduled.</p>
                <p className="mt-1">
                  Premium remains active until {config?.currentPeriodEnd ? formatDate(config.currentPeriodEnd) : "the end of the billing period"}.
                  Your plan becomes Free automatically after Stripe ends the subscription.
                </p>
              </div>
            ) : isPremium ? (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <span className="text-sm font-medium">Premium is active. You can publish unlimited menu items.</span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Free plan: you can have up to <strong>3 active menu items</strong>. Upgrade to Premium for unlimited items.
              </div>
            )}
          </div>

          <div className="surface rounded-2xl border-primary/20 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">Premium</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#2A1A17]">
                  {config?.plan?.priceLabel || "$19.99/month"}
                </h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white"><Sparkles className="h-5 w-5" /></div>
            </div>
            <ul className="mt-6 space-y-3">
              {["Unlimited active menu items", "Premium vendor badge", "Priority visibility for your pizzas", "Secure Stripe subscription billing"].map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-[#4A3A35]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {feature}
                </li>
              ))}
            </ul>

            {isPremium ? (
              <Button
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                disabled={loading || busy || isCanceling}
                className="mt-8 h-11 w-full rounded-full"
              >
                {isCanceling ? "Cancellation Scheduled" : "Cancel Premium Subscription"}
              </Button>
            ) : (
              <Button
                onClick={() => void subscribe()}
                disabled={loading || busy}
                className="mt-8 h-11 w-full rounded-full bg-primary hover:bg-[#8E3225]"
              >
                {busy ? "Redirecting to Stripe..." : "Upgrade to Premium"}
              </Button>
            )}
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#6F5B55]">
              <ShieldCheck className="h-4 w-4" /> Payments and cancellations are processed securely by Stripe.
            </p>
          </div>
        </div>

        <Dialog open={confirmCancel} onOpenChange={(open) => { if (!open && !busy) setConfirmCancel(false); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel Premium Subscription</DialogTitle>
              <DialogDescription>
                Choose when your Premium access should end. Cancellation is processed through Stripe and confirmed by webhook.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 text-sm text-[#4A3A35]">
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="font-medium text-green-800">Keep Premium until billing period ends (recommended)</p>
                <p className="mt-1 text-green-800/80">
                  You keep unlimited menu items and your Premium badge until {config?.currentPeriodEnd ? formatDate(config.currentPeriodEnd) : "your paid period expires"}.
                </p>
                <Button
                  className="mt-3 w-full rounded-full"
                  disabled={busy}
                  onClick={() => void cancelSubscription("period_end")}
                >
                  {busy ? "Processing..." : "Cancel at Period End"}
                </Button>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="font-medium text-red-800">Cancel immediately</p>
                <p className="mt-1 text-red-800/80">
                  Premium benefits and the Premium badge end right away. Free item limits apply again.
                </p>
                <Button
                  variant="destructive"
                  className="mt-3 w-full rounded-full"
                  disabled={busy}
                  onClick={() => void cancelSubscription("immediate")}
                >
                  {busy ? "Processing..." : "Cancel Immediately"}
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(false)}>Keep Premium</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DashboardShell>
    </RoleGuard>
  );
}
