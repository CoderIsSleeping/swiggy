import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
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
};

export const viewport: Viewport = {
  themeColor: "#ff5200",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-ink-faint">
          Hackathon prototype. All restaurants, prices and numbers are mock data.
        </footer>
      </body>
    </html>
  );
}
