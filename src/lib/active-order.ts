// lib/active-order.ts — Persistent client storage for active Order Slips (survives refresh & mobile app close)
import type { Order, OrderItem } from "@/types";

const ACTIVE_ORDER_KEY = "crrdc-active-order-v1";
const ORDER_CACHE_PREFIX = "crrdc-order-slip-";

export interface PersistedOrderRecord {
  order: Order;
  items: OrderItem[];
  guestId: string;
  updatedAt: string;
}

export function isOrderActive(status?: string | null): boolean {
  return status !== "completed" && status !== "cancelled";
}

export function saveOrderRecord(record: PersistedOrderRecord): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify({
      ...record,
      updatedAt: new Date().toISOString(),
    });
    localStorage.setItem(`${ORDER_CACHE_PREFIX}${record.order.id}`, serialized);

    if (isOrderActive(record.order.status)) {
      localStorage.setItem(ACTIVE_ORDER_KEY, serialized);
    } else {
      const currentActive = loadActiveOrder();
      if (currentActive?.order.id === record.order.id) {
        localStorage.removeItem(ACTIVE_ORDER_KEY);
      }
    }
    window.dispatchEvent(new CustomEvent("crrdc-active-order-updated"));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadOrderRecord(orderId: string): PersistedOrderRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${ORDER_CACHE_PREFIX}${orderId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedOrderRecord;
    return parsed?.order?.id ? parsed : null;
  } catch {
    return null;
  }
}

export function loadActiveOrder(): PersistedOrderRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedOrderRecord;
    if (!parsed?.order?.id) return null;
    if (!isOrderActive(parsed.order.status)) {
      localStorage.removeItem(ACTIVE_ORDER_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveOrder(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACTIVE_ORDER_KEY);
    window.dispatchEvent(new CustomEvent("crrdc-active-order-updated"));
  } catch {
    // Ignore
  }
}
