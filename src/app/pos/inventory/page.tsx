"use client";

import React, { useEffect, useState } from "react";
import { Plus, Minus, AlertTriangle } from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";
import type { InventoryItem } from "@/lib/types";

export default function PosInventoryPage() {
  const { activeBusinessId } = usePos();
  const { toast } = useMarketplace();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [unit, setUnit] = useState("kg");
  const [stock, setStock] = useState("10");
  const [minStock, setMinStock] = useState("5");
  const [cost, setCost] = useState("200");

  const load = () => {
    const q = activeBusinessId ? `?businessId=${activeBusinessId}` : "";
    fetch(`/api/pos/inventory${q}`)
      .then((r) => r.json())
      .then((j) => setItems(j.data || []));
  };

  useEffect(load, [activeBusinessId]);

  async function adjust(item: InventoryItem, delta: number) {
    const next = Math.max(0, Number(item.current_stock) + delta);
    const res = await fetch(`/api/pos/inventory/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_stock: next }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, current_stock: next } : i)));
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!activeBusinessId) return;
    const res = await fetch("/api/pos/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_id: activeBusinessId,
        name,
        sku,
        unit,
        current_stock: Number(stock),
        min_stock: Number(minStock),
        unit_cost: Number(cost),
      }),
    });
    if (res.ok) {
      toast("Stock item added!");
      setName("");
      setSku("");
      setShowAdd(false);
      load();
    }
  }

  const lowCount = items.filter((i) => Number(i.current_stock) <= Number(i.min_stock)).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Inventory &amp; Stock</h1>
          <p className="text-sm text-[#6B5E62]">
            {lowCount > 0 ? `${lowCount} item(s) below minimum threshold.` : "All items stocked above minimum levels."}
          </p>
        </div>
        <button type="button" onClick={() => setShowAdd((s) => !s)} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer">
          <Plus className="w-4 h-4" /> Add Stock Item
        </button>
      </div>

      {showAdd && (
        <form onSubmit={addItem} className="rounded-3xl bg-white border border-[#EBD8D0] p-5 grid grid-cols-2 sm:grid-cols-6 gap-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ingredient name" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs sm:col-span-2" />
          <input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs" />
          <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs" />
          <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs" />
          <button type="submit" className="py-2 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer">Save</button>
          <input type="number" value={minStock} onChange={(e) => setMinStock(e.target.value)} placeholder="Min alert" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs" />
          <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Unit cost (Rs.)" className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs" />
        </form>
      )}

      <div className="rounded-3xl bg-white border border-[#EBD8D0] overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FBF2EE] text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
            <tr>
              <th className="px-4 py-3 text-left">Item</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-left">Supplier</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBD8D0]/60">
            {items.map((i) => {
              const low = Number(i.current_stock) <= Number(i.min_stock);
              return (
                <tr key={i.id} className={low ? "bg-amber-50/70" : "hover:bg-[#FCF7F5]"}>
                  <td className="px-4 py-3 font-semibold">
                    {i.name}
                    {low && (
                      <span className="ml-2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> Low
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B5E62]">{i.sku}</td>
                  <td className="px-4 py-3 text-xs text-[#6B5E62]">{i.supplier || "—"}</td>
                  <td className="px-4 py-3 text-right text-xs">{formatRs(i.unit_cost)}</td>
                  <td className="px-4 py-3 text-center font-bold">
                    {i.current_stock} {i.unit}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => adjust(i, -1)} className="w-7 h-7 rounded-full bg-[#FBF2EE] flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => adjust(i, 1)} className="w-7 h-7 rounded-full bg-[#FBF2EE] flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => adjust(i, 10)} className="px-2.5 py-1 rounded-full bg-[#4A1525] text-white text-[10px] font-bold cursor-pointer">+10</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
