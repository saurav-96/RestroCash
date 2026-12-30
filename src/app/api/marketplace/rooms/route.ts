import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const sp = req.nextUrl.searchParams;
  const city = sp.get("city");
  const featured = sp.get("featured");
  const businessId = sp.get("businessId");
  const guests = sp.get("guests") ? Number(sp.get("guests")) : null;

  let query = supabase
    .from("rooms")
    .select("*, business:businesses(id, slug, name, city, address, rating)")
    .eq("is_available", true)
    .order("is_featured", { ascending: false })
    .order("price_per_night", { ascending: true });

  if (featured === "true") query = query.eq("is_featured", true);
  if (businessId) query = query.eq("business_id", Number(businessId));
  if (guests && !Number.isNaN(guests)) query = query.gte("capacity", guests);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let items = data || [];
  if (city && city !== "All Cities" && city.toLowerCase() !== "all") {
    items = items.filter((r) => {
      const biz = r.business as { city?: string } | null;
      return biz?.city?.toLowerCase() === city.toLowerCase();
    });
  }

  return NextResponse.json({ data: items, total: items.length });
}
