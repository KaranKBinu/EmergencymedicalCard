import type { Metadata, Viewport } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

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
        <Toaster position="top-center" containerStyle={{ top: "max(16px, env(safe-area-inset-top))" }} />
        <main className="app-shell">
          {children}
        </main>
      </body>
    </html>
  );
}
