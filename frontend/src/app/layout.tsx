import type { Metadata } from "next";
import { DM_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SurgeTicker } from "@/components/pulse/SurgeTicker";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { LocaleProvider } from "@/lib/i18n-client";
import { getLocale } from "@/lib/i18n-server";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "NusaWatch — Global Media Intelligence",
    template: "%s",
  },
  description:
    "NusaWatch tracks how the world's news media covers Indonesia, topics, and events in real time. Powered by GDELT.",
  openGraph: {
    title: "NusaWatch — Global Media Intelligence",
    description:
      "How the world's media sees Indonesia — real-time sentiment, volume, geography and language of global news coverage.",
    siteName: "NusaWatch",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NusaWatch — Global Media Intelligence",
    description:
      "How the world's media sees Indonesia — real-time sentiment, volume and language of global coverage.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = getLocale();
  return (
    <html lang={locale} className={`${inter.variable} ${dmMono.variable}`}>
      <body className="min-h-screen bg-void bg-aurora bg-fixed text-text-primary">
        <LocaleProvider initial={locale}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:border focus:border-signal-blue focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-text-primary"
          >
            Skip to content
          </a>
          <SiteHeader />
          <Suspense fallback={null}>
            <SurgeTicker />
          </Suspense>
          <main id="main-content" className="mx-auto max-w-7xl px-4 py-8">
            {children}
          </main>
          <Disclaimer />
          <CommandPalette />
        </LocaleProvider>
      </body>
    </html>
  );
}
