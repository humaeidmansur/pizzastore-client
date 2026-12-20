"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, LayoutDashboard, ShoppingBag, User, Package, ShieldCheck, Users, CreditCard, LogOut, Menu, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { authClient } from "@/app/lib/auth-client";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const navByRole: Record<string, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/customer/cart", label: "My Cart", icon: Package },
    { href: "/dashboard/customer/profile", label: "Profile", icon: User },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/menu", label: "My Menu", icon: Pizza },
    { href: "/dashboard/vendor/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
    { href: "/dashboard/vendor/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/menu", label: "Menu Approvals", icon: ShieldCheck },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "Profile", icon: User },
  ],
};

function SidebarContent({ role, onNavigate }: { role: "customer" | "vendor" | "admin"; onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = navByRole[role];

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex h-full flex-col bg-[#5A1712] text-[#FBF3EE]">
      <div className="px-6 py-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5" onClick={onNavigate}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9A15B] text-[#3F120F]"><Pizza className="h-5 w-5" /></span>
          <div>
            <p className="font-display text-xl font-bold text-white leading-none">PizzaHub</p>
            <p className="text-xs text-[#E8CFC6] mt-1 capitalize">{role} Dashboard</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={onNavigate} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-white/12 text-white" : "text-[#F0DCD5] hover:bg-white/8 hover:text-white")}>
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#F0DCD5] hover:bg-white/8 hover:text-white transition-colors">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({ role, title, description, children }: { role: "customer" | "vendor" | "admin"; title: string; description?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F7F1EC]">
      <div className="container-shell py-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden lg:block min-h-[70vh] overflow-hidden rounded-2xl shadow-[0_10px_40px_rgba(90,23,18,0.18)]">
            <SidebarContent role={role} />
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-primary capitalize">{role} workspace</p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A1A17]">{title}</h1>
                {description && <p className="mt-2 text-[#6F5B55]">{description}</p>}
              </div>
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger render={<Button variant="outline" size="icon" className="bg-white lg:hidden" />}>
                  <Menu className="h-5 w-5" />
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-[300px] border-r-0">
                  <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
                  <SidebarContent role={role} onNavigate={() => setOpen(false)} />
                </SheetContent>
              </Sheet>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
