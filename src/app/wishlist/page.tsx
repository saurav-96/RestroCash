"use client";

import React from "react";
import Link from "next/link";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useMarketplace();

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E11D48] mb-1">
            <Heart className="w-3.5 h-3.5 fill-current" /> Saved
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
            Your Wishlist ({wishlist.length})
          </h1>
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EBD8D0] p-14 text-center space-y-4">
            <Heart className="w-10 h-10 text-[#E89D7C] mx-auto" />
            <p className="font-display text-xl font-bold">Nothing saved yet</p>
            <p className="text-sm text-[#6B5E62]">
              Tap the heart icon on any restaurant, dish, product, or room to save it here.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold"
            >
              Explore Marketplace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlist.map((entry) => (
              <div
                key={`${entry.itemType}:${entry.itemId}`}
                className="rc-card overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#f4e8e3]">
                  <img
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#4A1525] text-white text-[10px] font-bold uppercase">
                    {entry.itemType}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <Link
                    href={entry.href}
                    className="font-semibold text-[#1F171A] hover:text-[#4A1525]"
                  >
                    {entry.title}
                  </Link>
                  <p className="text-xs text-[#6B5E62] mt-0.5">{entry.subtitle}</p>
                  {typeof entry.price === "number" && (
                    <p className="text-sm font-bold text-[#4A1525] mt-2">
                      {formatRs(entry.price)}
                    </p>
                  )}
                  <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#EBD8D0]/60">
                    <Link
                      href={entry.href}
                      className="text-xs font-bold text-[#4A1525] hover:underline"
                    >
                      View details →
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(entry)}
                      className="text-xs text-[#E11D48] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
