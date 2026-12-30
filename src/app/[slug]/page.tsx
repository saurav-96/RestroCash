import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { StorefrontClient } from "@/components/marketplace/StorefrontClient";
import type { Business, MenuItem, Review, Room } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BusinessStorefrontPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!business) notFound();

  const [itemsRes, roomsRes, reviewsRes] = await Promise.all([
    supabase
      .from("menu_items")
      .select("*, business:businesses(id, slug, name, city, rating, is_open_now)")
      .eq("business_id", business.id)
      .order("order_count", { ascending: false }),
    supabase
      .from("rooms")
      .select("*, business:businesses(id, slug, name, city, address, rating)")
      .eq("business_id", business.id),
    supabase
      .from("reviews")
      .select("*")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
  ]);

  const items = (itemsRes.data || []) as MenuItem[];
  const foodItems = items.filter((i) => i.item_type === "food");
  const products = items.filter((i) => i.item_type === "product");

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="flex-1">
        <StorefrontClient
          business={business as Business}
          foodItems={foodItems}
          products={products}
          rooms={(roomsRes.data || []) as Room[]}
          initialReviews={(reviewsRes.data || []) as Review[]}
          initialTab={sp.tab}
        />
      </main>
      <Footer />
    </div>
  );
}
