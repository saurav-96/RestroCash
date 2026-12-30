import React from "react";
import Link from "next/link";
import { RestroCashLogo } from "@/components/RestroCashLogo";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#380E1B] text-[#f5e7e2] mt-20 no-print">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <RestroCashLogo variant="light" size="md" showTagline />
            <p className="text-sm text-[#e4cdc5]/80 leading-relaxed max-w-xs">
              Discover great food, book cozy hotel stays, shop local products,
              and run smart restaurant billing — all powered by RestroCash &amp;
              Supabase.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-[#E89D7C]">
              Built with The Gems Tech vision
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#E89D7C] mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-[#f5e7e2]/85">
              <li><Link href="/menu" className="hover:text-white transition-colors">Menus &amp; Popular Food</Link></li>
              <li><Link href="/rooms" className="hover:text-white transition-colors">Hotel Rooms &amp; Stays</Link></li>
              <li><Link href="/#shop-products" className="hover:text-white transition-colors">Shops &amp; Local Products</Link></li>
              <li><Link href="/#todays-offers" className="hover:text-white transition-colors">Today&apos;s Offers &amp; Deals</Link></li>
              <li><Link href="/nearby" className="hover:text-white transition-colors">Nearby Discovery</Link></li>
              <li><Link href="/search" className="hover:text-white transition-colors">Unified Search</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#E89D7C] mb-4">
              Popular Cities
            </h3>
            <ul className="space-y-2.5 text-sm text-[#f5e7e2]/85">
              <li><Link href="/search?city=Butwal" className="hover:text-white transition-colors">Butwal</Link></li>
              <li><Link href="/search?city=Kathmandu" className="hover:text-white transition-colors">Kathmandu</Link></li>
              <li><Link href="/search?city=Pokhara" className="hover:text-white transition-colors">Pokhara</Link></li>
              <li><Link href="/search?city=Chitwan" className="hover:text-white transition-colors">Chitwan</Link></li>
              <li><Link href="/search?city=Bhairahawa" className="hover:text-white transition-colors">Bhairahawa</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#E89D7C] mb-4">
              For Businesses
            </h3>
            <p className="text-sm text-[#e4cdc5]/80 mb-4 leading-relaxed">
              Manage dine-in tables, Kitchen Order Tickets (KOT), inventory,
              online orders, and room bookings in one live POS dashboard.
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/pos"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E89D7C] text-[#380E1B] text-sm font-bold hover:bg-[#f0b093] transition-colors"
              >
                Open Merchant POS
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/15 transition-colors"
              >
                Merchant Sign In
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#e4cdc5]/70">
          <p>© {new Date().getFullYear()} RestroCash. All rights reserved.</p>
          <p>EAT · STAY · SHOP · SMART POS</p>
        </div>
      </div>
    </footer>
  );
}
