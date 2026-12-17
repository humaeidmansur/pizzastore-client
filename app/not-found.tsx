import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-[#FBF6F1]">
      <div className="text-center max-w-lg">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">404</p>
        <h1 className="mt-3 font-display text-5xl font-bold text-[#2A1A17]">Page not found</h1>
        <p className="mt-4 text-[#6F5B55]">The page you are looking for doesn&apos;t exist or has been moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/"><Button className="rounded-full bg-primary hover:bg-[#8E3225]">Go Home</Button></Link>
          <Link href="/menu"><Button variant="outline" className="rounded-full">Browse Menu</Button></Link>
        </div>
      </div>
    </div>
  );
}
