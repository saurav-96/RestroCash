import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateBookingCode } from "@/lib/format";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const businessId = req.nextUrl.searchParams.get("businessId");

  let query = supabase
    .from("room_bookings")
    .select(
      "*, business:businesses(id, slug, name), room:rooms(id, name, room_type, price_per_night)"
    )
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
    room_id,
    guest_name,
    guest_phone,
    guest_email = "",
    check_in,
    check_out,
    guests_count = 2,
    special_requests = "",
  } = body;

  if (!business_id || !room_id || !guest_name || !guest_phone || !check_in || !check_out) {
    return NextResponse.json(
      { error: "Missing required booking fields." },
      { status: 400 }
    );
  }

  const { data: room, error: roomErr } = await supabase
    .from("rooms")
    .select("price_per_night")
    .eq("id", Number(room_id))
    .single();

  if (roomErr || !room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  const nights = Math.max(
    1,
    Math.round(
      (new Date(check_out).getTime() - new Date(check_in).getTime()) / 86400000
    )
  );
  const totalAmount = nights * Number(room.price_per_night);
  const { data: authData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("room_bookings")
    .insert({
      booking_code: generateBookingCode(),
      business_id: Number(business_id),
      room_id: Number(room_id),
      customer_id: authData.user?.id ?? null,
      guest_name: String(guest_name).trim(),
      guest_phone: String(guest_phone).trim(),
      guest_email: String(guest_email || "").trim(),
      check_in,
      check_out,
      guests_count: Number(guests_count),
      nights,
      total_amount: totalAmount,
      status: "confirmed",
      special_requests: String(special_requests || ""),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
