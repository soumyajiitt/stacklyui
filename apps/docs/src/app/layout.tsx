import type { Metadata } from "next";
import { SITE_URL } from "@/lib/page-metadata";
import { GITHUB_URL } from "@/lib/site";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider, ThemeScript, Toaster } from "@stacklyui/ui";
import { SiteNav } from "@/components/site-nav";
import { SmoothScroll } from "@/components/smooth-scroll";
import { CommandPalette } from "@/components/command-palette";
import { SuggestComponentDialog } from "@/components/suggest-component-dialog";
import { BackToTop } from "@/components/back-to-top";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "StacklyUI — Animated React Component Library",
    template: "%s · StacklyUI",
  },
  description:
    "Explore 50+ animated React components with live playgrounds, accessible controls, and light and dark themes. Copy the source with shadcn or install from npm.",
  applicationName: "StacklyUI",
  keywords: [
    "stacklyui",
    "react",
    "component library",
    "tailwind",
    "motion",
    "framer motion",
    "animated components",
    "ui library",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "StacklyUI — Animated React Component Library",
    description:
      "Animated, accessible React components. Copy-paste or install.",
    url: `${SITE_URL}/`,
    siteName: "StacklyUI",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "StacklyUI — Animated React Component Library",
    description:
      "Animated, accessible React components. Copy-paste or install.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.stacklyui.in/#organization",
      name: "StacklyUI",
      alternateName: ["Stackly UI", "stacklyui"],
      url: "https://www.stacklyui.in/",
      logo: `${SITE_URL}/icon.svg`,
      sameAs: [
        GITHUB_URL,
        "https://www.npmjs.com/package/@stacklyui/ui",
        "https://www.producthunt.com/products/stacklyui",
        "https://peerlist.io/soumyajiitttt/project/stacklyui",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.stacklyui.in/#website",
      url: "https://www.stacklyui.in/",
      name: "StacklyUI",
      alternateName: "Stackly UI",
      publisher: { "@id": "https://www.stacklyui.in/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="light" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrains.variable} antialiased`}>
        <ThemeProvider defaultTheme="light">
          <div className="edtop" aria-hidden />
          <SmoothScroll />
          <SiteNav />
          {children}
          <CommandPalette />
          <SuggestComponentDialog />
          <BackToTop />
          <Toaster richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
