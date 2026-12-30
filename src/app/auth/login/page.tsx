"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { RestroCashLogo } from "@/components/RestroCashLogo";
import { useMarketplace } from "@/context/MarketplaceContext";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useMarketplace();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    toast("Welcome back to RestroCash!");
    router.push("/pos");
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#FCF7F5]">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#380E1B] via-[#4A1525] to-[#631e33] text-white">
        <Link href="/">
          <RestroCashLogo variant="light" size="lg" showTagline />
        </Link>
        <div className="space-y-4 max-w-md">
          <h1 className="font-display text-4xl font-bold leading-tight">
            One smart dashboard for your food, stays &amp; POS billing.
          </h1>
          <p className="text-sm text-[#f2ded6]/80 leading-relaxed">
            Manage dine-in tables, Kitchen Order Tickets (KOT), delivery orders,
            hotel bookings, inventory stock alerts, and real-time revenue
            analytics powered by Supabase.
          </p>
        </div>
        <p className="text-xs text-[#E89D7C]">RestroCash Merchant Portal · v2</p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden">
            <Link href="/">
              <RestroCashLogo size="md" showTagline />
            </Link>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold text-[#1F171A]">
              Sign in to RestroCash
            </h2>
            <p className="text-sm text-[#6B5E62] mt-1">
              Access your customer orders or launch your Merchant POS portal.
            </p>
          </div>

          <Link
            href="/pos"
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#E89D7C]/20 border border-[#E89D7C] text-[#4A1525] font-bold text-sm hover:bg-[#E89D7C]/30 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <LayoutDashboard className="w-5 h-5" />
              Launch Live Demo Merchant POS
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="rounded-2xl bg-white border border-[#EBD8D0] p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A1525]">
              Sample Accounts (Click to Fill)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("merchant.demo@restrocash.com");
                  setPassword("RestroCash@2026");
                }}
                className="text-left px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] hover:border-[#4A1525] transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#1F171A]">
                  Merchant Account
                </span>
                <span className="block text-[11px] text-[#6B5E62] truncate">
                  merchant.demo@restrocash.com
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("customer.demo@restrocash.com");
                  setPassword("RestroCash@2026");
                }}
                className="text-left px-3 py-2 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0] hover:border-[#4A1525] transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#1F171A]">
                  Customer Account
                </span>
                <span className="block text-[11px] text-[#6B5E62] truncate">
                  customer.demo@restrocash.com
                </span>
              </button>
            </div>
            <p className="text-[11px] text-[#6B5E62]">
              Password for both: <code className="font-bold text-[#1F171A]">RestroCash@2026</code>
            </p>
          </div>

          <div className="relative text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#EBD8D0]" />
            </div>
            <span className="relative px-3 bg-[#FCF7F5] text-xs font-semibold text-[#6B5E62]">
              or sign in with email
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-[#E11D48]">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#6B5E62]">Email</label>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EBD8D0] focus-within:border-[#4A1525]">
                <Mail className="w-4 h-4 text-[#6B5E62]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@restaurant.com"
                  className="flex-1 text-sm bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#6B5E62]">Password</label>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EBD8D0] focus-within:border-[#4A1525]">
                <Lock className="w-4 h-4 text-[#6B5E62]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="flex-1 text-sm bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-[#6B5E62]">
            New to RestroCash?{" "}
            <Link href="/auth/signup" className="font-bold text-[#4A1525] hover:underline">
              Create an account
            </Link>{" "}
            ·{" "}
            <Link href="/" className="hover:underline">
              Back to Marketplace
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
