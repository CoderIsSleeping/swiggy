import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { StoreHydrator } from "@/components/providers/store-hydrator";
import { MotionProvider } from "@/components/providers/motion-provider";
import { DemoBar } from "@/components/demo/demo-bar";
import { ServiceWorker } from "@/components/providers/service-worker";
import { NavigationProgress } from "@/components/providers/navigation-progress";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Swiggy Campus",
    template: "%s · Swiggy Campus",
  },
  description:
    "Fest orders, group treats and show-inspired food for students. A Swiggy Hackathon prototype.",
  appleWebApp: { capable: true, title: "Campus", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ff5200",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans">
        <MotionProvider>
          <StoreHydrator />
          <NavigationProgress />
          <ServiceWorker />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <CartDrawer />
          <footer className="border-t border-line py-6 text-center text-xs text-ink-faint print:hidden">
            Hackathon prototype. All restaurants, prices and numbers are mock data.
          </footer>
          <DemoBar />
        </MotionProvider>
      </body>
    </html>
  );
}
