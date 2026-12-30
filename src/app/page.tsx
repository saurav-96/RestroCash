import React from "react";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { HomeClient } from "@/components/marketplace/HomeClient";
import type { Business, MenuItem, Room } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();

  const [bizRes, itemsRes, roomsRes] = await Promise.all([
    supabase.from("businesses").select("*").order("is_featured_partner", { ascending: false }).order("rating", { ascending: false }),
    supabase
      .from("menu_items")
      .select("*, business:businesses(id, slug, name, city, rating, is_open_now)")
      .eq("is_available", true)
      .order("order_count", { ascending: false }),
    supabase
      .from("rooms")
      .select("*, business:businesses(id, slug, name, city, address, rating)")
      .eq("is_available", true)
      .order("is_featured", { ascending: false }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="flex-1">
        <HomeClient
          initialBusinesses={(bizRes.data || []) as Business[]}
          initialItems={(itemsRes.data || []) as MenuItem[]}
          initialRooms={(roomsRes.data || []) as Room[]}
        />
      </main>
      <Footer />
    </div>
  );
}
