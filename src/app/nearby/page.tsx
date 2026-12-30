"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Compass } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { BusinessCard } from "@/components/marketplace/BusinessCard";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { Business } from "@/lib/types";

export default function NearbyPage() {
  const { city, cities, setIsLocationOpen } = useMarketplace();
  const [radiusKm, setRadiusKm] = useState(40);
  const [type, setType] = useState("all");
  const [items, setItems] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  const cityObj = cities.find((c) => c.name.toLowerCase() === city.toLowerCase());
  const lat = cityObj?.latitude ?? 27.7006;
  const lng = cityObj?.longitude ?? 83.4483;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      radiusKm: String(radiusKm),
    });
    if (type !== "all") params.set("type", type);

    fetch(`/api/marketplace/businesses?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => setItems(json.data || []))
      .finally(() => setLoading(false));
  }, [lat, lng, radiusKm, type]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#ecf8fb] via-[#f8ece7] to-[#f4d9d2]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-2">
              <Compass className="w-3.5 h-3.5" /> Nearby Discovery
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
              Closest spots around {city === "All Cities" ? "Butwal" : city}
            </h1>
            <p className="text-sm text-[#6B5E62] mt-1">
              Sorted by live Haversine distance from your selected city center.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsLocationOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold cursor-pointer self-start"
          >
            <MapPin className="w-4 h-4 text-[#E89D7C]" />
            Change City
          </button>
        </div>

        <div className="rounded-3xl bg-white/80 backdrop-blur-md border border-[#EBD8D0] p-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 min-w-[240px] flex-1 max-w-md">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[#6B5E62]">Search Radius</span>
              <span className="text-[#4A1525]">{radiusKm} km</span>
            </div>
            <input
              type="range"
              min={1}
              max={250}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-full accent-[#4A1525]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { k: "all", label: "All" },
              { k: "restaurant", label: "Restaurants" },
              { k: "hotel-restaurant", label: "Hotels & Cottages" },
              { k: "shop", label: "Shops" },
            ].map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setType(t.k)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  type === t.k
                    ? "bg-[#4A1525] text-white"
                    : "bg-[#FBF2EE] border border-[#EBD8D0] text-[#1F171A]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-stone-200/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
        {!loading && items.length === 0 && (
          <div className="rounded-3xl bg-white/80 border border-[#EBD8D0] p-12 text-center text-sm text-[#6B5E62]">
            No businesses within {radiusKm} km. Slide the radius wider to discover more cities.
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
