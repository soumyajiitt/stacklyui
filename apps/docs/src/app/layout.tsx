import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider, ThemeScript, Toaster } from "@stacklyui/ui";
import { SiteNav } from "@/components/site-nav";
import { SmoothScroll } from "@/components/smooth-scroll";
import { CursorFollower } from "@/components/cursor-follower";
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
  metadataBase: new URL("https://www.stacklyui.in"),
  title: {
    default: "StacklyUI — Animated React components that ship",
    template: "%s · StacklyUI",
  },
  description:
    "StacklyUI is a beautifully animated, accessible React component library. Copy-paste or install — built on Tailwind and Motion, tuned for light and dark.",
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
    title: "StacklyUI — Animated React components that ship",
    description:
      "Animated, accessible React components. Copy-paste or install.",
    url: "https://www.stacklyui.in",
    siteName: "StacklyUI",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "StacklyUI — Animated React components that ship",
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
      logo: "https://www.stacklyui.in/icon.png",
      sameAs: [
        // add your real profiles here, remove any you don't have
        "https://github.com/YOUR_GITHUB",
        "https://www.npmjs.com/package/@stacklyui/ui",
        "https://x.com/YOUR_HANDLE",
        "https://www.linkedin.com/company/YOUR_PAGE",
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
          <CursorFollower />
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
