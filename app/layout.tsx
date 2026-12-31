import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppChrome } from "@/components/app-chrome";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "ChickBazaar | India's B2B Poultry Marketplace",
    template: "%s | ChickBazaar"
  },
  description:
    "India's B2B poultry marketplace connecting farms, distributors, wholesalers, and retail shops in kilograms. Live in Bengaluru.",
  keywords: [
    "ChickBazaar",
    "India's B2B poultry marketplace",
    "live chicken marketplace",
    "Bengaluru live chicken",
    "chicken shop procurement"
  ],
  openGraph: {
    title: "ChickBazaar | India's B2B Poultry Marketplace",
    description: "Direct farm-to-shop live chicken supply across India.",
    url: "https://www.chickbazaar.com",
    siteName: "ChickBazaar",
    type: "website"
  },
  icons: {
    icon: [
      { url: "/favicon-emblem.png?v=4", type: "image/png", sizes: "192x192" }
    ],
    shortcut: "/favicon-emblem.png?v=4",
    apple: "/chickbazaar-emblem.jpg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen bg-white antialiased`}
      >
        <AppChrome>{children}</AppChrome>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      </body>
    </html>
  );
}