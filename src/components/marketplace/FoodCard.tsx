"use client";

import React from "react";
import Link from "next/link";
import { Heart, Scale, Star, Plus, Layers, Sparkles } from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs, getItemPriceLabel } from "@/lib/format";

interface FoodCardProps {
  item: MenuItem;
  showSponsoredBadge?: boolean;
}

export function FoodCard({ item, showSponsoredBadge = false }: FoodCardProps) {
  const {
    addToCart,
    openVariantModal,
    isWishlisted,
    toggleWishlist,
    isCompared,
    toggleCompare,
  } = useMarketplace();

  const businessSlug = item.business?.slug || "gems-cafe";
  const businessName = item.business?.name || "RestroCash Partner";
  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;
  const href =
    item.item_type === "product"
      ? `/${businessSlug}/products/${item.id}`
      : `/${businessSlug}/food/${item.id}`;
  const saved = isWishlisted(item.item_type, item.id);
  const compared = isCompared(item.item_type, item.id);

  function handleAction() {
    if (hasVariants) {
      openVariantModal(item);
      return;
    }
    addToCart({
      businessId: item.business_id,
      businessSlug,
      businessName,
      menuItemId: item.id,
      itemType: item.item_type,
      name: item.name,
      imageUrl: item.image_url,
      variantLabel: "",
      unitPrice: Number(item.price),
    });
  }

  return (
    <div className="rc-card overflow-hidden flex flex-col h-full group">
      <div className="relative aspect-[4/3] bg-[#f4e8e3] overflow-hidden">
        <Link href={href} className="block w-full h-full">
          <img
            src={item.image_url}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {showSponsoredBadge && item.is_sponsored && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4A1525] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-2.5 h-2.5 text-[#E89D7C]" />
              Sponsored
            </span>
          )}
          {item.discount_label && (
            <span className="px-2 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold tracking-wide shadow-sm">
              {item.discount_label}
            </span>
          )}
        </div>

        {/* Veg / Non-veg pill */}
        {item.item_type === "food" && (
          <span
            title={item.is_veg ? "Vegetarian" : "Non-Vegetarian"}
            className={`absolute bottom-2.5 left-2.5 w-4 h-4 rounded-sm bg-white border flex items-center justify-center shadow-xs ${
              item.is_veg ? "border-emerald-600" : "border-rose-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                item.is_veg ? "bg-emerald-600" : "bg-rose-700"
              }`}
            />
          </span>
        )}

        {/* Action buttons */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() =>
              toggleWishlist({
                itemType: item.item_type,
                itemId: item.id,
                title: item.name,
                subtitle: businessName,
                imageUrl: item.image_url,
                price: Number(item.price),
                href,
              })
            }
            aria-label={`Save ${item.name}`}
            className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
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
                key: `${item.item_type}:${item.id}`,
                itemType: item.item_type,
                itemId: item.id,
                title: item.name,
                subtitle: businessName,
                imageUrl: item.image_url,
                price: Number(item.price),
                rating: Number(item.rating),
                meta: {
                  Category: item.category,
                  Type: item.item_type === "food" ? (item.is_veg ? "Veg" : "Non-Veg") : "Product",
                  Discount: item.discount_label || "—",
                },
                href,
              })
            }
            aria-label={`Compare ${item.name}`}
            className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              compared
                ? "bg-[#4A1525] text-white"
                : "bg-white/90 text-[#1F171A] hover:bg-white"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        <Link
          href={href}
          className="font-semibold text-sm text-[#1F171A] hover:text-[#4A1525] line-clamp-1"
        >
          {item.name}
        </Link>
        <div className="flex items-center justify-between gap-2 mt-1">
          <Link
            href={`/${businessSlug}`}
            className="text-xs text-[#6B5E62] hover:text-[#4A1525] truncate"
          >
            {businessName}
          </Link>
          <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#1F171A]">
            <Star className="w-3 h-3 fill-[#E89D7C] text-[#E89D7C]" />
            {Number(item.rating).toFixed(1)}
          </span>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1F171A] leading-tight">
              {getItemPriceLabel(Number(item.price), item.variants)}
            </p>
            {item.original_price && Number(item.original_price) > Number(item.price) && (
              <p className="text-[11px] text-[#6B5E62] line-through leading-tight">
                {formatRs(item.original_price)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAction}
            className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              hasVariants
                ? "bg-[#FBF2EE] border border-[#4A1525]/30 text-[#4A1525] hover:bg-[#4A1525] hover:text-white"
                : "bg-[#4A1525] text-white hover:bg-[#380E1B]"
            }`}
          >
            {hasVariants ? (
              <>
                <Layers className="w-3 h-3" />
                Choose
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
