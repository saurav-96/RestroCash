"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { RestroCashLogo } from "@/components/RestroCashLogo";
import { useMarketplace } from "@/context/MarketplaceContext";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useMarketplace();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "merchant">("merchant");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
      },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName,
        email,
        role,
      });
    }

    if (data.session) {
      toast("Account created!");
      router.push(role === "merchant" ? "/pos" : "/");
    } else {
      setMessage("Account created! Please check your email to confirm your address, or launch the Demo POS directly.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FCF7F5] p-6">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#EBD8D0] p-8 shadow-sm space-y-6">
        <Link href="/" className="inline-block">
          <RestroCashLogo size="md" showTagline />
        </Link>

        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F171A]">
            Create your account
          </h1>
          <p className="text-xs text-[#6B5E62] mt-1">
            Order food &amp; book stays, or manage your restaurant POS.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#FBF2EE] border border-[#EBD8D0]">
          <button
            type="button"
            onClick={() => setRole("customer")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
              role === "customer" ? "bg-[#4A1525] text-white" : "text-[#6B5E62]"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Customer
          </button>
          <button
            type="button"
            onClick={() => setRole("merchant")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
              role === "merchant" ? "bg-[#4A1525] text-white" : "text-[#6B5E62]"
            }`}
          >
            <Store className="w-3.5 h-3.5" /> Merchant
          </button>
        </div>

        <form onSubmit={handleSignup} className="space-y-3.5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-[#E11D48]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800">
              {message}
            </div>
          )}

          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0]">
            <User className="w-4 h-4 text-[#6B5E62]" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="flex-1 text-sm bg-transparent focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0]">
            <Mail className="w-4 h-4 text-[#6B5E62]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="flex-1 text-sm bg-transparent focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCF7F5] border border-[#EBD8D0]">
            <Lock className="w-4 h-4 text-[#6B5E62]" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="flex-1 text-sm bg-transparent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#4A1525] text-white text-sm font-bold hover:bg-[#380E1B] disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Creating account..." : `Sign Up as ${role === "merchant" ? "Merchant" : "Customer"}`}
          </button>
        </form>

        <p className="text-center text-xs text-[#6B5E62]">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-bold text-[#4A1525] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
