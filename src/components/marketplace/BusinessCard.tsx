"use client";

import React from "react";
import Link from "next/link";
import { Heart, Scale, Star, MapPin, ArrowRight, Flame, Tag } from "lucide-react";
import type { Business } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";

interface BusinessCardProps {
  business: Business;
  hrefOverride?: string;
}

export function BusinessCard({ business, hrefOverride }: BusinessCardProps) {
  const { isWishlisted, toggleWishlist, isCompared, toggleCompare } = useMarketplace();
  const href = hrefOverride || `/${business.slug}`;
  const saved = isWishlisted("business", business.id);
  const compared = isCompared("business", business.id);

  return (
    <div className="rc-card overflow-hidden flex flex-col h-full group">
      <div className="relative aspect-[16/10] bg-[#f4e8e3] overflow-hidden">
        <Link href={href} className="block w-full h-full">
          <img
            src={business.image_url}
            alt={business.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {business.is_featured_partner && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4A1525] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              <Flame className="w-3 h-3 text-[#E89D7C]" />
              Featured Partner
            </span>
          )}
          {business.has_offer && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              <Tag className="w-3 h-3" />
              {business.offer_badge || "Offer"}
            </span>
          )}
        </div>

        {/* Top-right action icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() =>
              toggleWishlist({
                itemType: "business",
                itemId: business.id,
                title: business.name,
                subtitle: `${business.business_type_label} · ${business.city}`,
                imageUrl: business.image_url,
                href,
              })
            }
            aria-label={`Save ${business.name}`}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              saved
                ? "bg-[#E11D48] text-white"
                : "bg-white/90 text-[#1F171A] hover:bg-white"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() =>
              toggleCompare({
                key: `business:${business.id}`,
                itemType: "business",
                itemId: business.id,
                title: business.name,
                subtitle: business.business_type_label,
                imageUrl: business.image_url,
                rating: Number(business.rating),
                meta: {
                  City: business.city,
                  Status: business.is_open_now ? "Open Now" : "Closed",
                  Cuisines: business.cuisines.slice(0, 2).join(", ") || "Local",
                  "Starts From": `Rs. ${Number(business.price_from).toFixed(0)}`,
                },
                href,
              })
            }
            aria-label={`Compare ${business.name}`}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              compared
                ? "bg-[#4A1525] text-white"
                : "bg-white/90 text-[#1F171A] hover:bg-white"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={href}
              className="font-semibold text-[#1F171A] hover:text-[#4A1525] transition-colors truncate block"
            >
              {business.name}
            </Link>
            <p className="text-xs text-[#6B5E62] mt-0.5">
              {business.business_type_label}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#1F171A]">
            <Star className="w-3 h-3 fill-[#E89D7C] text-[#E89D7C]" />
            {Number(business.rating).toFixed(1)}
          </span>
        </div>

        <p className="text-xs text-[#6B5E62] mt-2 truncate">
          {business.cuisines.length > 0
            ? business.cuisines.join(" · ")
            : business.address}
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#EBD8D0]/60 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`font-semibold ${
                business.is_open_now ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {business.is_open_now ? "Open Now" : "Closed"}
            </span>
            <span className="text-[#d6bfb6]">•</span>
            <span className="inline-flex items-center gap-0.5 text-[#6B5E62]">
              <MapPin className="w-3 h-3" />
              {typeof business.distanceKm === "number"
                ? `${business.distanceKm} km`
                : business.city}
            </span>
          </div>
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-bold text-[#4A1525] hover:gap-1.5 transition-all"
          >
            View <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
