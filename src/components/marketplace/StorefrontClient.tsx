"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  Star,
  Globe,
  Utensils,
  ShoppingBag,
  BedDouble,
  CalendarClock,
  MessageSquare,
  CheckCircle2,
  Flame,
  Tag,
} from "lucide-react";
import type { Business, MenuItem, Review, Room } from "@/lib/types";
import { FoodCard } from "@/components/marketplace/FoodCard";
import { RoomCard } from "@/components/marketplace/RoomCard";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatShortDate } from "@/lib/format";

interface StorefrontClientProps {
  business: Business;
  foodItems: MenuItem[];
  products: MenuItem[];
  rooms: Room[];
  initialReviews: Review[];
  initialTab?: string;
}

export function StorefrontClient({
  business,
  foodItems,
  products,
  rooms,
  initialReviews,
  initialTab,
}: StorefrontClientProps) {
  const { toast, userName } = useMarketplace();
  const defaultTab =
    initialTab === "products" && products.length > 0
      ? "products"
      : initialTab === "rooms" && rooms.length > 0
      ? "rooms"
      : foodItems.length > 0
      ? "menu"
      : products.length > 0
      ? "products"
      : rooms.length > 0
      ? "rooms"
      : "reviews";

  const [tab, setTab] = useState(defaultTab);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  // Table reservation state
  const [resName, setResName] = useState(userName || "");
  const [resPhone, setResPhone] = useState("");
  const [resGuests, setResGuests] = useState(2);
  const [resDate, setResDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [resTime, setResTime] = useState("19:00");
  const [resNotes, setResNotes] = useState("");
  const [resDone, setResDone] = useState(false);

  // Review state
  const [revName, setRevName] = useState(userName || "");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_id: business.id,
        guest_name: resName,
        guest_phone: resPhone,
        party_size: resGuests,
        reservation_date: resDate,
        reservation_time: resTime,
        notes: resNotes,
      }),
    });
    if (res.ok) {
      setResDone(true);
      toast("Table reservation confirmed!");
    } else {
      toast("Could not save reservation", "error");
    }
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_id: business.id,
        author_name: revName,
        rating: revRating,
        comment: revComment,
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setReviews((prev) => [json.data, ...prev]);
      setRevComment("");
      toast("Thank you for your review!");
    } else {
      toast(json.error || "Could not post review", "error");
    }
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Cover Hero */}
      <div className="relative h-64 sm:h-80 bg-[#380E1B] overflow-hidden">
        <img
          src={business.cover_url || business.image_url}
          alt={business.name}
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#380E1B] via-[#380E1B]/40 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 max-w-[1380px] mx-auto px-4 sm:px-6 pb-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {business.is_featured_partner && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#4A1525] border border-[#E89D7C]/40 text-[#E89D7C] text-[10px] font-bold uppercase tracking-wider">
                  <Flame className="w-3 h-3" /> Featured Partner
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
                {business.business_type_label}
              </span>
              {business.has_offer && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E11D48] text-xs font-bold">
                  <Tag className="w-3 h-3" /> {business.offer_badge || "Offer"}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">{business.name}</h1>
            <p className="text-sm text-[#f2ded6]/90 max-w-2xl">{business.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-[#1F171A] text-sm font-bold">
              <Star className="w-4 h-4 fill-[#E89D7C] text-[#E89D7C]" />
              {Number(business.rating).toFixed(1)} ({business.review_count})
            </span>
            <Link
              href={`/pos?businessId=${business.id}`}
              className="px-4 py-1.5 rounded-full bg-[#E89D7C] text-[#380E1B] text-xs font-bold hover:bg-[#f0b093]"
            >
              Open POS →
            </Link>
          </div>
        </div>
      </div>

      {/* Info strip */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="rounded-2xl bg-white border border-[#EBD8D0] p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#6B5E62]">
          <span className="inline-flex items-center gap-1.5 text-[#1F171A] font-medium">
            <MapPin className="w-4 h-4 text-[#4A1525]" />
            {business.address}, {business.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#4A1525]" />
            {business.opening_hours}
          </span>
          {business.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-[#4A1525]" />
              {business.phone}
            </span>
          )}
          {business.site_url && (
            <a
              href={business.site_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4A1525] font-semibold hover:underline"
            >
              <Globe className="w-4 h-4" /> Website
            </a>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {foodItems.length > 0 && (
            <button
              type="button"
              onClick={() => setTab("menu")}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                tab === "menu" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" /> Menu ({foodItems.length})
            </button>
          )}
          {products.length > 0 && (
            <button
              type="button"
              onClick={() => setTab("products")}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                tab === "products" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Shop Products ({products.length})
            </button>
          )}
          {rooms.length > 0 && (
            <button
              type="button"
              onClick={() => setTab("rooms")}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                tab === "rooms" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" /> Rooms ({rooms.length})
            </button>
          )}
          {business.capabilities?.tableReservation && (
            <button
              type="button"
              onClick={() => setTab("reserve")}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                tab === "reserve" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" /> Book a Table
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
              tab === "reviews" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Reviews ({reviews.length})
          </button>
        </div>

        {/* Tab content */}
        {tab === "menu" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {foodItems.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {tab === "products" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {products.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {tab === "rooms" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}

        {tab === "reserve" && (
          <div className="max-w-lg rounded-3xl bg-white border border-[#EBD8D0] p-6 space-y-4">
            {resDone ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                <h3 className="font-display text-2xl font-bold">Table Reserved!</h3>
                <p className="text-sm text-[#6B5E62]">
                  We look forward to hosting {resGuests} guests on {resDate} at {resTime}.
                </p>
                <button
                  type="button"
                  onClick={() => setResDone(false)}
                  className="px-5 py-2 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer"
                >
                  Make another reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#1F171A]">
                  Reserve a Table at {business.name}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required value={resName} onChange={(e) => setResName(e.target.value)} placeholder="Your Name *" className="px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                  <input required value={resPhone} onChange={(e) => setResPhone(e.target.value)} placeholder="Phone Number *" className="px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input type="date" required value={resDate} onChange={(e) => setResDate(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                  <input type="time" required value={resTime} onChange={(e) => setResTime(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                  <input type="number" min={1} max={20} value={resGuests} onChange={(e) => setResGuests(Number(e.target.value))} className="px-3 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                </div>
                <textarea rows={2} value={resNotes} onChange={(e) => setResNotes(e.target.value)} placeholder="Seating preference or special occasion..." className="w-full px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
                <button type="submit" className="w-full py-3 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] cursor-pointer">
                  Confirm Reservation
                </button>
              </form>
            )}
          </div>
        )}

        {tab === "reviews" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="rc-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-sm text-[#1F171A]">{r.author_name}</p>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#4A1525]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#E89D7C] text-[#E89D7C]" />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-[#6B5E62]">{r.comment}</p>
                  <p className="text-[11px] text-[#6B5E62]/70">{formatShortDate(r.created_at)}</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <p className="text-sm text-[#6B5E62]">No reviews yet. Be the first!</p>
              )}
            </div>

            <form onSubmit={handleReview} className="rounded-3xl bg-white border border-[#EBD8D0] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold">Write a Review</h3>
              <input required value={revName} onChange={(e) => setRevName(e.target.value)} placeholder="Your Name *" className="w-full px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    className="cursor-pointer p-0.5"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        n <= revRating ? "fill-[#E89D7C] text-[#E89D7C]" : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea required rows={3} value={revComment} onChange={(e) => setRevComment(e.target.value)} placeholder="Share your experience..." className="w-full px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold cursor-pointer">
                Submit Review
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
