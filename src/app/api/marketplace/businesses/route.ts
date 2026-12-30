import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { computeDistanceKm } from "@/lib/format";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const sp = req.nextUrl.searchParams;
  const city = sp.get("city");
  const featured = sp.get("featured");
  const type = sp.get("type");
  const sort = sp.get("sort") || "all";
  const q = sp.get("q")?.trim().toLowerCase() || "";
  const lat = sp.get("lat") ? Number(sp.get("lat")) : 27.7006;
  const lng = sp.get("lng") ? Number(sp.get("lng")) : 83.4483;
  const radiusKm = sp.get("radiusKm") ? Number(sp.get("radiusKm")) : null;
  const pageSize = Math.min(Number(sp.get("pageSize") || 50), 100);

  let query = supabase.from("businesses").select("*");

  if (city && city !== "All Cities" && city.toLowerCase() !== "all") {
    query = query.ilike("city", city);
  }
  if (featured === "true") {
    query = query.eq("is_featured_partner", true);
  }
  if (type && type !== "all") {
    query = query.eq("business_type_slug", type);
  }
  if (sort === "offers") {
    query = query.eq("has_offer", true);
  }
  if (sort === "open_now") {
    query = query.eq("is_open_now", true);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let items = (data || []).map((b) => ({
    ...b,
    distanceKm: computeDistanceKm(lat, lng, Number(b.latitude), Number(b.longitude)),
  }));

  if (q) {
    items = items.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.business_type_label.toLowerCase().includes(q) ||
        (b.cuisines || []).some((c: string) => c.toLowerCase().includes(q))
    );
  }

  if (radiusKm && !Number.isNaN(radiusKm)) {
    items = items.filter((b) => b.distanceKm <= radiusKm);
  }

  if (sort === "top_rated") {
    items.sort((a, b) => Number(b.rating) - Number(a.rating));
  } else if (sort === "popular") {
    items.sort((a, b) => Number(b.review_count) - Number(a.review_count));
  } else {
    items.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  return NextResponse.json({
    data: items.slice(0, pageSize),
    total: items.length,
  });
}
