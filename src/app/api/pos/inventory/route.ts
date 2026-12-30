import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const businessId = req.nextUrl.searchParams.get("businessId");

  let query = supabase.from("inventory_items").select("*").order("name");
  if (businessId) query = query.eq("business_id", Number(businessId));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();

  if (!body.business_id || !body.name || !body.sku) {
    return NextResponse.json(
      { error: "business_id, name, and sku are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("inventory_items")
    .insert({
      business_id: Number(body.business_id),
      name: String(body.name).trim(),
      sku: String(body.sku).trim().toUpperCase(),
      category: String(body.category || "Ingredients"),
      unit: String(body.unit || "kg"),
      current_stock: Number(body.current_stock ?? 0),
      min_stock: Number(body.min_stock ?? 5),
      unit_cost: Number(body.unit_cost ?? 0),
      supplier: String(body.supplier || ""),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
