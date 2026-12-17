"use client";
import { Button } from "@/components/ui/button";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-[#FBF6F1]">
      <div className="text-center max-w-lg">
        <h1 className="font-display text-4xl font-bold text-[#2A1A17]">Something went wrong</h1>
        <p className="mt-4 text-[#6F5B55]">We couldn&apos;t load this page. Please try again.</p>
        <Button onClick={reset} className="mt-6 rounded-full bg-primary hover:bg-[#8E3225]">Try Again</Button>
      </div>
    </div>
  );
}
