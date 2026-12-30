import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const businessId = req.nextUrl.searchParams.get("businessId");

  let query = supabase
    .from("table_reservations")
    .select("*, business:businesses(id, slug, name)")
    .order("created_at", { ascending: false });

  if (businessId) query = query.eq("business_id", Number(businessId));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();
  const {
    business_id,
    guest_name,
    guest_phone,
    party_size = 2,
    reservation_date,
    reservation_time,
    notes = "",
  } = body;

  if (!business_id || !guest_name || !guest_phone || !reservation_date || !reservation_time) {
    return NextResponse.json(
      { error: "Missing required reservation fields." },
      { status: 400 }
    );
  }

  const { data: authData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("table_reservations")
    .insert({
      business_id: Number(business_id),
      customer_id: authData.user?.id ?? null,
      guest_name: String(guest_name).trim(),
      guest_phone: String(guest_phone).trim(),
      party_size: Number(party_size),
      reservation_date,
      reservation_time,
      status: "confirmed",
      notes: String(notes || ""),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
