"use client";

import { useEffect, useRef, useState, useCallback, Component } from "react";
import Link from "next/link";
import {
  formatPHP,
  breakdownRiceQty,
  type Order,
  type OrderItem,
  type Product,
} from "@/types";
import {
  loadOrderRecord,
  saveOrderRecord,
  isOrderActive,
} from "@/lib/active-order";
import {
  Check,
  ArrowLeft,
  RefreshCw,
  Download,
  AlertCircle,
  Pencil,
  Plus,
  Minus,
  Trash2,
  MapPin,
  ExternalLink,
  X,
} from "lucide-react";

interface OrderReceiptClientProps {
  order: Order;
  items: OrderItem[];
  fromServer?: boolean;
  catalogProducts?: Product[];
}

class ReceiptErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <AlertCircle size={36} className="mx-auto mb-3 text-red-600" />
          <h2 className="text-lg font-semibold text-neutral-900">
            Order Slip Temporarily Unavailable
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Your order is saved. Tap below to reload your Order Slip.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-xl bg-[#009639] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Reload Order Slip
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface DraftItem {
  productId: string;
  name: string;
  category: string;
  unitType: OrderItem["unit_type"];
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

function OrderReceiptClientInternal({
  order: initialOrder,
  items: initialItems,
  fromServer = false,
  catalogProducts = [],
}: OrderReceiptClientProps) {
  const [order, setOrder] = useState<Order>(initialOrder);
  const [itemList, setItemList] = useState<OrderItem[]>(initialItems || []);
  const [guestId, setGuestId] = useState<string>(initialOrder.guest_id || "guest");
  const [refreshing, setRefreshing] = useState(false);

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSavedFlash, setEditSavedFlash] = useState(false);
  const [showCompletePopup, setShowCompletePopup] = useState(false);
  const prevStatusRef = useRef<string | undefined>(initialOrder?.status);

  // Trigger "Transaction Complete" pop-up automatically when live status transitions to completed
  useEffect(() => {
    if (prevStatusRef.current !== "completed" && order?.status === "completed") {
      setShowCompletePopup(true);
    }
    prevStatusRef.current = order?.status;
  }, [order?.status]);

  // Hydrate from localStorage on mount so refresh / mobile reopen NEVER loses customer name, items, or guestId
  useEffect(() => {
    const cached = loadOrderRecord(initialOrder.id);
    if (cached) {
      if (cached.guestId) setGuestId(cached.guestId);
      if (!fromServer) {
        setOrder(cached.order);
        setItemList(cached.items);
      } else {
        // Merge authoritative server order with cached guestId & keep localStorage fresh
        saveOrderRecord({
          order: initialOrder,
          items: initialItems.length > 0 ? initialItems : cached.items,
          guestId: cached.guestId || initialOrder.guest_id || "guest",
          updatedAt: new Date().toISOString(),
        });
      }
    } else if (initialOrder?.id) {
      saveOrderRecord({
        order: initialOrder,
        items: initialItems,
        guestId: initialOrder.guest_id || "guest",
        updatedAt: new Date().toISOString(),
      });
    }
  }, [initialOrder, initialItems, fromServer]);

  const handleRefreshStatus = useCallback(async () => {
    if (!order?.id) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
      if (res.ok) {
        const result = await res.json();
        if (result.ok && result.data && result.data.id) {
          const { items: fetchedItems, ...fetchedOrder } = result.data;
          setOrder((prev) => {
            const merged = { ...prev, ...fetchedOrder };
            const nextItems =
              Array.isArray(fetchedItems) && fetchedItems.length > 0
                ? fetchedItems
                : itemList;
            saveOrderRecord({
              order: merged,
              items: nextItems,
              guestId,
              updatedAt: new Date().toISOString(),
            });
            return merged;
          });
          if (Array.isArray(fetchedItems) && fetchedItems.length > 0) {
            setItemList(fetchedItems);
          }
        }
      }
    } catch {
      // Ignore temporary offline / mobile signal drops
    } finally {
      setRefreshing(false);
    }
  }, [order?.id, guestId, itemList]);

  // Auto-poll every 8 seconds while the order is active (and not currently editing)
  useEffect(() => {
    if (!order?.id || !isOrderActive(order.status) || isEditing) return;
    const interval = setInterval(() => {
      handleRefreshStatus();
    }, 8000);
    return () => clearInterval(interval);
  }, [order?.id, order?.status, isEditing, handleRefreshStatus]);

  const handleDownloadPDF = async () => {
    try {
      const { generatePDFReceipt } = await import("@/lib/pdf-receipt");
      generatePDFReceipt(order, itemList);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  // Start editing items on this existing Order Slip
  const beginEditing = () => {
    setEditError(null);
    setShowAddPicker(false);
    const productLookup = new Map(catalogProducts.map((p) => [p.id, p]));
    const initialDraft: DraftItem[] = itemList.map((item) => {
      const catProd = productLookup.get(item.product_id);
      return {
        productId: item.product_id,
        name: item.product?.name || catProd?.name || "Agricultural Item",
        category: item.product?.category || catProd?.category || "other",
        unitType: item.unit_type,
        unitPrice: Number(item.unit_price_php || catProd?.price_php || 0),
        quantity: Number(item.quantity || 1),
        maxStock: catProd?.stock_qty ?? Math.max(99, Number(item.quantity || 1)),
      };
    });
    setDraftItems(initialDraft);
    setIsEditing(true);
  };

  const adjustDraftQty = (productId: string, delta: number) => {
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item;
        const nextQty = Math.max(1, Math.min(item.maxStock, item.quantity + delta));
        return { ...item, quantity: nextQty };
      })
    );
  };

  const removeDraftItem = (productId: string) => {
    setDraftItems((prev) => {
      if (prev.length <= 1) {
        setEditError("Keep at least 1 product on your Order Slip.");
        return prev;
      }
      setEditError(null);
      return prev.filter((item) => item.productId !== productId);
    });
  };

  const addCatalogProductToDraft = (prod: Product) => {
    setEditError(null);
    setDraftItems((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id
            ? { ...i, quantity: Math.min(i.maxStock, i.quantity + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          category: prod.category,
          unitType: prod.unit_type,
          unitPrice: prod.price_php,
          quantity: 1,
          maxStock: prod.stock_qty,
        },
      ];
    });
    setShowAddPicker(false);
  };

  const handleSaveEdits = async () => {
    if (draftItems.length === 0) {
      setEditError("Keep at least 1 product on your Order Slip.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);

    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId,
          items: draftItems.map((d) => ({
            productId: d.productId,
            quantity: d.quantity,
          })),
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.ok) {
        throw new Error(result.error || "Could not save changes.");
      }

      const updatedTotal = Number(result.data.total_price_php);
      const updatedItems: OrderItem[] = result.data.items;
      const updatedOrder: Order = {
        ...order,
        total_price_php: updatedTotal,
        amount_paid_php:
          order.order_type === "complimentary" ? 0 : updatedTotal,
        qr_payload: result.data.qr_payload || order.qr_payload,
      };

      setOrder(updatedOrder);
      setItemList(updatedItems);
      saveOrderRecord({
        order: updatedOrder,
        items: updatedItems,
        guestId,
        updatedAt: new Date().toISOString(),
      });

      setIsEditing(false);
      setShowAddPicker(false);
      setEditSavedFlash(true);
      setTimeout(() => setEditSavedFlash(false), 2500);
    } catch (err: any) {
      setEditError(err.message || "Failed to update Order Slip.");
    } finally {
      setSavingEdit(false);
    }
  };

  const isCompleted = order?.status === "completed";
  const isEditable = order?.status === "pending";
  const shortSlipCode = `#${(order?.id || "").slice(0, 8).toUpperCase()}`;

  const draftTotal = draftItems.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );
  const displayedTotal = isEditing
    ? draftTotal
    : Number(order?.total_price_php || 0);

  const addableProducts = catalogProducts.filter(
    (p) =>
      p.stock_qty > 0 && !draftItems.some((draft) => draft.productId === p.id)
  );

  // Real-world 2-stage workflow:
  // 1. Customer pays at CLSU Cashier (independent office) & receives Official Receipt (OR)
  // 2. Customer brings OR to CRRDC Seed Laboratory, where staff verify OR, release items, & complete the order
  const heroTitle = isCompleted
    ? "Transaction Complete"
    : `Pay ${formatPHP(displayedTotal).replace(".00", "")} at CLSU Cashier, then claim at Seed Lab`;

  const seedLabMapsUrl =
    "https://www.google.com/maps/search/?api=1&query=15.728146,120.926988";

  const steps = [
    { label: "Order Slip Ready", done: true, active: false },
    { label: "Verify OR & Claim at Seed Lab", done: isCompleted, active: !isCompleted },
  ];

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-neutral-900">
      <div className="mx-auto max-w-xl px-4 sm:px-6 pt-6 pb-20">
        {/* Quiet Back Link */}
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Shop</span>
        </Link>

        {/* 1. One Clear Plain-Language Next Step */}
        <div className="mt-5 rounded-2xl bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.045)]">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
              {heroTitle}
            </h1>

            <span className="mt-1 shrink-0 font-mono text-xs font-semibold text-neutral-500">
              {shortSlipCode}
            </span>
          </div>

          {isCompleted ? (
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              Verified by CRRDC Seed Laboratory staff. Your items and receipt
              have been released — thank you!
            </p>
          ) : (
            <ol className="mt-3 space-y-1.5 text-sm leading-relaxed text-neutral-600">
              <li>
                <span className="font-semibold text-neutral-900">1.</span> Go to
                the{" "}
                <span className="font-medium text-neutral-900">
                  CLSU Cashier&apos;s Office
                </span>
                , tell the cashier the CRRDC items and quantities listed below,
                pay in cash, and get your Official Receipt (OR).
              </li>
              <li>
                <span className="font-semibold text-neutral-900">2.</span>{" "}
                Present your Official Receipt (OR) and this Order Slip at the{" "}
                <span className="font-medium text-neutral-900">
                  CRRDC Seed Laboratory
                </span>{" "}
                — staff will verify it, hand over your items, and confirm your
                order as complete.
              </li>
            </ol>
          )}

          <div className="mt-3.5">
            <a
              href={seedLabMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-200"
            >
              <MapPin size={13} className="text-[#009639]" aria-hidden="true" />
              <span>View in maps</span>
              <ExternalLink size={11} className="text-neutral-500" aria-hidden="true" />
            </a>
          </div>

          {/* Compact 2-Step Visual Progress Bar */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-5">
            {steps.map((step, idx) => (
              <div key={step.label} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    step.done
                      ? "bg-[#009639] text-white"
                      : step.active
                      ? "bg-neutral-900 text-white"
                      : "bg-neutral-100 text-neutral-400"
                  }`}
                >
                  {step.done ? <Check size={14} /> : idx + 1}
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-medium ${
                    step.done || step.active
                      ? "text-neutral-900"
                      : "text-neutral-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Single Clean Order Slip Card */}
        <div className="mt-4 rounded-2xl bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.045)]">
          {/* Slip Header: Customer & Amount */}
          <div className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-5">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500">Order Slip</p>
              <p className="mt-0.5 text-base font-semibold text-neutral-900 truncate">
                {order?.customer_name || "Customer"}
              </p>
              {order?.billing_number && (
                <p className="mt-1 text-xs font-medium text-[#009639]">
                  OR Ref: {order.billing_number}
                </p>
              )}
              {order?.preferred_pickup_date && (
                <p className="mt-0.5 text-xs text-neutral-500">
                  Pickup: {order.preferred_pickup_date}
                </p>
              )}
            </div>

            <div className="text-right shrink-0">
              <p className="text-xs text-neutral-500">Total to Pay</p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-neutral-900">
                {order?.order_type === "complimentary"
                  ? "₱0"
                  : formatPHP(displayedTotal).replace(".00", "")}
              </p>
            </div>
          </div>

          {/* Items List + Inline Edit Mode */}
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-neutral-900">
                Your Items
              </h2>

              {isEditable && !isEditing && (
                <button
                  type="button"
                  onClick={beginEditing}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800 transition hover:bg-neutral-200"
                >
                  <Pencil size={12} aria-hidden="true" />
                  <span>Edit items</span>
                </button>
              )}

              {editSavedFlash && !isEditing && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#009639]">
                  <Check size={13} />
                  Updated
                </span>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-3">
                {draftItems.map((item) => {
                  const isRiceKg = item.unitType === "kg";
                  const step = isRiceKg ? 5 : 1;
                  return (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {formatPHP(item.unitPrice).replace(".00", "")} /{" "}
                          {isRiceKg ? "kg" : item.unitType}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustDraftQty(item.productId, -step)}
                          disabled={item.quantity <= 1}
                          aria-label={`Reduce ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 disabled:opacity-35"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustDraftQty(item.productId, step)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label={`Add more ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 disabled:opacity-35"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDraftItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="ml-1 cursor-pointer p-1 text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Add another product directly onto this same Order Slip */}
                {addableProducts.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowAddPicker((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#009639] hover:underline"
                    >
                      <Plus size={14} />
                      <span>
                        {showAddPicker
                          ? "Hide product list"
                          : "Add another product"}
                      </span>
                    </button>

                    {showAddPicker && (
                      <div className="mt-2.5 max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2">
                        {addableProducts.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => addCatalogProductToDraft(prod)}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-neutral-50"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-neutral-900">
                                {prod.name}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {prod.stock_qty} available
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-neutral-900">
                              + {formatPHP(prod.price_php).replace(".00", "")}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {editError && (
                  <p className="text-xs font-medium text-red-600">{editError}</p>
                )}

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={handleSaveEdits}
                    className="flex-1 cursor-pointer rounded-xl bg-[#009639] py-2.5 text-xs font-semibold text-white transition hover:bg-[#007a2e] disabled:opacity-60"
                  >
                    {savingEdit ? "Saving..." : "Save Changes to Slip"}
                  </button>
                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={() => {
                      setIsEditing(false);
                      setShowAddPicker(false);
                      setEditError(null);
                    }}
                    className="cursor-pointer rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {itemList.length === 0 ? (
                  <p className="py-3 text-xs text-neutral-500">
                    Loading your order items...
                  </p>
                ) : (
                  itemList.map((item) => {
                    const isRice = item?.unit_type === "kg";
                    const breakdown = isRice
                      ? breakdownRiceQty(item?.quantity)
                      : null;
                    return (
                      <div
                        key={item?.id || item?.product_id}
                        className="flex items-baseline justify-between gap-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900">
                            {item?.product?.name || "Agricultural Item"}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {item?.quantity || 1}{" "}
                            {isRice ? "kg" : item?.unit_type || "unit"} &times;{" "}
                            {formatPHP(item?.unit_price_php).replace(".00", "")}
                            {isRice && breakdown && breakdown.sacks > 0
                              ? ` (${breakdown.sacks} sack${breakdown.sacks > 1 ? "s" : ""}${breakdown.looseKg > 0 ? ` + ${breakdown.looseKg} kg` : ""})`
                              : ""}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-semibold text-neutral-900">
                          {formatPHP(item?.line_total_php).replace(".00", "")}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Primary Download Slip CTA */}
          {!isEditing && (
            <div className="mt-6 border-t border-neutral-100 pt-5">
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009639] text-sm font-semibold text-white transition hover:bg-[#007a2e]"
              >
                <Download size={16} aria-hidden="true" />
                <span>
                  {isCompleted
                    ? "Download Official Receipt (PDF)"
                    : "Download Order Slip (PDF)"}
                </span>
              </button>

              {isCompleted && (
                <Link
                  href="/shop"
                  className="mt-2.5 flex h-11 w-full items-center justify-center rounded-xl bg-neutral-900 text-sm font-semibold text-white transition hover:bg-neutral-800"
                >
                  Back to Shop
                </Link>
              )}

              <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-neutral-400">
                <span>
                  {isCompleted
                    ? "Transaction completed at CRRDC Seed Laboratory."
                    : "Saved on this device until claimed."}
                </span>
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={handleRefreshStatus}
                    disabled={refreshing}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-neutral-600 hover:text-neutral-900 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={12}
                      className={refreshing ? "animate-spin" : ""}
                      aria-hidden="true"
                    />
                    <span>Check status</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transaction Complete Pop-Up Modal (appears live once Seed Lab staff confirms release) */}
      {showCompletePopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transaction-complete-title"
          className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={() => setShowCompletePopup(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowCompletePopup(false)}
              aria-label="Close popup"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 hover:text-neutral-900"
            >
              <X size={15} />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#009639] text-white">
              <Check size={28} strokeWidth={2.5} aria-hidden="true" />
            </div>

            <h2
              id="transaction-complete-title"
              className="mt-4 text-xl font-semibold tracking-tight text-neutral-900"
            >
              Transaction Complete
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Verified by CRRDC Seed Laboratory staff. Your items and official
              receipt have been released — thank you for your order!
            </p>

            <div className="mt-4 rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-medium text-neutral-700">
              Slip <span className="font-mono font-semibold text-neutral-900">{shortSlipCode}</span>
              {" · "}
              <span className="font-mono font-semibold text-neutral-900">
                {order?.order_type === "complimentary"
                  ? "₱0"
                  : formatPHP(displayedTotal).replace(".00", "")}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009639] text-sm font-semibold text-white transition hover:bg-[#007a2e]"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download Official Receipt (PDF)</span>
              </button>

              <Link
                href="/shop"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-neutral-900 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Back to Shop
              </Link>

              <button
                type="button"
                onClick={() => setShowCompletePopup(false)}
                className="cursor-pointer py-1.5 text-xs font-medium text-neutral-500 transition hover:text-neutral-900"
              >
                View Order Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderReceiptClient(props: OrderReceiptClientProps) {
  return (
    <ReceiptErrorBoundary>
      <OrderReceiptClientInternal {...props} />
    </ReceiptErrorBoundary>
  );
}
