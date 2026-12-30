"use client";

import React, { useEffect, useState } from "react";
import { ClipboardList, BedDouble, CalendarClock } from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { formatRs, formatShortDate, formatTimeAgo } from "@/lib/format";
import type { Order, RoomBooking, TableReservation } from "@/lib/types";

export default function OrdersPage() {
  const [tab, setTab] = useState<"orders" | "bookings" | "reservations">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/reservations").then((r) => r.json()),
    ])
      .then(([o, b, r]) => {
        setOrders(o.data || []);
        setBookings(b.data || []);
        setReservations(r.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const badgeClass = (status: string) => {
    if (["completed", "served", "confirmed", "checked_in", "paid"].includes(status))
      return "bg-emerald-100 text-emerald-800";
    if (["preparing", "accepted", "ready"].includes(status))
      return "bg-amber-100 text-amber-800";
    if (["cancelled"].includes(status))
      return "bg-rose-100 text-rose-800";
    return "bg-stone-100 text-stone-700";
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
            Orders, Stays &amp; Table Reservations
          </h1>
          <p className="text-sm text-[#6B5E62] mt-1">
            Live status pulled straight from Supabase.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
              tab === "orders" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" /> Food &amp; Shop Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
              tab === "bookings" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
            }`}
          >
            <BedDouble className="w-3.5 h-3.5" /> Room Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("reservations")}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
              tab === "reservations" ? "bg-[#4A1525] text-white" : "bg-[#FBF2EE] border border-[#EBD8D0]"
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" /> Table Reservations ({reservations.length})
          </button>
        </div>

        {loading ? (
          <div className="h-48 rounded-3xl bg-stone-200/50 animate-pulse" />
        ) : tab === "orders" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((o) => (
              <div key={o.id} className="rc-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1F171A]">{o.order_number}</p>
                    <p className="text-xs text-[#6B5E62]">
                      {o.business?.name} · {o.order_type.replace("_", " ")} · {formatTimeAgo(o.created_at)}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${badgeClass(o.status)}`}>
                    {o.status}
                  </span>
                </div>
                <div className="text-xs text-[#6B5E62] space-y-1 border-t border-[#EBD8D0]/60 pt-2">
                  {(o.order_items || []).map((li, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {li.quantity}× {li.item_name}
                        {li.variant_label ? ` (${li.variant_label})` : ""}
                      </span>
                      <span className="font-semibold text-[#1F171A]">{formatRs(li.line_total)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EBD8D0]/60 text-sm">
                  <span className="text-xs text-[#6B5E62] uppercase font-semibold">
                    {o.payment_method} · {o.payment_status}
                  </span>
                  <span className="font-bold text-[#4A1525]">{formatRs(o.total_amount)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : tab === "bookings" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div key={b.id} className="rc-card p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1F171A]">{b.booking_code}</p>
                    <p className="text-xs text-[#6B5E62]">{b.business?.name} · {b.room?.name}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${badgeClass(b.status)}`}>
                    {b.status.replace("_", " ")}
                  </span>
                </div>
                <p className="text-sm text-[#1F171A]">
                  <strong>{b.guest_name}</strong> ({b.guest_phone}) · {b.guests_count} guests
                </p>
                <p className="text-xs text-[#6B5E62]">
                  {formatShortDate(b.check_in)} → {formatShortDate(b.check_out)} ({b.nights} night{b.nights > 1 ? "s" : ""})
                </p>
                <p className="text-base font-bold text-[#4A1525] pt-1">{formatRs(b.total_amount)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reservations.map((r) => (
              <div key={r.id} className="rc-card p-5 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-[#1F171A]">{r.guest_name}</p>
                    <p className="text-xs text-[#6B5E62]">{r.business?.name}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${badgeClass(r.status)}`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-sm text-[#1F171A]">
                  {r.party_size} guests · {formatShortDate(r.reservation_date)} at {r.reservation_time}
                </p>
                {r.notes && <p className="text-xs text-[#6B5E62] italic">&ldquo;{r.notes}&rdquo;</p>}
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
