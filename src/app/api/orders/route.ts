import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateOrderNumber } from "@/lib/format";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const sp = req.nextUrl.searchParams;
  const businessId = sp.get("businessId");
  const status = sp.get("status");
  const source = sp.get("source");

  let query = supabase
    .from("orders")
    .select(
      "*, order_items(*), business:businesses(id, slug, name), table:dining_tables(id, table_number, floor_name)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (businessId) query = query.eq("business_id", Number(businessId));
  if (status && status !== "all") query = query.eq("status", status);
  if (source && source !== "all") query = query.eq("order_source", source);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const body = await req.json();

  const {
    business_id,
    order_source = "marketplace",
    order_type = "delivery",
    table_id = null,
    customer_name,
    customer_phone = "",
    delivery_address = "",
    payment_method = "cash",
    payment_status = "unpaid",
    discount_amount = 0,
    apply_tax = false,
    notes = "",
    items = [],
  } = body;

  if (!business_id || !customer_name || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { error: "business_id, customer_name, and at least one item are required." },
      { status: 400 }
    );
  }

  const { data: authData } = await supabase.auth.getUser();
  const customerId = authData.user?.id ?? null;

  const subtotal = items.reduce(
    (sum: number, item: { quantity: number; unit_price: number }) =>
      sum + Number(item.quantity) * Number(item.unit_price),
    0
  );
  const disc = Math.max(0, Math.min(subtotal, Number(discount_amount || 0)));
  const taxable = subtotal - disc;
  const tax = apply_tax ? Math.round(taxable * 0.13 * 100) / 100 : 0;
  const total = Math.round((taxable + tax) * 100) / 100;

  const orderNumber = generateOrderNumber(
    order_source === "pos" ? "pos" : "marketplace"
  );

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      business_id: Number(business_id),
      customer_id: customerId,
      order_source,
      order_type,
      table_id: table_id ? Number(table_id) : null,
      customer_name: String(customer_name).trim(),
      customer_phone: String(customer_phone || "").trim(),
      delivery_address: String(delivery_address || "").trim(),
      status: payment_status === "paid" && order_source === "pos" ? "completed" : "pending",
      kot_status: "pending",
      payment_status,
      payment_method,
      subtotal,
      discount_amount: disc,
      tax_amount: tax,
      total_amount: total,
      notes: String(notes || ""),
    })
    .select("*")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: orderErr?.message || "Failed to create order" },
      { status: 500 }
    );
  }

  const lineRows = items.map(
    (item: {
      menu_item_id?: number | null;
      item_name: string;
      variant_label?: string;
      quantity: number;
      unit_price: number;
      notes?: string;
    }) => ({
      order_id: order.id,
      menu_item_id: item.menu_item_id ? Number(item.menu_item_id) : null,
      item_name: item.item_name,
      variant_label: item.variant_label || "",
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      line_total: Number(item.quantity) * Number(item.unit_price),
      notes: item.notes || "",
    })
  );

  const { error: itemsErr } = await supabase.from("order_items").insert(lineRows);
  if (itemsErr) {
    return NextResponse.json({ error: itemsErr.message }, { status: 500 });
  }

  if (order_type === "dine_in" && table_id && payment_status !== "paid") {
    await supabase
      .from("dining_tables")
      .update({ status: "occupied", updated_at: new Date().toISOString() })
      .eq("id", Number(table_id));
  }

  return NextResponse.json({ data: { ...order, order_items: lineRows } }, { status: 201 });
}
