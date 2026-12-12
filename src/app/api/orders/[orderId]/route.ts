// app/api/orders/[orderId]/route.ts — Get Order Status & Edit Pending Order Items API
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateOrderItemsSchema } from "@/schemas/order.schema";
import type { QRPayload } from "@/types";

interface RouteProps {
  params: Promise<{ orderId: string }>;
}

// Sliding-window rate limiter for order edits (15 edits / 60s per IP)
const patchRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkPatchRateLimit(ip: string): { allowed: boolean; remaining: number; resetSeconds: number } {
  const now = Date.now();
  for (const [key, value] of patchRateLimitMap.entries()) {
    if (value.resetAt < now) patchRateLimitMap.delete(key);
  }
  const limit = 15;
  const current = patchRateLimitMap.get(ip);
  if (!current) {
    patchRateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return { allowed: true, remaining: limit - 1, resetSeconds: 60 };
  }
  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    resetSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

export async function GET(request: Request, { params }: RouteProps) {
  try {
    const { orderId } = await params;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const isRealSupabase = url.length > 0 && !url.includes("your-project.supabase.co");

    if (isRealSupabase) {
      const supabase = createAdminClient();
      const { data: order } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (order) {
        const { data: items } = await supabase
          .from("order_items")
          .select("*, products(name, category, image_url)")
          .eq("order_id", orderId);

        const formattedItems = (items || []).map((i: any) => ({
          ...i,
          product: i.products
            ? {
                name: i.products.name,
                category: i.products.category,
                image_url: i.products.image_url,
              }
            : undefined,
        }));

        return NextResponse.json({
          ok: true,
          data: {
            ...order,
            items: formattedItems,
          },
        });
      }

      return NextResponse.json(
        { ok: false, error: "Order not found" },
        { status: 404 }
      );
    }

    // Offline / dev mode: signal client to rely on its persisted order slip
    return NextResponse.json({
      ok: true,
      offline: true,
      data: null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to fetch order status" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteProps) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const ip = forwarded ? forwarded.split(",")[0].trim() : realIp || "unknown";

    const rl = checkPatchRateLimit(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many edits. Please wait a moment and try again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.resetSeconds),
            "X-RateLimit-Limit": "15",
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const { orderId } = await params;
    const body = await request.json();
    const parsed = updateOrderItemsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { guestId, items } = parsed.data;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const isRealSupabase = url.length > 0 && !url.includes("your-project.supabase.co");

    // Resolve products from DB or fallback catalog
    let productMap = new Map<string, any>();
    if (isRealSupabase) {
      const supabase = createAdminClient();
      const { data: dbProducts } = await supabase
        .from("products")
        .select("id, name, category, image_url, price_php, stock_qty, unit_type, is_active")
        .in("id", items.map((i) => i.productId));

      if (dbProducts && dbProducts.length > 0) {
        productMap = new Map(dbProducts.map((p) => [p.id, p]));
      }
    }

    if (productMap.size === 0) {
      const { getProducts } = await import("@/lib/products.api");
      const fallbackList = await getProducts();
      productMap = new Map(fallbackList.map((p) => [p.id, p]));
    }

    let totalOrderPHP = 0;
    const validatedItems: {
      id: string;
      order_id: string;
      product_id: string;
      quantity: number;
      unit_type: string;
      unit_price_php: number;
      line_total_php: number;
      product: { name: string; category: string; image_url: string | null };
    }[] = [];

    for (const item of items) {
      const prod = productMap.get(item.productId);
      if (!prod || !prod.is_active) {
        return NextResponse.json(
          { ok: false, error: "One of the selected products is no longer available." },
          { status: 400 }
        );
      }
      if (prod.stock_qty < item.quantity) {
        return NextResponse.json(
          {
            ok: false,
            error: `Only ${prod.stock_qty} available for "${prod.name}".`,
          },
          { status: 400 }
        );
      }
      const lineTotal = prod.price_php * item.quantity;
      totalOrderPHP += lineTotal;
      validatedItems.push({
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: prod.id,
        quantity: item.quantity,
        unit_type: prod.unit_type,
        unit_price_php: prod.price_php,
        line_total_php: lineTotal,
        product: {
          name: prod.name,
          category: prod.category,
          image_url: prod.image_url ?? null,
        },
      });
    }

    const issuedAt = new Date().toISOString();
    const { signQRPayload } = await import("@/lib/qr");
    const signature = signQRPayload(orderId, totalOrderPHP, issuedAt);
    const qrPayloadObj: QRPayload = {
      orderId,
      totalPhp: totalOrderPHP,
      issuedAt,
      signature,
    };
    const qrPayloadStr = JSON.stringify(qrPayloadObj);

    if (isRealSupabase) {
      const supabase = createAdminClient();

      // IDOR Prevention: Scope order lookup by BOTH id AND guest_id; mask mismatch as 404
      const { data: existingOrder } = await supabase
        .from("orders")
        .select("id, guest_id, status, order_type")
        .eq("id", orderId)
        .eq("guest_id", guestId)
        .single();

      if (!existingOrder) {
        return NextResponse.json(
          { ok: false, error: "Order not found" },
          { status: 404 }
        );
      }

      if (existingOrder.status !== "pending") {
        return NextResponse.json(
          {
            ok: false,
            error: "This Order Slip can no longer be edited because payment has already been processed.",
          },
          { status: 409 }
        );
      }

      const amountPaid = existingOrder.order_type === "complimentary" ? 0 : totalOrderPHP;

      const { error: updateOrderError } = await supabase
        .from("orders")
        .update({
          total_price_php: totalOrderPHP,
          amount_paid_php: amountPaid,
          qr_payload: qrPayloadStr,
        })
        .eq("id", orderId)
        .eq("guest_id", guestId);

      if (updateOrderError) {
        return NextResponse.json(
          { ok: false, error: "Failed to update Order Slip totals." },
          { status: 500 }
        );
      }

      await supabase.from("order_items").delete().eq("order_id", orderId);

      const { error: insertItemsError } = await supabase
        .from("order_items")
        .insert(
          validatedItems.map(({ product: _product, ...dbRow }) => dbRow)
        );

      if (insertItemsError) {
        return NextResponse.json(
          { ok: false, error: "Failed to update Order Slip items." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          orderId,
          total_price_php: totalOrderPHP,
          amount_paid_php: totalOrderPHP,
          qr_payload: qrPayloadStr,
          items: validatedItems,
        },
      },
      {
        headers: {
          "X-RateLimit-Limit": "15",
          "X-RateLimit-Remaining": String(rl.remaining),
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update order items" },
      { status: 500 }
    );
  }
}
