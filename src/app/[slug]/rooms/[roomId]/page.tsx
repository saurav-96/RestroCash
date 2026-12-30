import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/marketplace/Navbar";
import { Footer } from "@/components/marketplace/Footer";
import { RoomDetailClient } from "@/components/marketplace/RoomDetailClient";
import type { Room } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string; roomId: string }>;
}) {
  const { roomId } = await params;
  const supabase = await createClient();

  const { data: room } = await supabase
    .from("rooms")
    .select("*, business:businesses(id, slug, name, city, address, rating)")
    .eq("id", Number(roomId))
    .single();

  if (!room) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F5]">
      <Navbar />
      <main className="flex-1">
        <RoomDetailClient room={room as Room} />
      </main>
      <Footer />
    </div>
  );
}
