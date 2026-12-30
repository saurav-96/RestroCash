"use client";

import React, { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Plus, Minus, Trash2, Printer, ChefHat, CheckCircle2, X } from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";
import type { DiningTable, MenuItem, Order } from "@/lib/types";

interface TicketItem {
  key: string;
  menu_item_id: number;
  item_name: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
}

function TerminalInner() {
  const sp = useSearchParams();
  const { activeBusiness, activeBusinessId } = usePos();
  const { toast } = useMarketplace();

  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [category, setCategory] = useState("All");
  const [q, setQ] = useState("");
  const [orderType, setOrderType] = useState<"dine_in" | "pickup" | "delivery">("dine_in");
  const [tableId, setTableId] = useState<string>(sp.get("tableId") || "");
  const [customerName, setCustomerName] = useState("Walk-in Guest");
  const [discountPct, setDiscountPct] = useState(0);
  const [applyVat, setApplyVat] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "esewa" | "khalti" | "fonepay" | "card">("cash");
  const [ticket, setTicket] = useState<TicketItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState<Order | null>(null);

  useEffect(() => {
    if (!activeBusinessId) return;
    Promise.all([
      fetch(`/api/pos/menu?businessId=${activeBusinessId}`).then((r) => r.json()),
      fetch(`/api/pos/tables?businessId=${activeBusinessId}`).then((r) => r.json()),
    ]).then(([m, t]) => {
      setMenu((m.data || []).filter((i: MenuItem) => i.is_available));
      setTables(t.data || []);
    });
  }, [activeBusinessId]);

  const categories = useMemo(() => {
    const s = new Set<string>(["All"]);
    menu.forEach((m) => s.add(m.category));
    return Array.from(s);
  }, [menu]);

  const filteredMenu = useMemo(
    () =>
      menu.filter((m) => {
        if (category !== "All" && m.category !== category) return false;
        if (q.trim() && !m.name.toLowerCase().includes(q.trim().toLowerCase())) return false;
        return true;
      }),
    [menu, category, q]
  );

  function addItem(item: MenuItem) {
    const firstVar = item.variants?.[0];
    const variantLabel = firstVar ? firstVar.label : "";
    const unitPrice = firstVar ? Number(firstVar.price) : Number(item.price);
    const key = `${item.id}:${variantLabel}`;
    setTicket((prev) => {
      const existing = prev.find((p) => p.key === key);
      if (existing) {
        return prev.map((p) => (p.key === key ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [
        ...prev,
        { key, menu_item_id: item.id, item_name: item.name, variant_label: variantLabel, unit_price: unitPrice, quantity: 1 },
      ];
    });
  }

  function updateQty(key: string, qty: number) {
    setTicket((prev) =>
      qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, quantity: qty } : p))
    );
  }

  const subtotal = ticket.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const discountAmount = Math.round(((subtotal * discountPct) / 100) * 100) / 100;
  const taxable = subtotal - discountAmount;
  const taxAmount = applyVat ? Math.round(taxable * 0.13 * 100) / 100 : 0;
  const totalAmount = Math.round((taxable + taxAmount) * 100) / 100;

  async function submitOrder(settleNow: boolean) {
    if (!activeBusinessId || ticket.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: activeBusinessId,
          order_source: "pos",
          order_type: orderType,
          table_id: orderType === "dine_in" && tableId ? Number(tableId) : null,
          customer_name: customerName || "Walk-in Guest",
          payment_method: paymentMethod,
          payment_status: settleNow ? "paid" : "unpaid",
          discount_amount: discountAmount,
          apply_tax: applyVat,
          items: ticket,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save order");
      toast(
        settleNow
          ? `Bill settled (${json.data.order_number})`
          : `KOT fired to kitchen (${json.data.order_number})`
      );
      setReceipt(json.data);
      setTicket([]);
      setDiscountPct(0);
    } catch (err) {
      toast(err instanceof Error ? err.message : "POS error", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Menu tiles */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold">POS Billing Terminal</h1>
          <div className="flex items-center gap-2 bg-white border border-[#EBD8D0] rounded-full px-3.5 py-2">
            <Search className="w-4 h-4 text-[#6B5E62]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Quick search item..."
              className="text-sm focus:outline-none w-44"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                category === c ? "bg-[#4A1525] text-white" : "bg-white border border-[#EBD8D0]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => addItem(item)}
              className="rc-card p-2.5 text-left flex flex-col gap-2 hover:border-[#4A1525] cursor-pointer"
            >
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full aspect-[4/3] object-cover rounded-xl bg-[#f4e8e3]"
              />
              <p className="text-xs font-bold text-[#1F171A] line-clamp-2 leading-snug">
                {item.name}
              </p>
              <p className="text-xs font-bold text-[#4A1525] mt-auto">
                {formatRs(item.variants?.[0]?.price ?? item.price)}
              </p>
            </button>
          ))}
          {filteredMenu.length === 0 && (
            <p className="col-span-full text-sm text-[#6B5E62] py-10 text-center">
              No items found. Add items from Menu &amp; Catalog.
            </p>
          )}
        </div>
      </div>

      {/* Right: Current ticket */}
      <div className="lg:col-span-5 xl:col-span-4 rounded-3xl bg-white border border-[#EBD8D0] p-5 space-y-4 sticky top-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Current Ticket</h2>
          <button
            type="button"
            onClick={() => setTicket([])}
            className="text-xs font-semibold text-[#E11D48] hover:underline cursor-pointer"
          >
            Clear
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-xs font-bold">
          {(["dine_in", "pickup", "delivery"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setOrderType(t)}
              className={`py-1.5 rounded-full capitalize cursor-pointer ${
                orderType === t ? "bg-[#4A1525] text-white" : "text-[#6B5E62]"
              }`}
            >
              {t.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Guest Name"
            className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs"
          />
          {orderType === "dine_in" && (
            <select
              value={tableId}
              onChange={(e) => setTableId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-xs"
            >
              <option value="">No table</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.table_number} ({t.floor_name})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="divide-y divide-[#EBD8D0]/60 max-h-60 overflow-y-auto border-y border-[#EBD8D0]/60 py-1">
          {ticket.map((item) => (
            <div key={item.key} className="py-2 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{item.item_name}</p>
                <p className="text-[#6B5E62]">
                  {formatRs(item.unit_price)}
                  {item.variant_label ? ` · ${item.variant_label}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => updateQty(item.key, item.quantity - 1)} className="w-6 h-6 rounded-full bg-[#FBF2EE] flex items-center justify-center cursor-pointer">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-5 text-center font-bold">{item.quantity}</span>
                <button type="button" onClick={() => updateQty(item.key, item.quantity + 1)} className="w-6 h-6 rounded-full bg-[#FBF2EE] flex items-center justify-center cursor-pointer">
                  <Plus className="w-3 h-3" />
                </button>
                <button type="button" onClick={() => updateQty(item.key, 0)} className="ml-1 text-[#E11D48] cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {ticket.length === 0 && (
            <p className="py-6 text-center text-xs text-[#6B5E62]">
              Tap items on the left to add them to this bill.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0]">
            <span>Disc %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="w-12 text-right font-bold bg-transparent focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] cursor-pointer">
            <input
              type="checkbox"
              checked={applyVat}
              onChange={(e) => setApplyVat(e.target.checked)}
              className="accent-[#4A1525]"
            />
            <span>13% VAT</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["cash", "esewa", "khalti", "fonepay", "card"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentMethod(m)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer ${
                paymentMethod === m
                  ? "bg-[#1F171A] text-white"
                  : "bg-[#FBF2EE] text-[#6B5E62]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="space-y-1 text-xs pt-2 border-t border-[#EBD8D0]">
          <div className="flex justify-between text-[#6B5E62]"><span>Subtotal</span><span>{formatRs(subtotal)}</span></div>
          {discountAmount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount ({discountPct}%)</span><span>-{formatRs(discountAmount)}</span></div>}
          {applyVat && <div className="flex justify-between text-[#6B5E62]"><span>VAT (13%)</span><span>{formatRs(taxAmount)}</span></div>}
          <div className="flex justify-between text-lg font-bold text-[#4A1525] pt-1"><span>Total</span><span>{formatRs(totalAmount)}</span></div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={saving || ticket.length === 0}
            onClick={() => submitOrder(false)}
            className="inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#FBF2EE] border border-[#4A1525]/30 text-[#4A1525] text-xs font-bold hover:bg-[#f2e2dc] disabled:opacity-50 cursor-pointer"
          >
            <ChefHat className="w-4 h-4" /> Fire KOT
          </button>
          <button
            type="button"
            disabled={saving || ticket.length === 0}
            onClick={() => submitOrder(true)}
            className="inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#4A1525] text-white text-xs font-bold hover:bg-[#380E1B] disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-[#E89D7C]" /> Settle Bill
          </button>
        </div>
      </div>

      {/* Printable Thermal Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl border border-[#EBD8D0] w-full max-w-sm p-6 space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex justify-between items-start no-print">
              <span className="font-sans font-bold text-sm text-[#4A1525]">Receipt Preview</span>
              <button type="button" onClick={() => setReceipt(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="text-center border-b border-dashed pb-3 space-y-1">
              <p className="text-base font-bold font-sans">{activeBusiness?.name || "RestroCash"}</p>
              <p className="text-[#6B5E62]">{activeBusiness?.address}</p>
              <p className="font-bold">Invoice: {receipt.order_number}</p>
              <p>{receipt.customer_name} · {receipt.order_type.replace("_", " ").toUpperCase()}</p>
            </div>
            <div className="space-y-1 border-b border-dashed pb-3">
              {(receipt.order_items || []).map((li, i) => (
                <div key={i} className="flex justify-between">
                  <span>{li.quantity}× {li.item_name}</span>
                  <span>{formatRs(li.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatRs(receipt.subtotal)}</span></div>
              {Number(receipt.discount_amount) > 0 && <div className="flex justify-between"><span>Discount</span><span>-{formatRs(receipt.discount_amount)}</span></div>}
              <div className="flex justify-between"><span>VAT (13%)</span><span>{formatRs(receipt.tax_amount)}</span></div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t"><span>TOTAL</span><span>{formatRs(receipt.total_amount)}</span></div>
              <p className="text-center text-[11px] pt-2 text-[#6B5E62]">
                Paid via {receipt.payment_method.toUpperCase()} · {receipt.payment_status.toUpperCase()}
              </p>
            </div>
            <div className="flex gap-2 no-print pt-2">
              <button type="button" onClick={() => window.print()} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#4A1525] text-white font-sans font-bold text-xs cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
              <button type="button" onClick={() => setReceipt(null)} className="px-4 py-2.5 rounded-full bg-[#FBF2EE] font-sans font-bold text-xs cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PosTerminalPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6B5E62]">Loading terminal...</div>}>
      <TerminalInner />
    </Suspense>
  );
}
