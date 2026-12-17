"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FBF6F1] flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <h1 className="font-display text-4xl font-bold text-[#2A1A17]">Something went wrong</h1>
          <p className="mt-4 text-[#6F5B55]">An unexpected error occurred. Please try again.</p>
          <Button onClick={reset} className="mt-6 rounded-full bg-[#A33B2B] hover:bg-[#8E3225] text-white">Try Again</Button>
        </div>
      </body>
    </html>
  );
}
