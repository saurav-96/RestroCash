"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Minus, ShoppingBag, Star } from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

export function ItemDetailClient({ item }: { item: MenuItem }) {
  const { addToCart } = useMarketplace();
  const variants = item.variants || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const chosenPrice =
    variants.length > 0 ? Number(variants[selectedIdx].price) : Number(item.price);
  const chosenLabel = variants.length > 0 ? variants[selectedIdx].label : "";

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href={`/${item.business?.slug || "gems-cafe"}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A1525] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to {item.business?.name}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="rounded-3xl overflow-hidden border border-[#EBD8D0] bg-white aspect-square">
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525]">
              {item.category}
            </span>
            {item.discount_label && (
              <span className="px-3 py-1 rounded-full bg-[#E11D48] text-white text-xs font-bold">
                {item.discount_label}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
            {item.name}
          </h1>

          <div className="flex items-center gap-3 text-sm text-[#6B5E62]">
            <Link href={`/${item.business?.slug}`} className="font-semibold text-[#4A1525] hover:underline">
              {item.business?.name}
            </Link>
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#1F171A]">
              <Star className="w-4 h-4 fill-[#E89D7C] text-[#E89D7C]" />
              {Number(item.rating).toFixed(1)}
            </span>
            <span>•</span>
            <span>{item.order_count} orders</span>
          </div>

          <p className="text-base text-[#6B5E62] leading-relaxed">{item.description}</p>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#4A1525]">{formatRs(chosenPrice)}</span>
            {item.original_price && Number(item.original_price) > chosenPrice && (
              <span className="text-lg text-[#6B5E62] line-through">
                {formatRs(item.original_price)}
              </span>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
                Choose Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v, idx) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border cursor-pointer ${
                      idx === selectedIdx
                        ? "bg-[#4A1525] text-white border-[#4A1525]"
                        : "bg-white border-[#EBD8D0] text-[#1F171A]"
                    }`}
                  >
                    {v.label} · {formatRs(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-2">
            <div className="inline-flex items-center gap-2 bg-white border border-[#EBD8D0] rounded-full p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#FBF2EE] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#FBF2EE] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(
                  {
                    businessId: item.business_id,
                    businessSlug: item.business?.slug || "gems-cafe",
                    businessName: item.business?.name || "Partner",
                    menuItemId: item.id,
                    itemType: item.item_type,
                    name: item.name,
                    imageUrl: item.image_url,
                    variantLabel: chosenLabel,
                    unitPrice: chosenPrice,
                  },
                  qty
                )
              }
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#E89D7C]" />
              Add to Cart · {formatRs(chosenPrice * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
