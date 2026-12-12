// app/(shop)/checkout/order/[orderId]/page.tsx — Order Slip & live status tracking page
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { getProducts } from "@/lib/products.api";
import OrderReceiptClient from "./OrderReceiptClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { orderId } = await params;
  return {
    title: `Order Slip #${orderId.slice(0, 8).toUpperCase()} | CRRDC — CLSU`,
    description: "View and manage your CRRDC Order Slip and pickup status.",
  };
}

export default async function OrderStatusPage({ params }: PageProps) {
  const { orderId } = await params;

  let orderData: any = null;
  let lineItems: any[] = [];
  const catalogProducts = await getProducts();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const isRealSupabase = url.length > 0 && !url.includes("your-project.supabase.co");

  if (isRealSupabase) {
    try {
      const supabase = createAdminClient();
      const { data: order } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (order) {
        orderData = order;

        const { data: items } = await supabase
          .from("order_items")
          .select("*, products(name, category, image_url)")
          .eq("order_id", orderId);

        lineItems = items || [];
      }
    } catch (err) {
      console.error("Order Status Page Error:", err);
    }
  }

  const fallbackOrder = orderData || {
    id: orderId,
    guest_id: "guest",
    status: "pending",
    order_type: "regular",
    total_price_php: 0,
    amount_paid_php: 0,
    qr_payload: JSON.stringify({ orderId, totalPhp: 0, issuedAt: new Date().toISOString() }),
    created_at: new Date().toISOString(),
  };

  return (
    <OrderReceiptClient
      order={fallbackOrder}
      items={lineItems.map((i: any) => ({
        ...i,
        product: i.products
          ? {
              name: i.products.name,
              category: i.products.category,
              image_url: i.products.image_url,
            }
          : undefined,
      }))}
      fromServer={Boolean(orderData)}
      catalogProducts={catalogProducts}
    />
  );
}
