"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calculator,
  Grid3X3,
  ChefHat,
  ClipboardList,
  UtensilsCrossed,
  BedDouble,
  Boxes,
  BarChart3,
  ArrowUpRight,
  Menu,
  X,
  Store,
} from "lucide-react";
import { RestroCashLogo } from "@/components/RestroCashLogo";
import type { Business } from "@/lib/types";

interface PosContextValue {
  businesses: Business[];
  activeBusinessId: number | null;
  activeBusiness: Business | null;
  setActiveBusinessId: (id: number) => void;
  loading: boolean;
}

const PosContext = createContext<PosContextValue | null>(null);

export function usePos() {
  const ctx = useContext(PosContext);
  if (!ctx) throw new Error("usePos must be used inside PosShell");
  return ctx;
}

const POS_LINKS = [
  { href: "/pos", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pos/terminal", label: "POS Terminal", icon: Calculator },
  { href: "/pos/tables", label: "Tables & Floor", icon: Grid3X3 },
  { href: "/pos/kot", label: "Kitchen (KOT)", icon: ChefHat },
  { href: "/pos/orders", label: "Orders", icon: ClipboardList },
  { href: "/pos/menu", label: "Menu & Catalog", icon: UtensilsCrossed },
  { href: "/pos/bookings", label: "Bookings", icon: BedDouble },
  { href: "/pos/inventory", label: "Inventory", icon: Boxes },
  { href: "/pos/reports", label: "Reports", icon: BarChart3 },
];

export function PosShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch("/api/marketplace/businesses")
      .then((r) => r.json())
      .then((json) => {
        const list: Business[] = json.data || [];
        setBusinesses(list);
        const saved = typeof window !== "undefined" ? localStorage.getItem("rc_pos_biz_id") : null;
        const urlParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("businessId") : null;
        const preferred = Number(urlParam || saved);
        if (preferred && list.some((b) => b.id === preferred)) {
          setActiveBusinessIdState(preferred);
        } else {
          const gems = list.find((b) => b.slug === "gems-cafe") || list[0];
          if (gems) setActiveBusinessIdState(gems.id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const setActiveBusinessId = (id: number) => {
    setActiveBusinessIdState(id);
    try {
      localStorage.setItem("rc_pos_biz_id", String(id));
    } catch {}
  };

  const activeBusiness =
    businesses.find((b) => b.id === activeBusinessId) || businesses[0] || null;

  return (
    <PosContext.Provider
      value={{
        businesses,
        activeBusinessId: activeBusiness?.id ?? null,
        activeBusiness,
        setActiveBusinessId,
        loading,
      }}
    >
      <div className="min-h-screen flex bg-[#F8F4F2] text-[#1F171A]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-[#2E0B16] text-[#f5e7e2] shrink-0 sticky top-0 h-screen no-print">
          <div className="p-5 border-b border-white/10">
            <Link href="/">
              <RestroCashLogo variant="light" size="sm" showTagline />
            </Link>
          </div>

          <div className="px-4 py-3 border-b border-white/10">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#E89D7C] flex items-center gap-1 mb-1.5">
              <Store className="w-3 h-3" /> Active Business
            </label>
            <select
              value={activeBusiness?.id ?? ""}
              onChange={(e) => setActiveBusinessId(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white focus:outline-none cursor-pointer"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id} className="text-[#1F171A]">
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {POS_LINKS.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#E89D7C] text-[#2E0B16] font-bold shadow-sm"
                      : "text-[#f2ded6]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-2">
            <Link
              href={activeBusiness ? `/${activeBusiness.slug}` : "/"}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-semibold hover:bg-white/20 transition-colors"
            >
              View Marketplace <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative w-64 bg-[#2E0B16] text-[#f5e7e2] flex flex-col h-full p-4 space-y-4">
              <div className="flex items-center justify-between">
                <RestroCashLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <select
                value={activeBusiness?.id ?? ""}
                onChange={(e) => setActiveBusinessId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id} className="text-[#1F171A]">
                    {b.name}
                  </option>
                ))}
              </select>
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {POS_LINKS.map((link) => {
                  const Icon = link.icon;
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        active ? "bg-[#E89D7C] text-[#2E0B16] font-bold" : "text-[#f2ded6]/80"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#2E0B16] text-white flex items-center justify-between no-print">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-sm truncate px-2">
              {activeBusiness?.name || "RestroCash POS"}
            </span>
            <Link
              href="/"
              className="text-xs font-semibold text-[#E89D7C] shrink-0"
            >
              Site ↗
            </Link>
          </header>

          <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            {children}
          </div>
        </div>
      </div>
    </PosContext.Provider>
  );
}
