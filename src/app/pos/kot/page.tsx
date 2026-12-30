"use client";

import React, { useEffect, useState } from "react";
import { ChefHat, ArrowRight, RefreshCw } from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatTimeAgo } from "@/lib/format";
import type { Order } from "@/lib/types";

const COLUMNS: { key: Order["kot_status"]; label: string; next?: Order["kot_status"]; tone: string }[] = [
  { key: "pending", label: "Pending", next: "preparing", tone: "border-rose-300 bg-rose-50/50" },
  { key: "preparing", label: "Preparing", next: "ready", tone: "border-amber-300 bg-amber-50/50" },
  { key: "ready", label: "Ready to Serve", next: "served", tone: "border-emerald-300 bg-emerald-50/50" },
  { key: "served", label: "Served", tone: "border-stone-300 bg-stone-50/70" },
];

export default function PosKotPage() {
  const { activeBusinessId } = usePos();
  const { toast } = useMarketplace();
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => {
    const q = activeBusinessId ? `?businessId=${activeBusinessId}` : "";
    fetch(`/api/orders${q}`)
      .then((r) => r.json())
      .then((j) => setOrders(j.data || []));
  };

  useEffect(load, [activeBusinessId]);

  async function advance(orderId: number, kotStatus: Order["kot_status"]) {
    const statusMap: Record<Order["kot_status"], Order["status"]> = {
      pending: "pending",
      preparing: "preparing",
      ready: "ready",
      served: "served",
    };
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kot_status: kotStatus, status: statusMap[kotStatus] }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, kot_status: kotStatus, status: statusMap[kotStatus] } : o
        )
      );
      toast(`Ticket moved to ${kotStatus}`, "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <ChefHat className="w-7 h-7 text-[#4A1525]" /> Kitchen Order Tickets (KOT)
          </h1>
          <p className="text-sm text-[#6B5E62]">Advance live tickets from Pending → Preparing → Ready → Served.</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#EBD8D0] text-xs font-bold cursor-pointer hover:bg-[#FBF2EE]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.kot_status === col.key && o.status !== "cancelled");
          return (
            <div key={col.key} className={`rounded-3xl border-2 p-4 space-y-3 min-h-[340px] ${col.tone}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#1F171A]">{col.label}</h2>
                <span className="px-2 py-0.5 rounded-full bg-white text-xs font-bold">{colOrders.length}</span>
              </div>

              {colOrders.map((o) => (
                <div key={o.id} className="rounded-2xl bg-white border border-[#EBD8D0] p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm">{o.order_number}</p>
                      <p className="text-[11px] text-[#6B5E62]">
                        {o.table?.table_number ? `Table ${o.table.table_number}` : o.order_type.replace("_", " ")} · {formatTimeAgo(o.created_at)}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FBF2EE] text-[10px] font-bold uppercase text-[#4A1525]">
                      {o.order_source}
                    </span>
                  </div>

                  <ul className="space-y-1 text-xs border-y border-[#EBD8D0]/60 py-2">
                    {(o.order_items || []).map((li, i) => (
                      <li key={i} className="flex justify-between gap-2">
                        <span className="font-medium">
                          <strong>{li.quantity}×</strong> {li.item_name}
                          {li.variant_label ? ` (${li.variant_label})` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {o.notes && <p className="text-[11px] italic text-amber-800 bg-amber-50 px-2 py-1 rounded-lg">Note: {o.notes}</p>}

                  {col.next && (
                    <button
                      type="button"
                      onClick={() => advance(o.id, col.next!)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#4A1525] text-white text-xs font-bold hover:bg-[#380E1B] cursor-pointer"
                    >
                      Mark {col.next} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              {colOrders.length === 0 && (
                <p className="text-xs text-[#6B5E62] text-center py-8">Empty</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
