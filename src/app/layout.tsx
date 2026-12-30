import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/context/MarketplaceContext";
import { LocationModal } from "@/components/marketplace/LocationModal";
import { VariantModal } from "@/components/marketplace/VariantModal";
import { RoomBookingModal } from "@/components/marketplace/RoomBookingModal";
import { CompareDrawer } from "@/components/marketplace/CompareDrawer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-serif",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "RestroCash — Eat · Stay · Shop & Smart Restaurant POS",
  description:
    "Discover great food, cozy hotel stays, local shop products, exclusive offers, and a live cloud POS suite powered by Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-[#FCF7F5] text-[#1F171A] antialiased">
        <MarketplaceProvider>
          {children}
          <LocationModal />
          <VariantModal />
          <RoomBookingModal />
          <CompareDrawer />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
