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
  if (body.current_stock !== undefined) patch.current_stock = Math.max(0, Number(body.current_stock));
  if (body.min_stock !== undefined) patch.min_stock = Math.max(0, Number(body.min_stock));
  if (body.unit_cost !== undefined) patch.unit_cost = Math.max(0, Number(body.unit_cost));

  const { data, error } = await supabase
    .from("inventory_items")
    .update(patch)
    .eq("id", Number(id))
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
