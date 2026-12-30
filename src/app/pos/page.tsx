"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ClipboardList,
  Grid3X3,
  ChefHat,
  AlertTriangle,
  Calculator,
  ArrowRight,
} from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { formatRs, formatTimeAgo } from "@/lib/format";
import type { DiningTable, InventoryItem, Order } from "@/lib/types";

export default function PosDashboardPage() {
  const { activeBusiness, activeBusinessId } = usePos();
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = activeBusinessId ? `?businessId=${activeBusinessId}` : "";
    Promise.all([
      fetch(`/api/orders${q}`).then((r) => r.json()),
      fetch(`/api/pos/tables${q}`).then((r) => r.json()),
      fetch(`/api/pos/inventory${q}`).then((r) => r.json()),
    ])
      .then(([o, t, inv]) => {
        setOrders(o.data || []);
        setTables(t.data || []);
        setInventory(inv.data || []);
      })
      .finally(() => setLoading(false));
  }, [activeBusinessId]);

  const totalSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount), 0);
  const activeOrders = orders.filter(
    (o) => !["completed", "cancelled"].includes(o.status)
  ).length;
  const occupiedTables = tables.filter((t) => t.status === "occupied" || t.status === "billing").length;
  const pendingKot = orders.filter(
    (o) => o.kot_status === "pending" || o.kot_status === "preparing"
  ).length;
  const lowStock = inventory.filter(
    (i) => Number(i.current_stock) <= Number(i.min_stock)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#4A1525]">
            Merchant Dashboard · Live Supabase Sync
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1F171A] mt-0.5">
            {activeBusiness?.name || "RestroCash POS"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/pos/terminal"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B]"
          >
            <Calculator className="w-4 h-4 text-[#E89D7C]" />
            Open Billing Terminal
          </Link>
          <Link
            href="/pos/kot"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#EBD8D0] text-sm font-semibold hover:bg-[#FBF2EE]"
          >
            <ChefHat className="w-4 h-4 text-[#4A1525]" />
            Kitchen Display
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rc-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Total Sales
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-[#1F171A]">
            {loading ? "—" : formatRs(totalSales)}
          </p>
          <p className="text-xs text-[#6B5E62]">{orders.length} total orders</p>
        </div>

        <div className="rc-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Active Orders
            </span>
            <ClipboardList className="w-5 h-5 text-[#4A1525]" />
          </div>
          <p className="text-2xl font-bold text-[#1F171A]">
            {loading ? "—" : activeOrders}
          </p>
          <p className="text-xs text-[#6B5E62]">In progress / unpaid</p>
        </div>

        <div className="rc-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Tables Occupied
            </span>
            <Grid3X3 className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-[#1F171A]">
            {loading ? "—" : `${occupiedTables} / ${tables.length}`}
          </p>
          <p className="text-xs text-[#6B5E62]">Floor occupancy</p>
        </div>

        <div className="rc-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              Pending KOTs
            </span>
            <ChefHat className="w-5 h-5 text-[#E11D48]" />
          </div>
          <p className="text-2xl font-bold text-[#1F171A]">
            {loading ? "—" : pendingKot}
          </p>
          <p className="text-xs text-[#6B5E62]">Awaiting kitchen prep</p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-900">
              <strong>{lowStock.length} low-stock item{lowStock.length > 1 ? "s" : ""}:</strong>{" "}
              {lowStock.map((i) => `${i.name} (${i.current_stock} ${i.unit})`).join(", ")}
            </p>
          </div>
          <Link
            href="/pos/inventory"
            className="text-xs font-bold text-amber-900 hover:underline shrink-0"
          >
            Restock Now →
          </Link>
        </div>
      )}

      {/* Recent Orders */}
      <div className="rounded-3xl bg-white border border-[#EBD8D0] overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-[#EBD8D0]">
          <h2 className="font-display text-xl font-bold">Recent Orders</h2>
          <Link
            href="/pos/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#4A1525] hover:underline"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FBF2EE] text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
              <tr>
                <th className="px-5 py-3 text-left">Order</th>
                <th className="px-5 py-3 text-left">Source / Type</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBD8D0]/60">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-[#FCF7F5]">
                  <td className="px-5 py-3.5">
                    <p className="font-bold">{o.order_number}</p>
                    <p className="text-[11px] text-[#6B5E62]">{formatTimeAgo(o.created_at)}</p>
                  </td>
                  <td className="px-5 py-3.5 capitalize text-xs">
                    {o.order_source} · {o.order_type.replace("_", " ")}
                    {o.table?.table_number ? ` (${o.table.table_number})` : ""}
                  </td>
                  <td className="px-5 py-3.5">{o.customer_name}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#FBF2EE] text-[#4A1525]">
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-[#4A1525]">
                    {formatRs(o.total_amount)}
                  </td>
                </tr>
              ))}
              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#6B5E62]">
                    No orders yet for this business. Open the POS Terminal to create one!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
