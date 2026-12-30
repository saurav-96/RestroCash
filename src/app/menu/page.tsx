"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Utensils, Leaf, Search } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { FoodCard } from "@/components/marketplace/FoodCard";
import type { MenuItem } from "@/lib/types";

export default function MenuDirectoryPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/marketplace/food?itemType=food")
      .then((r) => r.json())
      .then((json) => setItems(json.data || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const item of items) set.add(item.category);
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (vegOnly && !item.is_veg) return false;
      if (q.trim()) {
        const needle = q.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(needle) ||
          item.category.toLowerCase().includes(needle) ||
          (item.business?.name || "").toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [items, category, vegOnly, q]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1">
              <Utensils className="w-3.5 h-3.5" /> Digital Menus
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
              Explore All Dishes &amp; Menus
            </h1>
            <p className="text-sm text-[#6B5E62] mt-1">
              Browse dishes from every partner kitchen on RestroCash.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white border border-[#EBD8D0] rounded-full px-3.5 py-2">
              <Search className="w-4 h-4 text-[#6B5E62]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter dishes..."
                className="px-2 text-sm focus:outline-none w-44"
              />
            </div>
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                vegOnly
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-[#1F171A] border-[#EBD8D0]"
              }`}
            >
              <Leaf className="w-3.5 h-3.5" /> Veg Only
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                category === c
                  ? "bg-[#4A1525] text-white"
                  : "bg-[#FBF2EE] border border-[#EBD8D0] text-[#1F171A]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-stone-200/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
