import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { AppearanceSync } from "@/components/appearance-sync";
import { AuthGate } from "@/components/auth/auth-gate";
import { NavigationTracker } from "@/components/shared/navigation-tracker";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://planwise-delta.vercel.app";
const SITE_DESCRIPTION =
  "Planwise is an open-source, ready-made chat UI and UX for AI-style apps: chat, artifacts, clusters, skills, library and settings. Built with Next.js, React, TypeScript and Tailwind CSS.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  applicationName: "Planwise",
  authors: [{ name: "Plert", url: "https://github.com/Plertankush" }],
  creator: "Plert",
  description: SITE_DESCRIPTION,
  keywords: [
    "AI chat UI",
    "chat interface template",
    "Next.js chat template",
    "React chat UI",
    "chatbot frontend",
    "Tailwind CSS",
    "shadcn/ui",
    "open source",
    "dark mode",
  ],
  metadataBase: new URL(SITE_URL),
  openGraph: {
    description: SITE_DESCRIPTION,
    siteName: "Planwise",
    title: "Planwise: open-source chat UI and UX for AI-style apps",
    type: "website",
    url: "/",
  },
  robots: { follow: true, index: true },
  title: {
    default: "Planwise: open-source chat UI and UX for AI-style apps",
    template: "%s | Planwise",
  },
  twitter: {
    card: "summary_large_image",
    description: SITE_DESCRIPTION,
    title: "Planwise: open-source chat UI and UX for AI-style apps",
  },
};

export const viewport = {
  maximumScale: 1,
};

const geist = Geist({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const LIGHT_THEME_COLOR = "#f2f4f7";
const DARK_THEME_COLOR = "#0c0d0e";
const THEME_COLOR_SCRIPT = `\
(function() {
  var html = document.documentElement;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
  }
  function updateThemeColor() {
    var isDark = html.classList.contains('dark');
    meta.setAttribute('content', isDark ? '${DARK_THEME_COLOR}' : '${LIGHT_THEME_COLOR}');
  }
  var observer = new MutationObserver(updateThemeColor);
  observer.observe(html, { attributes: true, attributeFilter: ['class'] });
  updateThemeColor();
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${geist.variable} ${geistMono.variable}`}
      data-accent="gradient"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: "Required"
          dangerouslySetInnerHTML={{
            __html: THEME_COLOR_SCRIPT,
          }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AppearanceSync />
          <Suspense fallback={null}>
            <NavigationTracker />
          </Suspense>
          <TooltipProvider>
            <Suspense fallback={<div className="h-dvh bg-background" />}>
              <AuthGate>
                {children}
              </AuthGate>
            </Suspense>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
