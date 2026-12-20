"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pizza, Mail, Lock, Eye, EyeOff, ShieldCheck, Store, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/app/lib/auth-client";
import { cn } from "@/lib/utils";

type LoginRole = "customer" | "vendor" | "admin";

const ROLE_CONFIG: Record<LoginRole, { label: string; description: string; icon: typeof UserRound; destination: string }> = {
  customer: { label: "Login as Customer", description: "Order and track pizzas", icon: UserRound, destination: "/dashboard/customer" },
  vendor: { label: "Login as Vendor", description: "Manage menu and orders", icon: Store, destination: "/dashboard/vendor" },
  admin: { label: "Login as Admin", description: "Manage the platform", icon: ShieldCheck, destination: "/dashboard/admin" },
};

const ROLE_STORAGE_KEY = "pizzahub_login_role_intent";

function readStoredRole(): LoginRole {
  if (typeof window === "undefined") return "customer";
  const stored = window.sessionStorage.getItem(ROLE_STORAGE_KEY) as LoginRole | null;
  return stored && stored in ROLE_CONFIG ? stored : "customer";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState<LoginRole>(() => readStoredRole());

  function rememberRole(role: LoginRole) {
    setSelectedRole(role);
    window.sessionStorage.setItem(ROLE_STORAGE_KEY, role);
  }

  const verifyRoleAndRoute = useCallback(async (intendedRole: LoginRole, options?: { silent?: boolean }) => {
    const res = await fetch("/api/backend/users/me", { credentials: "include", cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      await authClient.signOut();
      const message = data?.message || "Unable to verify your account role.";
      if (!options?.silent) setError(message);
      return false;
    }

    const actualRole = data?.user?.role as LoginRole | undefined;
    if (!actualRole || !(actualRole in ROLE_CONFIG)) {
      await authClient.signOut();
      if (!options?.silent) setError("Your account role could not be verified. Please contact support.");
      return false;
    }

    if (actualRole !== intendedRole) {
      await authClient.signOut();
      if (!options?.silent) {
        setError(`This account is registered as ${ROLE_CONFIG[actualRole].label.replace("Login as ", "")}. Please use the correct login option.`);
      }
      return false;
    }

    window.sessionStorage.removeItem(ROLE_STORAGE_KEY);
    router.push(ROLE_CONFIG[actualRole].destination);
    router.refresh();
    return true;
  }, [router]);

  useEffect(() => {
    let active = true;
    async function routeExistingSession() {
      const { data } = await authClient.getSession();
      if (!active || !data?.user) return;
      const stored = window.sessionStorage.getItem(ROLE_STORAGE_KEY) as LoginRole | null;
      if (stored) {
        await verifyRoleAndRoute(stored, { silent: true });
        return;
      }
      const res = await fetch("/api/backend/users/me", { credentials: "include", cache: "no-store" });
      const payload = await res.json().catch(() => ({}));
      const actualRole = payload?.user?.role as LoginRole | undefined;
      if (!active || !actualRole || !(actualRole in ROLE_CONFIG)) return;
      router.replace(ROLE_CONFIG[actualRole].destination);
    }
    void routeExistingSession();
    return () => { active = false; };
  }, [router, verifyRoleAndRoute]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: signInError } = await authClient.signIn.email({ email, password });
      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }
      await verifyRoleAndRoute(selectedRole);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    window.sessionStorage.setItem(ROLE_STORAGE_KEY, selectedRole);
    await authClient.signIn.social({ provider: "google", callbackURL: "/login" });
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#FBF6F1] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
              <Pizza className="h-6 w-6" />
            </span>
            <span className="font-display text-3xl font-bold text-[#5A1712]">PizzaHub</span>
          </Link>
          <h1 className="mt-6 font-display text-3xl font-bold text-[#2A1A17]">Welcome back</h1>
          <p className="mt-2 text-[#6F5B55]">Choose your account type, then sign in securely.</p>
        </div>

        <div className="surface rounded-2xl p-8">
          {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

          <div className="mb-5">
            <p className="text-sm font-medium text-[#3A2A26] mb-3">Select login option</p>
            <div className="grid gap-3">
              {(Object.keys(ROLE_CONFIG) as LoginRole[]).map((role) => {
                const config = ROLE_CONFIG[role];
                const Icon = config.icon;
                const active = selectedRole === role;
                const isAdmin = role === "admin";
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => rememberRole(role)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                      active && !isAdmin && "border-primary bg-[#FBEAE6] ring-1 ring-primary/20",
                      active && isAdmin && "border-[#2A1A17] bg-[#2A1A17] text-white ring-1 ring-[#D9A15B]/40",
                      !active && !isAdmin && "border-border bg-white hover:border-primary/40",
                      !active && isAdmin && "border-[#D7C6B8] bg-[#FBF6F1] hover:border-[#2A1A17]/40"
                    )}
                  >
                    <span className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-lg",
                      active && isAdmin ? "bg-[#D9A15B] text-[#2A1A17]" : isAdmin ? "bg-[#2A1A17] text-[#F6E7C8]" : "bg-[#F8EAE5] text-primary"
                    )}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block text-sm font-semibold", active && isAdmin ? "text-white" : "text-[#2A1A17]")}>{config.label}</span>
                      <span className={cn("block text-xs", active && isAdmin ? "text-[#E8D8C8]" : "text-[#6F5B55]")}>{config.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-[#7A6963]">The selected option does not grant access. Your actual account role is verified after sign-in.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7A74]" />
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10 bg-white" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7A74]" />
                <Input id="password" type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="pl-10 pr-10 bg-white" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A7A74] hover:text-[#5A1712]" aria-label={show ? "Hide password" : "Show password"}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" disabled={loading} className={cn("w-full rounded-full h-11", selectedRole === "admin" ? "bg-[#2A1A17] hover:bg-[#1d1210] text-white" : "bg-primary hover:bg-[#8E3225]") }>
              {loading ? "Signing in..." : ROLE_CONFIG[selectedRole].label}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-[#8A7A74] uppercase tracking-wide">Or continue with</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button type="button" variant="outline" onClick={handleGoogle} className="w-full h-11 rounded-full bg-white">
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-[#6F5B55]">
            Don&apos;t have an account? <Link href="/register" className="font-medium text-primary hover:underline">Create one</Link>
          </p>
          <p className="mt-2 text-center text-xs text-[#8A7A74]">Public registration is available for customers and vendors only.</p>
        </div>
      </div>
    </div>
  );
}
