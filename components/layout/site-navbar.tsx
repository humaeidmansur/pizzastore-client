"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Pizza, ShoppingCart, User, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient } from "@/app/lib/auth-client";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function dashboardHref(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function SiteNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const user = session?.user;

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className={cn("sticky top-0 z-50 transition-all duration-300", scrolled ? "bg-[#FBF6F1]/95 backdrop-blur-md shadow-[0_2px_20px_rgba(90,23,18,0.08)]" : "bg-[#FBF6F1]")}>
      <div className="container-shell flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Pizza className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="font-display text-2xl font-bold tracking-tight text-[#5A1712]">PizzaHub</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href} className={cn("text-sm font-medium transition-colors hover:text-primary", active ? "text-primary" : "text-[#4A3A35]")}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {!isPending && user ? (
            <>
              {role === "customer" && (
                <Link href="/dashboard/customer/cart">
                  <Button variant="ghost" size="icon" className="text-[#5A1712]">
                    <ShoppingCart className="h-5 w-5" />
                  </Button>
                </Link>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" className="flex items-center gap-2 px-2" />}>
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">{user.name?.charAt(0)?.toUpperCase() || "U"}</AvatarFallback>
                  </Avatar>
                  <span className="max-w-[120px] truncate text-sm font-medium text-[#3A2A26]">{user.name}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem render={<Link href={dashboardHref(role)} className="flex items-center gap-2" />}>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href={`${dashboardHref(role)}/profile`} className="flex items-center gap-2" />}>
                    <User className="h-4 w-4" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-red-700 focus:text-red-700">
                    <LogOut className="h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login"><Button variant="ghost" className="text-[#5A1712]">Sign In</Button></Link>
              <Link href="/register"><Button className="rounded-full bg-primary px-6 text-primary-foreground hover:bg-[#8E3225]">Order Now</Button></Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="text-[#5A1712]" />}>
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="right" className="bg-[#FBF6F1] w-[300px] p-0">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="flex h-full flex-col p-6">
                <Link href="/" onClick={() => setOpen(false)} className="mb-8 flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><Pizza className="h-5 w-5" /></span>
                  <span className="font-display text-2xl font-bold text-[#5A1712]">PizzaHub</span>
                </Link>
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={cn("text-base font-medium py-2 border-b border-border/60", pathname === link.href ? "text-primary" : "text-[#4A3A35]")}>
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-3 pt-8">
                  {!isPending && user ? (
                    <>
                      <Link href={dashboardHref(role)} onClick={() => setOpen(false)}><Button variant="outline" className="w-full">Dashboard</Button></Link>
                      <Button onClick={() => { handleSignOut(); setOpen(false); }} className="w-full bg-primary text-primary-foreground">Sign Out</Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setOpen(false)}><Button variant="outline" className="w-full">Sign In</Button></Link>
                      <Link href="/register" onClick={() => setOpen(false)}><Button className="w-full bg-primary text-primary-foreground">Create Account</Button></Link>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
