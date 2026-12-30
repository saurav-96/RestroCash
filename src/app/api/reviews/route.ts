import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();

  const { business_id, author_name, rating, comment } = body;
  if (!business_id || !author_name || !rating || !comment) {
    return NextResponse.json(
      { error: "business_id, author_name, rating, and comment are required." },
      { status: 400 }
    );
  }

  const { data: authData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      business_id: Number(business_id),
      user_id: authData.user?.id ?? null,
      author_name: String(author_name).trim(),
      rating: Math.max(1, Math.min(5, Number(rating))),
      comment: String(comment).trim(),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
