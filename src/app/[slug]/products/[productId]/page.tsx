import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { ItemDetailClient } from "@/components/marketplace/ItemDetailClient";
import type { MenuItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { productId } = await params;
  const supabase = await createClient();

  const { data: item } = await supabase
    .from("menu_items")
    .select("*, business:businesses(id, slug, name, city, rating, is_open_now)")
    .eq("id", Number(productId))
    .single();

  if (!item) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="flex-1">
        <ItemDetailClient item={item as MenuItem} />
      </main>
      <Footer />
    </div>
  );
}
