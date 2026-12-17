import type { Metadata, Viewport } from "next";
import "./globals.css";
import ActiveBanner from "../components/ActiveBanner";
import BackupReminder from "../components/BackupReminder";
import Nav from "../components/Nav";
import { LanguageProvider } from "../lib/i18n";
import NoZoom from "../components/NoZoom";
import RegisterSW from "../components/RegisterSW";
import SyncManager from "../components/SyncManager";

export const metadata: Metadata = {
  title: "Driver Log",
  description: "Track rideshare earnings, expenses, distance, and time driving.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Driver Log", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#1f4fd8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <main>
            <ActiveBanner />
            <BackupReminder />
            {children}
          </main>
          <Nav />
        </LanguageProvider>
        <NoZoom />
        <RegisterSW />
        <SyncManager />
      </body>
    </html>
  );
}
