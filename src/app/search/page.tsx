"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search as SearchIcon, SlidersHorizontal } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { BusinessCard } from "@/components/marketplace/BusinessCard";
import { FoodCard } from "@/components/marketplace/FoodCard";
import { RoomCard } from "@/components/marketplace/RoomCard";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { Business, MenuItem, Room } from "@/lib/types";

type Group = "all" | "businesses" | "foodItems" | "products" | "rooms";

function SearchInner() {
  const sp = useSearchParams();
  const { city } = useMarketplace();
  const [query, setQuery] = useState(sp.get("q") || "");
  const [group, setGroup] = useState<Group>((sp.get("group") as Group) || "all");
  const [offersOnly, setOffersOnly] = useState(sp.get("offers") === "true");
  const [cityFilter, setCityFilter] = useState(sp.get("city") || city);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    businesses: Business[];
    foodItems: MenuItem[];
    products: MenuItem[];
    rooms: Room[];
  }>({ businesses: [], foodItems: [], products: [], rooms: [] });

  useEffect(() => {
    setCityFilter(sp.get("city") || city);
  }, [sp, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (cityFilter && cityFilter !== "All Cities") params.set("city", cityFilter);

    fetch(`/api/marketplace/search?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setData({
          businesses: json.businesses || [],
          foodItems: json.foodItems || [],
          products: json.products || [],
          rooms: json.rooms || [],
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, cityFilter]);

  const businesses = offersOnly ? data.businesses.filter((b) => b.has_offer) : data.businesses;
  const foodItems = offersOnly ? data.foodItems.filter((i) => Boolean(i.discount_label)) : data.foodItems;
  const products = offersOnly ? data.products.filter((i) => Boolean(i.discount_label)) : data.products;
  const rooms = offersOnly ? data.rooms.filter((r) => Boolean(r.discount_label)) : data.rooms;

  const tabs: { key: Group; label: string; count: number }[] = [
    { key: "all", label: "All Results", count: businesses.length + foodItems.length + products.length + rooms.length },
    { key: "businesses", label: "Businesses", count: businesses.length },
    { key: "foodItems", label: "Food", count: foodItems.length },
    { key: "products", label: "Shop Products", count: products.length },
    { key: "rooms", label: "Rooms & Stays", count: rooms.length },
  ];

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
      <div className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
          Search RestroCash
        </h1>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center bg-white border border-[#EBD8D0] rounded-full px-4 py-2 shadow-xs">
            <SearchIcon className="w-5 h-5 text-[#6B5E62] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search momos, thakali, coffee beans, cottages..."
              className="flex-1 px-3 py-1 text-sm text-[#1F171A] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOffersOnly((o) => !o)}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
              offersOnly
                ? "bg-[#E11D48] text-white border-[#E11D48]"
                : "bg-white text-[#1F171A] border-[#EBD8D0] hover:bg-[#FBF2EE]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Offers Only
          </button>

          <button
            type="button"
            onClick={() =>
              setCityFilter((c) => (c === "All Cities" ? city : "All Cities"))
            }
            className="px-5 py-2.5 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-sm font-semibold text-[#4A1525] cursor-pointer"
          >
            {cityFilter === "All Cities" ? "All Cities" : `City: ${cityFilter}`}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setGroup(t.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                group === t.key
                  ? "bg-[#4A1525] text-white"
                  : "bg-white border border-[#EBD8D0] text-[#6B5E62] hover:text-[#1F171A]"
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-stone-200/50 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {(group === "all" || group === "businesses") && businesses.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1F171A]">
                Businesses ({businesses.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {businesses.map((b) => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            </section>
          )}

          {(group === "all" || group === "foodItems") && foodItems.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1F171A]">
                Food &amp; Dishes ({foodItems.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {foodItems.map((i) => (
                  <FoodCard key={i.id} item={i} />
                ))}
              </div>
            </section>
          )}

          {(group === "all" || group === "products") && products.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1F171A]">
                Shop Products ({products.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {products.map((i) => (
                  <FoodCard key={i.id} item={i} />
                ))}
              </div>
            </section>
          )}

          {(group === "all" || group === "rooms") && rooms.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1F171A]">
                Rooms &amp; Stays ({rooms.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {rooms.map((r) => (
                  <RoomCard key={r.id} room={r} />
                ))}
              </div>
            </section>
          )}

          {businesses.length + foodItems.length + products.length + rooms.length === 0 && (
            <div className="rounded-3xl bg-white border border-[#EBD8D0] p-14 text-center space-y-2">
              <p className="font-display text-xl font-bold text-[#1F171A]">
                No matches found
              </p>
              <p className="text-sm text-[#6B5E62]">
                Try broadening your search keyword or switching to All Cities.
              </p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f8fafc] via-[#FCF7F5] to-[#f7ece7]">
      <Navbar />
      <Suspense fallback={<div className="flex-1 p-12 text-center text-sm text-[#6B5E62]">Loading search...</div>}>
        <SearchInner />
      </Suspense>
      <Footer />
    </div>
  );
}
