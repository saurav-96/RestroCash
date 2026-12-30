"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  Flame,
  ArrowUpRight,
  Utensils,
  BedDouble,
  ShoppingBag,
  Tag,
  MapPin,
  Store,
  ChevronRight,
} from "lucide-react";
import type { Business, MenuItem, Room } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";
import { BusinessCard } from "@/components/marketplace/BusinessCard";
import { FoodCard } from "@/components/marketplace/FoodCard";
import { RoomCard } from "@/components/marketplace/RoomCard";

interface HomeClientProps {
  initialBusinesses: Business[];
  initialItems: MenuItem[];
  initialRooms: Room[];
}

type SortKey = "all" | "top_rated" | "popular" | "offers" | "open_now";
type GroupTab = "recommended" | "featured" | "all";

export function HomeClient({
  initialBusinesses,
  initialItems,
  initialRooms,
}: HomeClientProps) {
  const router = useRouter();
  const { city } = useMarketplace();
  const [heroMode, setHeroMode] = useState<"food" | "stay">("food");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("all");
  const [bizType, setBizType] = useState<string>("all");
  const [groupTab, setGroupTab] = useState<GroupTab>("recommended");

  const activeCity = city === "All Cities" ? null : city;

  const cityBusinesses = useMemo(() => {
    if (!activeCity) return initialBusinesses;
    const filtered = initialBusinesses.filter(
      (b) => b.city.toLowerCase() === activeCity.toLowerCase()
    );
    return filtered.length > 0 ? filtered : initialBusinesses;
  }, [initialBusinesses, activeCity]);

  const featuredBusinesses = useMemo(
    () => cityBusinesses.filter((b) => b.is_featured_partner),
    [cityBusinesses]
  );

  const cityItems = useMemo(() => {
    if (!activeCity) return initialItems;
    const filtered = initialItems.filter(
      (i) => i.business?.city?.toLowerCase() === activeCity.toLowerCase()
    );
    return filtered.length > 0 ? filtered : initialItems;
  }, [initialItems, activeCity]);

  const sponsoredDishes = useMemo(
    () => cityItems.filter((i) => i.is_sponsored && i.item_type === "food"),
    [cityItems]
  );

  const popularFood = useMemo(
    () => cityItems.filter((i) => i.item_type === "food").slice(0, 12),
    [cityItems]
  );

  const shopBusinesses = useMemo(
    () =>
      initialBusinesses.filter(
        (b) => b.capabilities?.products || b.business_type_slug === "shop"
      ),
    [initialBusinesses]
  );

  const offers = useMemo(
    () => cityItems.filter((i) => Boolean(i.discount_label)),
    [cityItems]
  );

  const featuredRooms = useMemo(() => {
    if (!activeCity) return initialRooms;
    const filtered = initialRooms.filter(
      (r) => r.business?.city?.toLowerCase() === activeCity.toLowerCase()
    );
    return filtered.length > 0 ? filtered : initialRooms;
  }, [initialRooms, activeCity]);

  const typeCounts = useMemo(() => {
    const counts = { all: cityBusinesses.length, "hotel-restaurant": 0, restaurant: 0, shop: 0, business: 0 };
    for (const b of cityBusinesses) {
      counts[b.business_type_slug] = (counts[b.business_type_slug] || 0) + 1;
    }
    return counts;
  }, [cityBusinesses]);

  const filteredBusinesses = useMemo(() => {
    let list = [...cityBusinesses];
    if (bizType !== "all") list = list.filter((b) => b.business_type_slug === bizType);
    if (groupTab === "featured") list = list.filter((b) => b.is_featured_partner);
    if (groupTab === "recommended") list = list.filter((b) => Number(b.rating) >= 4.6);
    if (sortBy === "offers") list = list.filter((b) => b.has_offer);
    if (sortBy === "open_now") list = list.filter((b) => b.is_open_now);
    if (sortBy === "top_rated") list.sort((a, b) => Number(b.rating) - Number(a.rating));
    if (sortBy === "popular") list.sort((a, b) => Number(b.review_count) - Number(a.review_count));
    return list;
  }, [cityBusinesses, bizType, groupTab, sortBy]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    params.set("group", heroMode === "stay" ? "rooms" : "all");
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div className="space-y-16">
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-[#380E1B] via-[#4A1525] to-[#631e33] text-white overflow-hidden">
        {/* Subtle decorative glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E89D7C]/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-10 w-80 h-80 rounded-full bg-[#E11D48]/15 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 pt-14 pb-24 sm:pt-20 sm:pb-28 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold tracking-[0.22em] uppercase text-[#f7dfd5] mb-6 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#E89D7C]" />
            EAT · STAY · SHOP
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] max-w-4xl mx-auto">
            Discover Great Food &amp; Cozy Stays{" "}
            <span className="text-[#E89D7C]">Near You</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#f2ded6]/85 max-w-2xl mx-auto leading-relaxed">
            Find restaurants, food, hotels, rooms and exclusive local offers in
            one place — plus a live merchant POS suite behind the scenes.
          </p>

          {/* Toggle Pills: Food | Stay */}
          <div className="mt-8 inline-flex items-center gap-1 p-1 rounded-full bg-black/25 border border-white/15 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setHeroMode("food")}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                heroMode === "food"
                  ? "bg-[#FCF7F5] text-[#4A1525] shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              Food
            </button>
            <button
              type="button"
              onClick={() => setHeroMode("stay")}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                heroMode === "stay"
                  ? "bg-[#FCF7F5] text-[#4A1525] shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" />
              Stay
            </button>
          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="mt-5 max-w-2xl mx-auto flex items-center bg-[#FCF7F5] rounded-full p-1.5 shadow-2xl border border-white/40"
          >
            <Search className="w-5 h-5 text-[#6B5E62] ml-4 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                heroMode === "stay"
                  ? "Search hotels, cottages, deluxe rooms..."
                  : "Search food, restaurant, hotel or room..."
              }
              className="flex-1 bg-transparent px-3 py-2.5 text-sm sm:text-base text-[#1F171A] placeholder:text-[#6B5E62] focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="shrink-0 px-6 sm:px-7 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Quick-browse chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <span className="text-[#f2ded6]/70 mr-1">Browse:</span>
            <Link
              href="/#popular-food"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
            >
              <Utensils className="w-3.5 h-3.5 text-[#E89D7C]" /> Food
            </Link>
            <Link
              href="/rooms"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
            >
              <BedDouble className="w-3.5 h-3.5 text-[#E89D7C]" /> Stays
            </Link>
            <Link
              href="/#shop-products"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#E89D7C]" /> Shops
            </Link>
            <Link
              href="/#todays-offers"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
            >
              <Tag className="w-3.5 h-3.5 text-[#E89D7C]" /> Offers
            </Link>
            <Link
              href="/nearby"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E89D7C]" /> Nearby
            </Link>
          </div>
        </div>

        {/* Convex Curved Bottom Cutout */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-10 sm:h-14 fill-[#FCF7F5]"
        >
          <path d="M0,70 L0,35 Q720,-25 1440,35 L1440,70 Z" />
        </svg>
      </section>

      {/* FEATURED PARTNERS (SPONSORED) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4A1525] text-[#E89D7C] text-[10px] font-bold uppercase tracking-[0.18em] mb-2">
              <Flame className="w-3 h-3" />
              Sponsored
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Featured Partners
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1 max-w-2xl">
              Paid placements from partner businesses — featured restaurants and
              hotels, plus their sponsored dishes. Always labeled, never mixed
              with organic results.
            </p>
          </div>
          <Link
            href="/search?group=businesses"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525] hover:bg-[#4A1525] hover:text-white transition-colors"
          >
            View All <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Featured businesses row */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#1F171A] uppercase tracking-wider">
            Featured businesses
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredBusinesses.slice(0, 4).map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        </div>

        {/* Featured dishes row */}
        {sponsoredDishes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#1F171A] uppercase tracking-wider">
              Featured dishes
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {sponsoredDishes.slice(0, 5).map((item) => (
                <FoodCard key={item.id} item={item} showSponsoredBadge />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* POPULAR FOOD */}
      <section id="popular-food" className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1">
              Food
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Popular Food in {activeCity || "Nepal"}
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1">
              The most-ordered dishes from restaurants near you.
            </p>
          </div>
          <Link
            href="/search?group=foodItems"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525] hover:bg-[#4A1525] hover:text-white transition-colors"
          >
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {popularFood.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* EXPLORE BUSINESSES */}
      <section id="explore-businesses" className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1">
              Discover
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Explore Businesses
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1">
              Restaurants and hotels on the marketplace, closest to you first.
            </p>
          </div>
          <Link
            href="/search?group=businesses"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525] hover:bg-[#4A1525] hover:text-white transition-colors"
          >
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl bg-[#FBF2EE] border border-[#EBD8D0] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#6B5E62] mr-1">Sort by:</span>
            {(
              [
                ["all", "All"],
                ["top_rated", "Top Rated"],
                ["popular", "Popular"],
                ["offers", "Offers"],
                ["open_now", "Open Now"],
              ] as [SortKey, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  sortBy === k
                    ? "bg-[#4A1525] text-white"
                    : "bg-white border border-[#EBD8D0] text-[#1F171A] hover:border-[#4A1525]/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EBD8D0]/60">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#6B5E62] mr-1">Type:</span>
              {[
                { k: "all", label: `All types (${typeCounts.all})` },
                { k: "hotel-restaurant", label: `Hotel & Restaurant (${typeCounts["hotel-restaurant"]})` },
                { k: "restaurant", label: `Restaurant (${typeCounts.restaurant})` },
                { k: "shop", label: `Shop (${typeCounts.shop})` },
              ].map((t) => (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setBizType(t.k)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    bizType === t.k
                      ? "bg-[#1F171A] text-white"
                      : "bg-white/80 border border-[#EBD8D0] text-[#6B5E62] hover:text-[#1F171A]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-semibold text-[#6B5E62]">
              Showing {filteredBusinesses.length} of {cityBusinesses.length} businesses
            </span>
          </div>

          {/* Grouping Tabs */}
          <div className="flex flex-wrap gap-2 pt-2">
            {(
              [
                ["recommended", `Recommended near you`],
                ["featured", `Featured Partners (${featuredBusinesses.length})`],
                ["all", `All Businesses (${cityBusinesses.length})`],
              ] as [GroupTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setGroupTab(k)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  groupTab === k
                    ? "bg-[#4A1525]/10 text-[#4A1525] border border-[#4A1525]/30"
                    : "text-[#6B5E62] hover:text-[#1F171A]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredBusinesses.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
        {filteredBusinesses.length === 0 && (
          <div className="rounded-2xl bg-white border border-[#EBD8D0] p-10 text-center text-sm text-[#6B5E62]">
            No businesses match these filters. Try resetting to &ldquo;All Businesses&rdquo;.
          </div>
        )}
      </section>

      {/* SHOPS & PRODUCTS */}
      <section id="shop-products" className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1 inline-flex items-center gap-1">
              <Store className="w-3.5 h-3.5" /> Shop
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Shops &amp; Products
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1 max-w-2xl">
              Order everyday products from local shops — and from restaurants
              and hotels that run their own shop. Delivered or ready to pick up.
            </p>
          </div>
          <Link
            href="/search?group=products"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525] hover:bg-[#4A1525] hover:text-white transition-colors"
          >
            Browse Products <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {shopBusinesses.map((b) => (
            <BusinessCard
              key={b.id}
              business={b}
              hrefOverride={`/${b.slug}?tab=products`}
            />
          ))}
        </div>
      </section>

      {/* FEATURED STAYS */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1">
              Stay
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Featured Stays
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1">
              Individual rooms from hotels, resorts and stays near you — book a
              room in a few taps.
            </p>
          </div>
          <Link
            href="/rooms"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold text-[#4A1525] hover:bg-[#4A1525] hover:text-white transition-colors"
          >
            View All Rooms <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredRooms.slice(0, 4).map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </section>

      {/* TODAY'S OFFERS */}
      <section id="todays-offers" className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E11D48] mb-1">
              Deals
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F171A]">
              Today&apos;s Offers in {activeCity || "Nepal"}
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1">
              Nearby dishes and shop products with the highest discounts, ready
              to add to your order.
            </p>
          </div>
          <Link
            href="/search?offers=true"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-xs font-bold text-[#E11D48] hover:bg-[#E11D48] hover:text-white transition-colors"
          >
            View All Deals <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {offers.slice(0, 8).map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* MERCHANT POS CALLOUT BANNER */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#380E1B] to-[#521728] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#E89D7C] text-xs font-bold uppercase tracking-wider">
              For Restaurants, Cafes &amp; Hotels
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold">
              Run your entire hospitality business on RestroCash POS
            </h2>
            <p className="text-sm sm:text-base text-[#f2ded6]/85">
              Smart dine-in billing, live floor tables, Kitchen Order Tickets
              (KOT), online marketplace order sync, room bookings, inventory
              alerts, and real-time sales reports — all connected to Supabase.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/pos"
              className="px-6 py-3 rounded-full bg-[#E89D7C] text-[#380E1B] text-sm font-bold hover:bg-[#f0b093] transition-colors inline-flex items-center gap-1.5"
            >
              Launch Live Demo POS <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-3 rounded-full bg-white/10 border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              Partner Sign Up
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
