"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Users, CheckCircle2 } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";
import Link from "next/link";

function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function RoomBookingModal() {
  const { bookingRoom, closeBookingModal, toast, userName, userEmail } =
    useMarketplace();
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [checkIn, setCheckIn] = useState(todayPlus(1));
  const [checkOut, setCheckOut] = useState(todayPlus(2));
  const [guestsCount, setGuestsCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  useEffect(() => {
    if (bookingRoom) {
      setGuestName(userName || "");
      setGuestEmail(userEmail || "");
      setConfirmedCode(null);
      setGuestsCount(Math.min(2, bookingRoom.capacity));
    }
  }, [bookingRoom, userName, userEmail]);

  if (!bookingRoom) return null;

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000
    )
  );
  const totalAmount = nights * Number(bookingRoom.price_per_night);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingRoom) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: bookingRoom.business_id,
          room_id: bookingRoom.id,
          guest_name: guestName,
          guest_phone: guestPhone,
          guest_email: guestEmail,
          check_in: checkIn,
          check_out: checkOut,
          guests_count: guestsCount,
          special_requests: specialRequests,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Booking failed");
      setConfirmedCode(json.data.booking_code);
      toast(`Room booked! Code: ${json.data.booking_code}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Booking failed", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#FCF7F5] border border-[#EBD8D0] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="p-5 flex items-center justify-between border-b border-[#EBD8D0]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1F171A]">
              Book {bookingRoom.name}
            </h2>
            <p className="text-xs text-[#6B5E62] mt-0.5">
              {bookingRoom.business?.name} · {formatRs(bookingRoom.price_per_night)} / night
            </p>
          </div>
          <button
            type="button"
            onClick={closeBookingModal}
            className="w-8 h-8 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedCode ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-[#1F171A]">
              Reservation Confirmed!
            </h3>
            <p className="text-sm text-[#6B5E62]">
              Booking Reference:{" "}
              <span className="font-bold text-[#4A1525]">{confirmedCode}</span>
            </p>
            <div className="bg-white border border-[#EBD8D0] rounded-2xl p-4 text-sm text-left space-y-1">
              <p><span className="text-[#6B5E62]">Room:</span> <strong>{bookingRoom.name}</strong></p>
              <p><span className="text-[#6B5E62]">Dates:</span> <strong>{checkIn} → {checkOut} ({nights} night{nights > 1 ? "s" : ""})</strong></p>
              <p><span className="text-[#6B5E62]">Total:</span> <strong>{formatRs(totalAmount)}</strong></p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Link
                href="/orders"
                onClick={closeBookingModal}
                className="px-5 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold"
              >
                View Bookings
              </Link>
              <button
                type="button"
                onClick={closeBookingModal}
                className="px-5 py-2.5 rounded-full bg-white border border-[#EBD8D0] text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Check-in
                </label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Check-out
                </label>
                <input
                  type="date"
                  required
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] block mb-1">
                  Guest Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Saurav Sharma"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] block mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="9847000000"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] block mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#6B5E62] flex items-center gap-1 mb-1">
                  <Users className="w-3.5 h-3.5" /> Guests (max {bookingRoom.capacity})
                </label>
                <input
                  type="number"
                  min={1}
                  max={bookingRoom.capacity}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#6B5E62] block mb-1">
                Special Requests
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Late check-in, extra pillow, airport pickup..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
              />
            </div>

            <div className="rounded-2xl bg-[#FBF2EE] border border-[#EBD8D0] p-3.5 flex items-center justify-between">
              <div className="text-xs text-[#6B5E62]">
                {formatRs(bookingRoom.price_per_night)} × {nights} night
                {nights > 1 ? "s" : ""}
              </div>
              <div className="text-lg font-bold text-[#4A1525]">
                {formatRs(totalAmount)}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? "Confirming Booking..." : `Confirm Stay · ${formatRs(totalAmount)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
