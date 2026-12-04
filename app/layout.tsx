import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import Header from "./components/Header";
import IntroLoader, { INTRO_SCRIPT } from "./components/IntroLoader";
import { SmoothCursor } from "./components/ui/smooth-cursor";
import ScrollProgressBar from "./components/ScrollProgressBar";
import { siteConfig } from "./lib/site-config";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: siteConfig.title,
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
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
        <IntroLoader />
        <SmoothCursor />
        <ScrollProgressBar />
        <Header />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
