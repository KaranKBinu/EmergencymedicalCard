import type { Metadata, Viewport } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import InteractionFeedback from "@/components/InteractionFeedback";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--type-body" });
const manrope = Manrope({ subsets: ["latin"], variable: "--type-heading" });

const title = "PulseID | Emergency Medical Card";
const description = "Create a wallet-sized medical card with a QR code that gives first responders quick access to your emergency profile.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d1325",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title,
  description,
  applicationName: "PulseID",
  openGraph: { title, description, type: "website", siteName: "PulseID" },
  appleWebApp: {
    capable: true,
    title: "PulseID",
    statusBarStyle: "black-translucent",
  },
  icons: { apple: "/pulseid-192.png" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${manrope.variable}`}>
      <body className="font-sans antialiased">
        <InteractionFeedback />
        <Toaster
          position="top-center"
          containerStyle={{ top: "max(16px, env(safe-area-inset-top))" }}
          toastOptions={{
            className: "ui-toast",
            style: { background: "#18213a", color: "#f5f7ff", border: "1px solid #374464", borderRadius: "14px" },
            success: { iconTheme: { primary: "#a8b8ff", secondary: "#18213a" } },
            error: { iconTheme: { primary: "#f87171", secondary: "#18213a" } },
          }}
        />
        <main className="app-shell">
          {children}
        </main>
      </body>
    </html>
  );
}
