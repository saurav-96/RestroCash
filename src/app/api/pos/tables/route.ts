import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const businessId = req.nextUrl.searchParams.get("businessId");

  let query = supabase
    .from("dining_tables")
    .select("*")
    .order("floor_name")
    .order("table_number");

  if (businessId) query = query.eq("business_id", Number(businessId));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();

  if (!body.business_id || !body.table_number) {
    return NextResponse.json(
      { error: "business_id and table_number are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("dining_tables")
    .insert({
      business_id: Number(body.business_id),
      table_number: String(body.table_number).trim(),
      floor_name: String(body.floor_name || "Ground Floor"),
      capacity: Number(body.capacity || 4),
      status: body.status || "available",
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
