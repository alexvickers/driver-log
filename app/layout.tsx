import type { Metadata, Viewport } from "next";
import "./globals.css";
import ActiveBanner from "../components/ActiveBanner";
import Nav from "../components/Nav";
import NoZoom from "../components/NoZoom";
import RegisterSW from "../components/RegisterSW";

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
        <main>
          <ActiveBanner />
          {children}
        </main>
        <Nav />
        <NoZoom />
        <RegisterSW />
      </body>
    </html>
  );
}
