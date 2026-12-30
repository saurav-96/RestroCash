"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Users, Star, Check } from "lucide-react";
import type { Room } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

export function RoomDetailClient({ room }: { room: Room }) {
  const { openBookingModal } = useMarketplace();
  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href={`/${room.business?.slug || "the-forest-cottage"}?tab=rooms`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A1525] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to {room.business?.name}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="rounded-3xl overflow-hidden border border-[#EBD8D0] bg-white aspect-[4/3]">
          <img src={room.image_url} alt={room.name} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-[#4A1525] text-white text-xs font-bold uppercase tracking-wider">
              {room.room_type}
            </span>
            {room.discount_label && (
              <span className="px-3 py-1 rounded-full bg-[#E11D48] text-white text-xs font-bold">
                {room.discount_label}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
            {room.name}
          </h1>

          <div className="flex items-center gap-3 text-sm text-[#6B5E62]">
            <span className="font-semibold text-[#4A1525]">{room.business?.name}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-4 h-4" /> Up to {room.capacity} guests
            </span>
            {room.business?.rating && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#1F171A]">
                  <Star className="w-4 h-4 fill-[#E89D7C] text-[#E89D7C]" />
                  {Number(room.business.rating).toFixed(1)}
                </span>
              </>
            )}
          </div>

          <p className="text-base text-[#6B5E62] leading-relaxed">{room.description}</p>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Room Amenities
            </p>
            <div className="grid grid-cols-2 gap-2">
              {room.amenities.map((a) => (
                <span key={a} className="inline-flex items-center gap-2 text-sm text-[#1F171A]">
                  <Check className="w-4 h-4 text-emerald-600" /> {a}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#EBD8D0]">
            <div>
              <p className="text-3xl font-bold text-[#4A1525]">
                {formatRs(room.price_per_night)}
              </p>
              <p className="text-xs text-[#6B5E62]">per night · {room.total_rooms} rooms available</p>
            </div>
            <button
              type="button"
              onClick={() => openBookingModal(room)}
              className="px-8 py-3.5 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] cursor-pointer"
            >
              Book This Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
