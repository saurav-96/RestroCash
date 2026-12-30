import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const [{ data: cities, error: cityErr }, { data: businesses, error: bizErr }] =
    await Promise.all([
      supabase.from("cities").select("*").order("is_default", { ascending: false }).order("name"),
      supabase.from("businesses").select("city"),
    ]);

  if (cityErr) {
    return NextResponse.json({ error: cityErr.message }, { status: 500 });
  }
  if (bizErr) {
    return NextResponse.json({ error: bizErr.message }, { status: 500 });
  }

  const countMap = new Map<string, number>();
  for (const row of businesses || []) {
    const key = (row.city || "").toLowerCase();
    countMap.set(key, (countMap.get(key) || 0) + 1);
  }

  const enriched = (cities || []).map((c) => ({
    ...c,
    count: countMap.get(c.name.toLowerCase()) || 0,
  }));

  return NextResponse.json({
    data: enriched,
    available: enriched.length,
    total: businesses?.length || 0,
  });
}
