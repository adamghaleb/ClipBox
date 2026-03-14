import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeScript } from "@/components/ui/theme-script";
import { DBProvider } from "@/components/providers/db-provider";
import { ToastContainer } from "@/components/ui/toast-container";
import { OfflineBanner } from "@/components/ui/offline-banner";
import { ServiceWorkerRegister } from "@/components/ui/service-worker-register";
import { PWAInstallPrompt } from "@/components/ui/pwa-install-prompt";

export const viewport: Viewport = {
  themeColor: "#6366f1",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://clipbox.gg"),
  title: "ClipBox — Get Paid to Clip",
  description:
    "Performance-based creator marketing platform for gaming. Browse campaigns, create clips, earn money.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ClipBox",
  },
  openGraph: {
    title: "ClipBox — Get Paid to Clip",
    description: "Performance-based creator marketing platform for gaming.",
    siteName: "ClipBox",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClipBox — Get Paid to Clip",
    description: "Performance-based creator marketing platform for gaming.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@200,300,400,500,600,700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap"
          rel="stylesheet"
        />
        <ThemeScript />
      </head>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <DBProvider>
          <OfflineBanner />
          <div id="main-content">{children}</div>
          <ToastContainer />
          <PWAInstallPrompt />
        </DBProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
