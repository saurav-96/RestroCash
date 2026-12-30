import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const orderId = Number(id);
  if (!orderId) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }

  const supabase = await createClient();
  const body = await req.json();

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (body.status) patch.status = body.status;
  if (body.kot_status) patch.kot_status = body.kot_status;
  if (body.payment_status) patch.payment_status = body.payment_status;
  if (body.payment_method) patch.payment_method = body.payment_method;

  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", orderId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Free table when order is completed/cancelled and linked to a table
  if (
    data?.table_id &&
    (body.status === "completed" ||
      body.status === "cancelled" ||
      body.payment_status === "paid")
  ) {
    await supabase
      .from("dining_tables")
      .update({ status: "available", updated_at: new Date().toISOString() })
      .eq("id", data.table_id);
  }

  return NextResponse.json({ data });
}
