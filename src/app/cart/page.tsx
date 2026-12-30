"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Truck,
  Store,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRs } from "@/lib/format";
import type { CartEntry } from "@/lib/types";

export default function CartPage() {
  const router = useRouter();
  const { cart, cartSubtotal, updateCartQty, removeFromCart, clearCart, toast, userName } =
    useMarketplace();

  const [orderType, setOrderType] = useState<"delivery" | "pickup">("delivery");
  const [customerName, setCustomerName] = useState(userName || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "esewa" | "khalti" | "fonepay" | "card"
  >("esewa");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrders, setPlacedOrders] = useState<string[]>([]);

  const grouped = useMemo(() => {
    const map = new Map<
      number,
      { businessId: number; businessName: string; businessSlug: string; items: CartEntry[] }
    >();
    for (const item of cart) {
      if (!map.has(item.businessId)) {
        map.set(item.businessId, {
          businessId: item.businessId,
          businessName: item.businessName,
          businessSlug: item.businessSlug,
          items: [],
        });
      }
      map.get(item.businessId)!.items.push(item);
    }
    return Array.from(map.values());
  }, [cart]);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (grouped.length === 0) return;
    setSubmitting(true);
    try {
      const created: string[] = [];
      for (const group of grouped) {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            business_id: group.businessId,
            order_source: "marketplace",
            order_type: orderType,
            customer_name: customerName,
            customer_phone: customerPhone,
            delivery_address: orderType === "delivery" ? deliveryAddress : "",
            payment_method: paymentMethod,
            payment_status: paymentMethod === "cash" ? "unpaid" : "paid",
            notes,
            items: group.items.map((i) => ({
              menu_item_id: i.menuItemId,
              item_name: i.name,
              variant_label: i.variantLabel,
              quantity: i.quantity,
              unit_price: i.unitPrice,
            })),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Order failed");
        created.push(json.data.order_number);
      }
      setPlacedOrders(created);
      clearCart();
      toast(`Order placed! (${created.join(", ")})`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Order failed", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-10 space-y-8 flex-1 w-full">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F171A]">
            Your Cart &amp; Checkout
          </h1>
          <p className="text-sm text-[#6B5E62] mt-1">
            Orders sync directly into each restaurant&apos;s live Kitchen (KOT) &amp; POS dashboard.
          </p>
        </div>

        {placedOrders.length > 0 ? (
          <div className="rounded-3xl bg-white border border-[#EBD8D0] p-12 text-center space-y-4 max-w-xl mx-auto">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-[#1F171A]">
              Order Sent to Kitchen!
            </h2>
            <p className="text-sm text-[#6B5E62]">
              Order Reference{placedOrders.length > 1 ? "s" : ""}:{" "}
              <strong className="text-[#4A1525]">{placedOrders.join(", ")}</strong>
            </p>
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => router.push("/orders")}
                className="px-6 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold cursor-pointer"
              >
                Track My Orders
              </button>
              <Link
                href="/pos/kot"
                className="px-6 py-2.5 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-[#4A1525] text-sm font-bold"
              >
                View Live KOT Board
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EBD8D0] p-14 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#E89D7C] mx-auto" />
            <p className="font-display text-xl font-bold">Your cart is empty</p>
            <p className="text-sm text-[#6B5E62]">
              Add momos, thalis, coffee, or local pantry goods to place an order.
            </p>
            <Link
              href="/menu"
              className="inline-flex px-6 py-2.5 rounded-full bg-[#4A1525] text-white text-sm font-bold"
            >
              Browse Menus
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Items grouped by business */}
            <div className="lg:col-span-2 space-y-6">
              {grouped.map((g) => (
                <div
                  key={g.businessId}
                  className="rounded-3xl bg-white border border-[#EBD8D0] overflow-hidden"
                >
                  <div className="px-5 py-3.5 bg-[#FBF2EE] border-b border-[#EBD8D0] flex items-center justify-between">
                    <Link
                      href={`/${g.businessSlug}`}
                      className="font-bold text-sm text-[#4A1525] hover:underline"
                    >
                      {g.businessName}
                    </Link>
                    <span className="text-xs text-[#6B5E62]">
                      {g.items.length} item{g.items.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="divide-y divide-[#EBD8D0]/60">
                    {g.items.map((item) => (
                      <div
                        key={item.key}
                        className="p-4 flex items-center gap-4"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#f4e8e3]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#1F171A] truncate">
                            {item.name}
                          </p>
                          {item.variantLabel && (
                            <p className="text-xs text-[#6B5E62]">
                              Option: {item.variantLabel}
                            </p>
                          )}
                          <p className="text-sm font-bold text-[#4A1525] mt-0.5">
                            {formatRs(item.unitPrice)}
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 bg-[#FBF2EE] border border-[#EBD8D0] rounded-full p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity - 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity + 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="text-[#E11D48] p-1.5 rounded-full hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout form */}
            <form
              onSubmit={handleCheckout}
              className="rounded-3xl bg-white border border-[#EBD8D0] p-6 space-y-5 sticky top-24 shadow-sm"
            >
              <h2 className="font-display text-xl font-bold text-[#1F171A]">
                Checkout Details
              </h2>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#FBF2EE] border border-[#EBD8D0]">
                <button
                  type="button"
                  onClick={() => setOrderType("delivery")}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                    orderType === "delivery" ? "bg-[#4A1525] text-white" : "text-[#6B5E62]"
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" /> Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("pickup")}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                    orderType === "pickup" ? "bg-[#4A1525] text-white" : "text-[#6B5E62]"
                  }`}
                >
                  <Store className="w-3.5 h-3.5" /> Pickup
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
                {orderType === "delivery" && (
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Delivery Address *"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                  />
                )}
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Order notes (less spicy, cutlery...)"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] text-sm focus:outline-none focus:border-[#4A1525]"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E62]">
                  Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["esewa", "eSewa"],
                      ["khalti", "Khalti"],
                      ["fonepay", "Fonepay"],
                      ["cash", "Cash"],
                      ["card", "Card"],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPaymentMethod(k)}
                      className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        paymentMethod === k
                          ? "bg-[#4A1525] text-white border-[#4A1525]"
                          : "bg-[#FCF7F5] border-[#EBD8D0] text-[#1F171A]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#EBD8D0] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#6B5E62]">
                  <span>Subtotal</span>
                  <span>{formatRs(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#6B5E62]">
                  <span>Delivery Fee</span>
                  <span className="text-emerald-700 font-semibold">Free</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#1F171A] pt-2 border-t border-[#EBD8D0]/60">
                  <span>Total</span>
                  <span className="text-[#4A1525]">{formatRs(cartSubtotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? "Placing Order..." : `Place Order · ${formatRs(cartSubtotal)}`}
              </button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
