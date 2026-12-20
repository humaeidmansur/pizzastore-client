import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/components/cart/cart-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="light"
      enableSystem={false}
      storageKey="pizzahub-theme"
      disableTransitionOnChange
    >
      <CartProvider>
        {children}
        <Toaster position="top-right" richColors />
      </CartProvider>
    </NextThemesProvider>
  );
}
