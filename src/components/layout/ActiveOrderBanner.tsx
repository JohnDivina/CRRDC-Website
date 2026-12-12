"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import {
  loadActiveOrder,
  saveOrderRecord,
  isOrderActive,
  type PersistedOrderRecord,
} from "@/lib/active-order";
import { formatPHP } from "@/types";

export default function ActiveOrderBanner() {
  const pathname = usePathname();
  const [activeRecord, setActiveRecord] = useState<PersistedOrderRecord | null>(
    null
  );

  useEffect(() => {
    const sync = () => setActiveRecord(loadActiveOrder());
    sync();

    window.addEventListener("crrdc-active-order-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("crrdc-active-order-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [pathname]);

  // Periodically check live order status so the button disappears automatically once completed
  useEffect(() => {
    const orderId = activeRecord?.order?.id;
    if (!orderId) return;

    let cancelled = false;

    const checkStatus = () => {
      fetch(`/api/orders/${orderId}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((result) => {
          if (cancelled || !result?.ok || !result?.data?.id) return;
          const { items: fetchedItems, ...fetchedOrder } = result.data;
          const merged = { ...activeRecord.order, ...fetchedOrder };
          saveOrderRecord({
            order: merged,
            items:
              Array.isArray(fetchedItems) && fetchedItems.length > 0
                ? fetchedItems
                : activeRecord.items,
            guestId: activeRecord.guestId,
            updatedAt: new Date().toISOString(),
          });
          if (!isOrderActive(merged.status)) {
            setActiveRecord(null);
          }
        })
        .catch(() => {
          // Offline — keep saved order slip accessible
        });
    };

    checkStatus();
    const intervalId = window.setInterval(checkStatus, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activeRecord?.order?.id]);

  // Hide on admin pages, when already viewing that order slip, or once finished
  if (
    !activeRecord ||
    !isOrderActive(activeRecord.order.status) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/checkout/order/")
  ) {
    return null;
  }

  const { order, items } = activeRecord;
  const shortCode = `#${order.id.slice(0, 8).toUpperCase()}`;
  const totalQty = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);

  return (
    <Link
      href={`/checkout/order/${order.id}`}
      aria-label={`Open ongoing Order Slip ${shortCode} (${formatPHP(order.total_price_php)})`}
      title={`Ongoing Order ${shortCode} · ${formatPHP(order.total_price_php).replace(".00", "")}`}
      className="group fixed bottom-5 right-5 z-[1000] flex h-16 w-16 items-center justify-center rounded-full transition-transform duration-200 hover:-translate-y-1 active:scale-95"
    >
      {/* Smooth rotating circular progress ring indicating an ongoing transaction */}
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <circle
          cx="32"
          cy="32"
          r="29.5"
          fill="none"
          stroke="rgba(0, 150, 57, 0.22)"
          strokeWidth="2.5"
        />
        <circle
          cx="32"
          cy="32"
          r="29.5"
          fill="none"
          stroke="#009639"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="58 130"
          className="origin-center animate-spin [animation-duration:2s]"
        />
      </svg>

      {/* Inner circular cart button */}
      <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#009639] text-white shadow-[0_8px_22px_rgba(0,0,0,0.2)] transition-colors duration-200 group-hover:bg-[#007a2e]">
        <ShoppingCart size={20} aria-hidden="true" />
        {totalQty > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-bold text-white shadow-xs">
            {totalQty > 99 ? "99+" : totalQty}
          </span>
        )}
      </span>
    </Link>
  );
}
