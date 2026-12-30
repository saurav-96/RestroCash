"use client";

import React from "react";
import { X, MapPin, Check } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";

export function LocationModal() {
  const { isLocationOpen, setIsLocationOpen, cities, city, setCity } =
    useMarketplace();

  if (!isLocationOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#FCF7F5] border border-[#EBD8D0] shadow-2xl overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-[#EBD8D0]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1F171A]">
              Choose your city
            </h2>
            <p className="text-xs text-[#6B5E62] mt-0.5">
              See nearby restaurants, rooms, shops &amp; offers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsLocationOpen(false)}
            className="w-8 h-8 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center text-[#1F171A] hover:bg-[#f2e2dc] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => setCity("All Cities")}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-colors cursor-pointer ${
              city === "All Cities"
                ? "bg-[#4A1525] text-white border-[#4A1525]"
                : "bg-white border-[#EBD8D0] text-[#1F171A] hover:bg-[#FBF2EE]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4" />
              <span className="font-semibold text-sm">All Cities in Nepal</span>
            </span>
            {city === "All Cities" && <Check className="w-4 h-4 text-[#E89D7C]" />}
          </button>

          {cities.map((c) => {
            const active = c.name.toLowerCase() === city.toLowerCase();
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCity(c.name)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#4A1525] text-white border-[#4A1525]"
                    : "bg-white border-[#EBD8D0] text-[#1F171A] hover:bg-[#FBF2EE]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <MapPin
                    className={`w-4 h-4 ${
                      active ? "text-[#E89D7C]" : "text-[#4A1525]"
                    }`}
                  />
                  <span>
                    <span className="block font-semibold text-sm">{c.name}</span>
                    <span
                      className={`text-xs ${
                        active ? "text-white/75" : "text-[#6B5E62]"
                      }`}
                    >
                      {typeof c.count === "number"
                        ? `${c.count} partner${c.count === 1 ? "" : "s"}`
                        : "Available now"}
                    </span>
                  </span>
                </span>
                {active && <Check className="w-4 h-4 text-[#E89D7C]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
