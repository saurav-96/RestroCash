"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LayoutDashboard,
  ClipboardList,
  LogOut,
} from "lucide-react";
import { RestroCashLogo } from "@/components/RestroCashLogo";
import { useMarketplace } from "@/context/MarketplaceContext";

const NAV_LINKS = [
  { label: "Food", href: "/#popular-food" },
  { label: "Businesses", href: "/#explore-businesses" },
  { label: "Products", href: "/#shop-products" },
  { label: "Offers", href: "/#todays-offers" },
  { label: "Search", href: "/search" },
  { label: "Nearby", href: "/nearby" },
  { label: "Menus", href: "/menu" },
  { label: "Rooms", href: "/rooms" },
];

export function Navbar() {
  const pathname = usePathname();
  const { city, setIsLocationOpen, cartCount, wishlist, userEmail, userName, signOut } =
    useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FCF7F5]/90 backdrop-blur-md border-b border-[#EBD8D0]/70 no-print">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Logo */}
        <Link href="/" className="shrink-0">
          <RestroCashLogo size="sm" />
        </Link>

        {/* Center: Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-0.5 bg-[#FBF2EE] border border-[#EBD8D0] rounded-full px-1.5 py-1 shadow-xs"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href.startsWith("/") &&
              !link.href.includes("#") &&
              pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#4A1525] text-white"
                    : "text-[#4a3d41] hover:bg-[#f2e2dc] hover:text-[#4A1525]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLocationOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] text-[#1F171A] text-xs font-semibold hover:border-[#4A1525]/40 transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#4A1525]" />
            <span className="max-w-[90px] truncate">{city}</span>
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative w-9 h-9 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center text-[#1F171A] hover:border-[#4A1525]/40 transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative w-9 h-9 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center text-[#1F171A] hover:border-[#4A1525]/40 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#4A1525] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/pos"
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#4A1525] text-white text-xs font-semibold hover:bg-[#380E1B] transition-colors shadow-xs"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#E89D7C]" />
            <span>Merchant POS</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              className="w-9 h-9 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center text-[#1F171A] hover:border-[#4A1525]/40 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>

            {accountOpen && (
              <div
                onMouseLeave={() => setAccountOpen(false)}
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#EBD8D0] shadow-xl p-2 z-50"
              >
                {userEmail ? (
                  <>
                    <div className="px-3 py-2 border-b border-[#EBD8D0]/60 mb-1">
                      <p className="text-sm font-semibold text-[#1F171A] truncate">
                        {userName}
                      </p>
                      <p className="text-xs text-[#6B5E62] truncate">{userEmail}</p>
                    </div>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#1F171A] hover:bg-[#FBF2EE]"
                    >
                      <ClipboardList className="w-4 h-4 text-[#4A1525]" />
                      My Orders & Bookings
                    </Link>
                    <Link
                      href="/pos"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#1F171A] hover:bg-[#FBF2EE]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#4A1525]" />
                      Merchant POS Suite
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountOpen(false);
                        await signOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#E11D48] hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#4A1525] hover:bg-[#FBF2EE]"
                    >
                      Sign in / Merchant Login
                    </Link>
                    <Link
                      href="/auth/signup"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm text-[#1F171A] hover:bg-[#FBF2EE]"
                    >
                      Create Account
                    </Link>
                    <div className="my-1 border-t border-[#EBD8D0]/60" />
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#1F171A] hover:bg-[#FBF2EE]"
                    >
                      <ClipboardList className="w-4 h-4 text-[#6B5E62]" />
                      Track Orders & Bookings
                    </Link>
                    <Link
                      href="/pos"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#1F171A] hover:bg-[#FBF2EE]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#4A1525]" />
                      Launch Demo POS
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="xl:hidden w-9 h-9 rounded-full bg-[#FBF2EE] border border-[#EBD8D0] flex items-center justify-center text-[#1F171A]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#FCF7F5] border-t border-[#EBD8D0] px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#FBF2EE] border border-[#EBD8D0] text-sm font-medium text-[#1F171A]"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setIsLocationOpen(true);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white border border-[#EBD8D0] text-sm font-medium"
            >
              <MapPin className="w-4 h-4 text-[#4A1525]" />
              {city}
            </button>
            <Link
              href="/pos"
              onClick={() => setMobileOpen(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#4A1525] text-white text-sm font-semibold"
            >
              <LayoutDashboard className="w-4 h-4 text-[#E89D7C]" />
              Merchant POS
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
