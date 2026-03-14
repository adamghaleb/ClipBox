import type { Metadata } from "next";
import "./globals.css";
import { ThemeScript } from "@/components/ui/theme-script";
import { DBProvider } from "@/components/providers/db-provider";
import { ToastContainer } from "@/components/ui/toast-container";
import { OfflineBanner } from "@/components/ui/offline-banner";

export const metadata: Metadata = {
  metadataBase: new URL("https://clipbox.gg"),
  title: "ClipBox — Get Paid to Clip",
  description:
    "Performance-based creator marketing platform for gaming. Browse campaigns, create clips, earn money.",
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
        <DBProvider>
          <OfflineBanner />
          {children}
          <ToastContainer />
        </DBProvider>
      </body>
    </html>
  );
}
