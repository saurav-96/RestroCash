"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scale, X, Star, ArrowUpRight } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

export function CompareDrawer() {
  const { compareList, toggleCompare, clearCompare } = useMarketplace();
  const [open, setOpen] = useState(false);

  if (compareList.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-5 left-5 z-40 no-print">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#1F171A] text-white text-sm font-semibold shadow-xl border border-white/10 hover:bg-[#4A1525] transition-colors cursor-pointer"
        >
          <Scale className="w-4 h-4 text-[#E89D7C]" />
          Compare ({compareList.length}/4)
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-w-4xl rounded-t-3xl sm:rounded-3xl bg-[#FCF7F5] border border-[#EBD8D0] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="p-5 flex items-center justify-between border-b border-[#EBD8D0]">
              <h2 className="font-display text-xl font-bold text-[#1F171A]">
                Side-by-Side Comparison
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearCompare();
                    setOpen(false);
                  }}
                  className="text-xs font-semibold text-[#E11D48] hover:underline px-2 cursor-pointer"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-x-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 min-w-[280px]">
                {compareList.map((entry) => (
                  <div
                    key={entry.key}
                    className="rounded-2xl bg-white border border-[#EBD8D0] overflow-hidden flex flex-col"
                  >
                    <div className="relative h-32 bg-[#f4e8e3]">
                      <img
                        src={entry.imageUrl}
                        alt={entry.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleCompare(entry)}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#4A1525]">
                          {entry.itemType}
                        </p>
                        <h3 className="font-semibold text-sm text-[#1F171A] truncate">
                          {entry.title}
                        </h3>
                        <p className="text-xs text-[#6B5E62] truncate">
                          {entry.subtitle}
                        </p>
                      </div>

                      <div className="space-y-1 text-xs border-t border-[#EBD8D0]/60 pt-2">
                        {typeof entry.rating === "number" && (
                          <div className="flex justify-between">
                            <span className="text-[#6B5E62]">Rating</span>
                            <span className="font-semibold inline-flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-[#E89D7C] text-[#E89D7C]" />
                              {entry.rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {typeof entry.price === "number" && (
                          <div className="flex justify-between">
                            <span className="text-[#6B5E62]">Price</span>
                            <span className="font-bold text-[#4A1525]">
                              {formatRs(entry.price)}
                            </span>
                          </div>
                        )}
                        {Object.entries(entry.meta).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2">
                            <span className="text-[#6B5E62]">{k}</span>
                            <span className="font-medium text-right truncate">
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>

                      <Link
                        href={entry.href}
                        onClick={() => setOpen(false)}
                        className="mt-auto inline-flex items-center justify-center gap-1 py-2 rounded-full bg-[#FBF2EE] text-[#4A1525] text-xs font-bold hover:bg-[#4A1525] hover:text-white transition-colors"
                      >
                        View details <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
