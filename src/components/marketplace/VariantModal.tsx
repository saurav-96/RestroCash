"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

export function VariantModal() {
  const { variantItem, closeVariantModal, addToCart } = useMarketplace();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedIdx(0);
    setQty(1);
  }, [variantItem]);

  if (!variantItem) return null;

  const variants = variantItem.variants || [];
  const chosen = variants[selectedIdx] || {
    label: "Standard",
    price: Number(variantItem.price),
  };

  function handleAdd() {
    if (!variantItem) return;
    addToCart(
      {
        businessId: variantItem.business_id,
        businessSlug: variantItem.business?.slug || "gems-cafe-shop",
        businessName: variantItem.business?.name || "RestroCash Partner",
        menuItemId: variantItem.id,
        itemType: variantItem.item_type,
        name: variantItem.name,
        imageUrl: variantItem.image_url,
        variantLabel: chosen.label,
        unitPrice: Number(chosen.price),
      },
      qty
    );
    closeVariantModal();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#FCF7F5] border border-[#EBD8D0] shadow-2xl overflow-hidden">
        <div className="relative h-44 bg-[#f4e8e3]">
          <img
            src={variantItem.image_url}
            alt={variantItem.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={closeVariantModal}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#1F171A] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1F171A]">
              {variantItem.name}
            </h3>
            <p className="text-xs text-[#6B5E62] mt-1">
              {variantItem.description || variantItem.business?.name}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Choose Option
            </p>
            <div className="grid grid-cols-1 gap-2">
              {variants.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl border text-sm font-medium transition-colors cursor-pointer ${
                    idx === selectedIdx
                      ? "bg-[#4A1525] text-white border-[#4A1525]"
                      : "bg-white text-[#1F171A] border-[#EBD8D0] hover:bg-[#FBF2EE]"
                  }`}
                >
                  <span>{v.label}</span>
                  <span className="font-bold">{formatRs(v.price)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="inline-flex items-center gap-2 bg-white border border-[#EBD8D0] rounded-full p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FBF2EE] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FBF2EE] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#E89D7C]" />
              Add · {formatRs(Number(chosen.price) * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
