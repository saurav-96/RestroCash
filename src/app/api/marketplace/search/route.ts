import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim().toLowerCase() || "";
  const city = sp.get("city");
  const filterCity = city && city !== "All Cities" && city.toLowerCase() !== "all";

  const [bizRes, itemsRes, roomsRes] = await Promise.all([
    supabase.from("businesses").select("*").order("rating", { ascending: false }),
    supabase
      .from("menu_items")
      .select("*, business:businesses(id, slug, name, city, rating, is_open_now)")
      .eq("is_available", true)
      .order("order_count", { ascending: false }),
    supabase
      .from("rooms")
      .select("*, business:businesses(id, slug, name, city, address, rating)")
      .eq("is_available", true),
  ]);

  if (bizRes.error) return NextResponse.json({ error: bizRes.error.message }, { status: 500 });
  if (itemsRes.error) return NextResponse.json({ error: itemsRes.error.message }, { status: 500 });
  if (roomsRes.error) return NextResponse.json({ error: roomsRes.error.message }, { status: 500 });

  const businesses = (bizRes.data || []).filter((b) => {
    if (filterCity && b.city.toLowerCase() !== city!.toLowerCase()) return false;
    if (!q) return true;
    return (
      b.name.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.business_type_label.toLowerCase().includes(q) ||
      (b.cuisines || []).some((c: string) => c.toLowerCase().includes(q))
    );
  });

  const allItems = (itemsRes.data || []).filter((i) => {
    const biz = i.business as { city?: string; name?: string } | null;
    if (filterCity && biz?.city?.toLowerCase() !== city!.toLowerCase()) return false;
    if (!q) return true;
    return (
      i.name.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      i.category.toLowerCase().includes(q) ||
      (biz?.name || "").toLowerCase().includes(q)
    );
  });

  const foodItems = allItems.filter((i) => i.item_type === "food");
  const products = allItems.filter((i) => i.item_type === "product");

  const rooms = (roomsRes.data || []).filter((r) => {
    const biz = r.business as { city?: string; name?: string } | null;
    if (filterCity && biz?.city?.toLowerCase() !== city!.toLowerCase()) return false;
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.room_type.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      (biz?.name || "").toLowerCase().includes(q)
    );
  });

  return NextResponse.json({ businesses, foodItems, products, rooms });
}
