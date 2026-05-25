import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import SyncIndicator from "@/components/SyncIndicator";

export const metadata: Metadata = {
  title: "GymTracker - Workout Tracking for Coach-Led Athletes",
  description:
    "Track your workouts, log sets and reps, and follow coach-provided plans. Offline-first PWA for gym use.",
  applicationName: "GymTracker",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GymTracker",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#a78bfa",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
      </head>
      <body className="h-full overflow-x-hidden">
        <div className="flex flex-col h-full pb-16 mx-auto w-full max-w-[428px] min-h-screen border-x border-[var(--separator)]">
          {children}
        </div>
        <BottomNav />
        <SyncIndicator />
      </body>
    </html>
  );
}
