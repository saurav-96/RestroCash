import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const businessId = req.nextUrl.searchParams.get("businessId");

  let query = supabase
    .from("menu_items")
    .select("*")
    .order("category")
    .order("name");

  if (businessId) query = query.eq("business_id", Number(businessId));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();

  if (!body.business_id || !body.name || body.price === undefined) {
    return NextResponse.json(
      { error: "business_id, name, and price are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      business_id: Number(body.business_id),
      item_type: body.item_type === "product" ? "product" : "food",
      category: body.category || "Main Course",
      name: String(body.name).trim(),
      description: String(body.description || ""),
      image_url:
        body.image_url ||
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
      price: Number(body.price),
      original_price: body.original_price ? Number(body.original_price) : null,
      discount_label: body.discount_label || null,
      is_veg: Boolean(body.is_veg),
      is_available: body.is_available !== false,
      is_sponsored: Boolean(body.is_sponsored),
      is_popular: Boolean(body.is_popular),
      stock_qty: Number(body.stock_qty ?? 100),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
