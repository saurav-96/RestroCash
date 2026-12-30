import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const sp = req.nextUrl.searchParams;
  const city = sp.get("city");
  const featured = sp.get("featured");
  const popular = sp.get("popular");
  const itemType = sp.get("itemType");
  const offersOnly = sp.get("offersOnly");
  const businessId = sp.get("businessId");
  const q = sp.get("q")?.trim().toLowerCase() || "";
  const category = sp.get("category");
  const vegOnly = sp.get("vegOnly");

  let query = supabase
    .from("menu_items")
    .select(
      "*, business:businesses(id, slug, name, city, rating, is_open_now)"
    )
    .eq("is_available", true)
    .order("order_count", { ascending: false });

  if (featured === "true") query = query.eq("is_sponsored", true);
  if (popular === "true") query = query.eq("is_popular", true);
  if (itemType === "food" || itemType === "product") {
    query = query.eq("item_type", itemType);
  }
  if (offersOnly === "true") query = query.not("discount_label", "is", null);
  if (businessId) query = query.eq("business_id", Number(businessId));
  if (category && category !== "All") query = query.eq("category", category);
  if (vegOnly === "true") query = query.eq("is_veg", true);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let items = data || [];
  if (city && city !== "All Cities" && city.toLowerCase() !== "all") {
    items = items.filter((i) => {
      const biz = i.business as { city?: string } | null;
      return biz?.city?.toLowerCase() === city.toLowerCase();
    });
  }
  if (q) {
    items = items.filter((i) => {
      const biz = i.business as { name?: string } | null;
      return (
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        (biz?.name || "").toLowerCase().includes(q)
      );
    });
  }

  return NextResponse.json({ data: items, total: items.length });
}
