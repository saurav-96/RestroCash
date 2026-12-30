"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { formatRs } from "@/lib/format";
import type { Order, RoomBooking } from "@/lib/types";

export default function PosReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/bookings").then((r) => r.json()),
    ]).then(([o, b]) => {
      setOrders(o.data || []);
      setBookings(b.data || []);
    });
  }, []);

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((s, o) => s + Number(o.total_amount), 0);
    const posRev = valid.filter((o) => o.order_source === "pos").reduce((s, o) => s + Number(o.total_amount), 0);
    const mktRev = valid.filter((o) => o.order_source === "marketplace").reduce((s, o) => s + Number(o.total_amount), 0);
    const bookingRev = bookings.filter((b) => b.status !== "cancelled").reduce((s, b) => s + Number(b.total_amount), 0);

    const byPayment = new Map<string, number>();
    const topItems = new Map<string, { qty: number; rev: number }>();

    for (const o of valid) {
      byPayment.set(o.payment_method, (byPayment.get(o.payment_method) || 0) + Number(o.total_amount));
      for (const li of o.order_items || []) {
        const cur = topItems.get(li.item_name) || { qty: 0, rev: 0 };
        topItems.set(li.item_name, { qty: cur.qty + Number(li.quantity), rev: cur.rev + Number(li.line_total) });
      }
    }

    return {
      revenue,
      posRev,
      mktRev,
      bookingRev,
      payments: Array.from(byPayment.entries()).sort((a, b) => b[1] - a[1]),
      topItems: Array.from(topItems.entries()).sort((a, b) => b[1].rev - a[1].rev).slice(0, 6),
    };
  }, [orders, bookings]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-[#4A1525]" /> Sales &amp; Hospitality Reports
        </h1>
        <p className="text-sm text-[#6B5E62]">Live cross-channel performance calculated from Supabase orders and bookings.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rc-card p-5"><p className="text-xs font-bold uppercase text-[#6B5E62]">Combined F&amp;B Revenue</p><p className="text-2xl font-bold text-[#4A1525] mt-1">{formatRs(stats.revenue)}</p></div>
        <div className="rc-card p-5"><p className="text-xs font-bold uppercase text-[#6B5E62]">In-House POS Sales</p><p className="text-2xl font-bold text-[#1F171A] mt-1">{formatRs(stats.posRev)}</p></div>
        <div className="rc-card p-5"><p className="text-xs font-bold uppercase text-[#6B5E62]">Marketplace Orders</p><p className="text-2xl font-bold text-[#1F171A] mt-1">{formatRs(stats.mktRev)}</p></div>
        <div className="rc-card p-5"><p className="text-xs font-bold uppercase text-[#6B5E62]">Room Booking Value</p><p className="text-2xl font-bold text-emerald-700 mt-1">{formatRs(stats.bookingRev)}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-[#EBD8D0] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Revenue by Payment Method</h2>
          <div className="space-y-3">
            {stats.payments.map(([method, amount]) => {
              const pct = stats.revenue > 0 ? Math.round((amount / stats.revenue) * 100) : 0;
              return (
                <div key={method} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold uppercase">
                    <span>{method}</span>
                    <span>{formatRs(amount)} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#FBF2EE] overflow-hidden">
                    <div className="h-full rounded-full bg-[#4A1525]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#EBD8D0] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Top-Selling Dishes &amp; Products</h2>
          <div className="divide-y divide-[#EBD8D0]/60">
            {stats.topItems.map(([name, info]) => (
              <div key={name} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold">{name}</p>
                  <p className="text-xs text-[#6B5E62]">{info.qty} units sold</p>
                </div>
                <span className="font-bold text-[#4A1525]">{formatRs(info.rev)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
