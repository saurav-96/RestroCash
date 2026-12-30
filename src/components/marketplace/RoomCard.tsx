"use client";

import React from "react";
import Link from "next/link";
import { Users, Star, Heart, BedDouble } from "lucide-react";
import type { Room } from "@/lib/types";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";

interface RoomCardProps {
  room: Room;
}

export function RoomCard({ room }: RoomCardProps) {
  const { openBookingModal, isWishlisted, toggleWishlist } = useMarketplace();
  const businessSlug = room.business?.slug || "the-forest-cottage";
  const businessName = room.business?.name || "Partner Stay";
  const href = `/${businessSlug}/rooms/${room.id}`;
  const saved = isWishlisted("room", room.id);

  return (
    <div className="rc-card overflow-hidden flex flex-col h-full group">
      <div className="relative aspect-[16/10] bg-[#f4e8e3] overflow-hidden">
        <Link href={href} className="block w-full h-full">
          <img
            src={room.image_url}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4A1525]/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider">
            <BedDouble className="w-3 h-3 text-[#E89D7C]" />
            {room.room_type}
          </span>
          {room.discount_label && (
            <span className="px-2 py-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold">
              {room.discount_label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              itemType: "room",
              itemId: room.id,
              title: room.name,
              subtitle: businessName,
              imageUrl: room.image_url,
              price: Number(room.price_per_night),
              href,
            })
          }
          aria-label={`Save ${room.name}`}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
            saved
              ? "bg-[#E11D48] text-white"
              : "bg-white/90 text-[#1F171A] hover:bg-white"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
        </button>

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-medium">
          <Users className="w-3 h-3" />
          Up to {room.capacity} guests
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={href}
              className="font-semibold text-[#1F171A] hover:text-[#4A1525] truncate block"
            >
              {room.name}
            </Link>
            <Link
              href={`/${businessSlug}`}
              className="text-xs text-[#6B5E62] hover:text-[#4A1525] truncate block mt-0.5"
            >
              {businessName}
            </Link>
          </div>
          {room.business?.rating && (
            <span className="shrink-0 inline-flex items-center gap-0.5 text-xs font-bold text-[#1F171A]">
              <Star className="w-3 h-3 fill-[#E89D7C] text-[#E89D7C]" />
              {Number(room.business.rating).toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {room.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="px-2 py-0.5 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-[10px] font-medium text-[#6B5E62]"
            >
              {amenity}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-[#EBD8D0]/60">
          <div>
            <span className="text-base font-bold text-[#1F171A]">
              {formatRs(room.price_per_night)}
            </span>
            <span className="text-xs text-[#6B5E62]"> / night</span>
          </div>
          <button
            type="button"
            onClick={() => openBookingModal(room)}
            className="px-4 py-1.5 rounded-full bg-[#4A1525] text-white text-xs font-bold hover:bg-[#380E1B] transition-colors cursor-pointer"
          >
            Book
          </button>
        </div>
      </div>
    </div>
  );
}
