"use client";

import React, { useEffect, useState } from "react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs, formatTimeAgo } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function PosOrdersPage() {
  const { activeBusinessId } = usePos();
  const { toast } = useMarketplace();
  const [orders, setOrders] = useState<Order[]>([]);
  const [source, setSource] = useState("all");

  const load = () => {
    const q = new URLSearchParams();
    if (activeBusinessId) q.set("businessId", String(activeBusinessId));
    if (source !== "all") q.set("source", source);
    fetch(`/api/orders?${q.toString()}`)
      .then((r) => r.json())
      .then((j) => setOrders(j.data || []));
  };

  useEffect(load, [activeBusinessId, source]);

  async function patchOrder(id: number, body: Record<string, unknown>, msg: string) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast(msg);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Orders Management</h1>
          <p className="text-sm text-[#6B5E62]">Unified feed of marketplace orders and in-house POS tickets.</p>
        </div>
        <div className="flex gap-2">
          {["all", "pos", "marketplace"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSource(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                source === s ? "bg-[#4A1525] text-white" : "bg-white border border-[#EBD8D0]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-[#EBD8D0] overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FBF2EE] text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
            <tr>
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Items</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBD8D0]/60">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-[#FCF7F5]">
                <td className="px-4 py-3.5">
                  <p className="font-bold">{o.order_number}</p>
                  <p className="text-[11px] text-[#6B5E62] capitalize">
                    {o.order_source} · {o.order_type.replace("_", " ")} · {formatTimeAgo(o.created_at)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{o.customer_name}</p>
                  <p className="text-[11px] text-[#6B5E62]">{o.customer_phone}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#6B5E62]">
                  {(o.order_items || []).map((li) => `${li.quantity}× ${li.item_name}`).join(", ")}
                </td>
                <td className="px-4 py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#FBF2EE] text-[#4A1525]">
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-xs uppercase font-semibold">
                  {o.payment_method} · <span className={o.payment_status === "paid" ? "text-emerald-700" : "text-amber-700"}>{o.payment_status}</span>
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[#4A1525]">{formatRs(o.total_amount)}</td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex gap-1.5">
                    {o.status === "pending" && (
                      <button type="button" onClick={() => patchOrder(o.id, { status: "accepted", kot_status: "preparing" }, "Order accepted")} className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold cursor-pointer">
                        Accept
                      </button>
                    )}
                    {o.payment_status !== "paid" && o.status !== "cancelled" && (
                      <button type="button" onClick={() => patchOrder(o.id, { payment_status: "paid", status: "completed", kot_status: "served" }, "Order settled & completed")} className="px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[11px] font-bold cursor-pointer">
                        Settle
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
