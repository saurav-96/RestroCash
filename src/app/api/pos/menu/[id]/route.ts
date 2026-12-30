import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const body = await req.json();

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const fields = [
    "name",
    "category",
    "description",
    "price",
    "original_price",
    "discount_label",
    "is_veg",
    "is_available",
    "stock_qty",
    "item_type",
    "image_url",
  ];
  for (const key of fields) {
    if (body[key] !== undefined) patch[key] = body[key];
  }

  const { data, error } = await supabase
    .from("menu_items")
    .update(patch)
    .eq("id", Number(id))
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();

  const { error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", Number(id));

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
