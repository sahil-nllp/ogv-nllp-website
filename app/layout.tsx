import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import Header from "./components/Header";
import IntroLoader, { INTRO_SCRIPT } from "./components/IntroLoader";
import { SmoothCursor } from "./components/ui/smooth-cursor";
import ScrollProgressBar from "./components/ScrollProgressBar";
import { siteConfig } from "./lib/site-config";
import { JsonLd, organizationLd, pageMetadata } from "./lib/seo";

// Plus Jakarta Sans (latin, variable 200-800), served from this repo rather than fetched from Google
// at build time: Google's font URLs changed shape and broke Vercel builds in a fresh project.
const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans-latin-variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  ...pageMetadata({ description: siteConfig.description, path: "/" }),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.brand}` },
  applicationName: siteConfig.legalName,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.legalName, url: siteConfig.siteUrl }],
  creator: siteConfig.legalName,
  publisher: siteConfig.legalName,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  // Search console ownership codes, set in Vercel (only needed if not verifying by DNS)
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} antialiased selection:bg-stone-800 selection:text-white`}
      >
        {/* Decides before first paint whether the landing intro plays (sets <html data-intro>) */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <JsonLd data={organizationLd()} />
        <IntroLoader />
        <SmoothCursor />
        <ScrollProgressBar />
        <Header />
        <SmoothScroll>{children}</SmoothScroll>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
