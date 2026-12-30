"use client";

import React, { useEffect, useState } from "react";
import { BedDouble, CalendarClock } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs, formatShortDate } from "@/lib/format";
import type { RoomBooking, TableReservation } from "@/lib/types";

export default function PosBookingsPage() {
  const { toast } = useMarketplace();
  const [tab, setTab] = useState<"rooms" | "tables">("rooms");
  const [bookings, setBookings] = useState<RoomBooking[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);

  const load = () => {
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/reservations").then((r) => r.json()),
    ]).then(([b, r]) => {
      setBookings(b.data || []);
      setReservations(r.data || []);
    });
  };

  useEffect(load, []);

  async function updateBooking(id: number, status: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Booking marked ${status.replace("_", " ")}`);
      load();
    }
  }

  async function updateReservation(id: number, status: string) {
    const res = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Reservation marked ${status}`);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Room Bookings &amp; Table Reservations</h1>
        <p className="text-sm text-[#6B5E62]">Confirm check-ins, seat dining guests, or cancel bookings.</p>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={() => setTab("rooms")} className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${tab === "rooms" ? "bg-[#4A1525] text-white" : "bg-white border border-[#EBD8D0]"}`}>
          <BedDouble className="w-3.5 h-3.5" /> Room Bookings ({bookings.length})
        </button>
        <button type="button" onClick={() => setTab("tables")} className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${tab === "tables" ? "bg-[#4A1525] text-white" : "bg-white border border-[#EBD8D0]"}`}>
          <CalendarClock className="w-3.5 h-3.5" /> Table Reservations ({reservations.length})
        </button>
      </div>

      {tab === "rooms" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <div key={b.id} className="rc-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold">{b.booking_code} · {b.guest_name}</p>
                  <p className="text-xs text-[#6B5E62]">{b.business?.name} — {b.room?.name}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FBF2EE] text-[#4A1525] text-[10px] font-bold uppercase">
                  {b.status.replace("_", " ")}
                </span>
              </div>
              <p className="text-xs text-[#6B5E62]">
                {formatShortDate(b.check_in)} → {formatShortDate(b.check_out)} ({b.nights}n, {b.guests_count} guests) · <strong>{formatRs(b.total_amount)}</strong>
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EBD8D0]/60">
                {(["confirmed", "checked_in", "checked_out", "cancelled"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => updateBooking(b.id, s)} className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer ${b.status === s ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] hover:bg-[#f2e2dc]"}`}>
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reservations.map((r) => (
            <div key={r.id} className="rc-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold">{r.guest_name}</p>
                  <p className="text-xs text-[#6B5E62]">{r.business?.name} · {r.guest_phone}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FBF2EE] text-[#4A1525] text-[10px] font-bold uppercase">
                  {r.status}
                </span>
              </div>
              <p className="text-xs text-[#6B5E62]">
                {r.party_size} guests · {formatShortDate(r.reservation_date)} at {r.reservation_time}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EBD8D0]/60">
                {(["confirmed", "seated", "cancelled"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => updateReservation(r.id, s)} className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer ${r.status === s ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] hover:bg-[#f2e2dc]"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
