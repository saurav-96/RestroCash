"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export default function PosMenuPage() {
  const { activeBusinessId } = usePos();
  const { toast } = useMarketplace();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Main Course");
  const [itemType, setItemType] = useState<"food" | "product">("food");
  const [price, setPrice] = useState("250");
  const [discountLabel, setDiscountLabel] = useState("");
  const [isVeg, setIsVeg] = useState(false);

  const load = () => {
    if (!activeBusinessId) return;
    fetch(`/api/pos/menu?businessId=${activeBusinessId}`)
      .then((r) => r.json())
      .then((j) => setItems(j.data || []));
  };

  useEffect(load, [activeBusinessId]);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!activeBusinessId) return;
    const res = await fetch("/api/pos/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_id: activeBusinessId,
        name,
        category,
        item_type: itemType,
        price: Number(price),
        discount_label: discountLabel || null,
        is_veg: isVeg,
      }),
    });
    if (res.ok) {
      toast("Item added to catalog!");
      setName("");
      setDiscountLabel("");
      setShowAdd(false);
      load();
    }
  }

  async function toggleAvail(item: MenuItem) {
    const res = await fetch(`/api/pos/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_available: !item.is_available }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: !i.is_available } : i)));
      toast(item.is_available ? "Marked unavailable" : "Marked available", "info");
    }
  }

  async function deleteItem(id: number) {
    const res = await fetch(`/api/pos/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast("Item deleted", "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Menu &amp; Product Catalog</h1>
          <p className="text-sm text-[#6B5E62]">Changes sync instantly with the live RestroCash marketplace.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {showAdd && (
        <form onSubmit={addItem} className="rounded-3xl bg-white border border-[#EBD8D0] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Item name *" className="px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm lg:col-span-2" />
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
          <select value={itemType} onChange={(e) => setItemType(e.target.value as "food" | "product")} className="px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm">
            <option value="food">Food Dish</option>
            <option value="product">Shop Product</option>
          </select>
          <input required type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price (Rs.)" className="px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm" />
          <button type="submit" className="py-2.5 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer">
            Save Item
          </button>
          <input value={discountLabel} onChange={(e) => setDiscountLabel(e.target.value)} placeholder="Offer badge (e.g. 15% off)" className="px-3.5 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm sm:col-span-2" />
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={isVeg} onChange={(e) => setIsVeg(e.target.checked)} className="accent-emerald-700" />
            Vegetarian
          </label>
        </form>
      )}

      <div className="rounded-3xl bg-white border border-[#EBD8D0] overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FBF2EE] text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
            <tr>
              <th className="px-4 py-3 text-left">Item</th>
              <th className="px-4 py-3 text-left">Type / Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-left">Offer</th>
              <th className="px-4 py-3 text-center">Available</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBD8D0]/60">
            {items.map((i) => (
              <tr key={i.id} className="hover:bg-[#FCF7F5]">
                <td className="px-4 py-3 flex items-center gap-3">
                  <img src={i.image_url} alt={i.name} className="w-10 h-10 rounded-lg object-cover bg-[#f4e8e3]" />
                  <span className="font-semibold">{i.name}</span>
                </td>
                <td className="px-4 py-3 text-xs text-[#6B5E62] capitalize">{i.item_type} · {i.category}</td>
                <td className="px-4 py-3 text-right font-bold text-[#4A1525]">{formatRs(i.price)}</td>
                <td className="px-4 py-3 text-xs">{i.discount_label ? <span className="px-2 py-0.5 rounded-full bg-rose-100 text-[#E11D48] font-bold">{i.discount_label}</span> : "—"}</td>
                <td className="px-4 py-3 text-center">
                  <button type="button" onClick={() => toggleAvail(i)} className="cursor-pointer">
                    {i.is_available ? <ToggleRight className="w-6 h-6 text-emerald-600 inline" /> : <ToggleLeft className="w-6 h-6 text-stone-400 inline" />}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => deleteItem(i.id)} className="text-[#E11D48] p-1 hover:bg-rose-50 rounded-full cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
