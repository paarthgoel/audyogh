import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CompareTray } from "@/components/compare";
import "./globals.css";
import { Suspense } from "react";
import { PopoverCloser } from "@/components/popover-closer";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://audyogh.ai";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Audyogh — Verified industrial land, sheds & warehouses in India",
    template: "%s · Audyogh",
  },
  description:
    "Find industrial land, factory sheds, warehouses and industrial park plots across India with power, land-use and connectivity details, and clear verification. Brokers welcome.",
  openGraph: { siteName: "Audyogh", locale: "en_IN", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0b3b52" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CompareTray />
        <Suspense fallback={null}>
          <PopoverCloser />
        </Suspense>
      </body>
    </html>
  );
}
