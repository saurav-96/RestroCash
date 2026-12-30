"use client";

import React, { useEffect, useState } from "react";
import { BedDouble, Users } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { RoomCard } from "@/components/marketplace/RoomCard";
import type { Room } from "@/lib/types";

export default function RoomsDirectoryPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [guests, setGuests] = useState(0);
  const [city, setCity] = useState("All Cities");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (guests > 0) params.set("guests", String(guests));
    if (city !== "All Cities") params.set("city", city);
    fetch(`/api/marketplace/rooms?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => setRooms(json.data || []))
      .finally(() => setLoading(false));
  }, [guests, city]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#4A1525] mb-1">
              <BedDouble className="w-3.5 h-3.5" /> Hotels, Cottages &amp; Suites
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
              Book Your Next Stay
            </h1>
            <p className="text-sm text-[#6B5E62] mt-1">
              Handpicked rooms from eco-cottages, boutique stays, and lakeside hotels.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["All Cities", "Butwal", "Pokhara"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                  city === c
                    ? "bg-[#4A1525] text-white"
                    : "bg-[#FBF2EE] border border-[#EBD8D0] text-[#1F171A]"
                }`}
              >
                {c}
              </button>
            ))}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EBD8D0] text-xs font-semibold">
              <Users className="w-3.5 h-3.5 text-[#4A1525]" />
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value={0}>Any guests</option>
                <option value={2}>2+ guests</option>
                <option value={3}>3+ guests</option>
                <option value={4}>4+ guests</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-stone-200/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
