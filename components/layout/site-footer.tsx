import Link from "next/link";
import { Pizza, MapPin, Phone, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#3F120F] text-[#F6ECE7]">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9A15B] text-[#3F120F]">
              <Pizza className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-bold text-white">PizzaHub</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#E6D3CB]">
            Handcrafted pizzas made with fresh ingredients, delivered hot from trusted local vendors.
          </p>
          <div className="mt-5 flex gap-3">
            {["Facebook", "Instagram", "X"].map((label) => (
              <span key={label} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F6ECE7] text-[10px] font-semibold">
                {label[0]}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-white">Quick Links</h3>
          <ul className="mt-4 space-y-3 text-sm text-[#E6D3CB]">
            <li><Link href="/menu" className="hover:text-white transition-colors">Browse Menu</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors">Become a Vendor</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-white">Categories</h3>
          <ul className="mt-4 space-y-3 text-sm text-[#E6D3CB]">
            {["Cheese", "Pepperoni", "BBQ Chicken", "Vegetarian", "Spicy", "Seafood"].map((c) => (
              <li key={c}><Link href={`/menu?category=${encodeURIComponent(c)}`} className="hover:text-white transition-colors">{c}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-[#E6D3CB]">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A15B]" /><span>123 Pizza Street, Food City, FC 10001</span></li>
            <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A15B]" /><span>+1 (555) 123-4567</span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A15B]" /><span>support@pizzahub.com</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-[#D8C4BB] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p>Fresh. Fast. Made with love.</p>
        </div>
      </div>
    </footer>
  );
}
