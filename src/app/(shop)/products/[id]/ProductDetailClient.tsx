"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Minus, Plus } from "lucide-react";
import type { Product } from "@/types";
import { formatPHP, breakdownRiceQty } from "@/types";
import { useCart } from "@/hooks/useCart";
import { useLanguage } from "@/components/layout/LanguageContext";

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const { t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock_qty <= 0;
  const isRiceKg = product.unit_type === "kg";
  const isRiceSack = product.unit_type === "sack";
  const riceBreakdown = isRiceKg ? breakdownRiceQty(quantity) : null;

  const unitSingular = isRiceKg
    ? "kg"
    : isRiceSack
    ? "sack"
    : product.unit_type === "packet"
    ? "pack"
    : "unit";

  const stepAmount = isRiceKg ? 5 : 1;

  const handleAddToCart = () => {
    if (isOutOfStock || quantity <= 0) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-neutral-900">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12 pt-8 pb-24">
        {/* Minimal Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex items-center gap-2 text-xs text-neutral-500"
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-neutral-900"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Shop</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-neutral-800">{product.name}</span>
        </nav>

        {/* Minimal Editorial Split (KLUR-inspired) */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Clean Product Photograph */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="relative aspect-[4/4] sm:aspect-[5/4] w-full overflow-hidden rounded-2xl bg-[#ebe9e3]">
              <img
                src={product.image_url || "/images/clsu-campus-banner.jpg"}
                alt={product.name}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = "true";
                    img.src = "/images/clsu-campus-banner.jpg";
                  }
                }}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Right: Editorial Details, Quantity & Full-Width CTA */}
          <div className="flex flex-col lg:col-span-5 lg:pt-2">
            <h1 className="text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-1.5 text-xs text-neutral-500">
              {product.specification ||
                `${formatPHP(product.price_php).replace(".00", "")} per ${unitSingular}`}
              {" · "}
              {isOutOfStock
                ? "Out of stock"
                : `${product.stock_qty} ${unitSingular}${product.stock_qty === 1 ? "" : "s"} available`}
            </p>

            {/* Minimal Quantity Row */}
            <div className="mt-8 border-y border-neutral-900/10 py-3.5">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="product-qty-input"
                  className="text-xs font-medium text-neutral-600"
                >
                  {t("quantity")} ({unitSingular})
                </label>

                <div className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.max(1, q - stepAmount))
                    }
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-900/15 text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus size={12} />
                  </button>

                  <input
                    id="product-qty-input"
                    type="number"
                    min={1}
                    max={Math.max(1, product.stock_qty)}
                    value={isOutOfStock ? 0 : quantity}
                    disabled={isOutOfStock}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) {
                        setQuantity(
                          Math.max(1, Math.min(product.stock_qty, val))
                        );
                      }
                    }}
                    className="w-12 bg-transparent text-center text-sm font-medium tabular-nums text-neutral-900 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(product.stock_qty, q + stepAmount)
                      )
                    }
                    disabled={quantity >= product.stock_qty || isOutOfStock}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-900/15 text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>

              {isRiceKg && riceBreakdown && (
                <p className="mt-2 text-right text-[11px] text-neutral-500">
                  {riceBreakdown.sacks > 0
                    ? `${riceBreakdown.sacks} ${riceBreakdown.sacks === 1 ? "sack (25 kg)" : "sacks"}`
                    : ""}
                  {riceBreakdown.sacks > 0 && riceBreakdown.looseKg > 0
                    ? " + "
                    : ""}
                  {riceBreakdown.looseKg > 0
                    ? `${riceBreakdown.looseKg} loose kg`
                    : ""}
                </p>
              )}
            </div>

            {/* Full-Width Minimal Add-to-Cart Bar */}
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                isOutOfStock
                  ? "cursor-not-allowed bg-neutral-300 text-neutral-500"
                  : added
                  ? "bg-[#009639] text-white"
                  : "bg-neutral-900 text-white hover:bg-[#009639]"
              }`}
            >
              {isOutOfStock ? (
                <span>{t("outOfStock")}</span>
              ) : added ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span>{t("addedToCart")}</span>
                </>
              ) : (
                <span>
                  {t("addToCart")} &mdash;{" "}
                  {formatPHP(product.price_php * quantity).replace(".00", "")}
                </span>
              )}
            </button>

            {/* Quiet Pickup & Unit Note */}
            <p className="mt-3 text-xs leading-relaxed text-neutral-500">
              {formatPHP(product.price_php).replace(".00", "")} per{" "}
              {unitSingular} &middot; Pickup at CRRDC, RET Complex, CLSU.
              {isRiceKg ? " 25 kg equals 1 full sack." : ""}
            </p>

            {/* Editorial Description */}
            <div className="mt-10 border-t border-neutral-900/10 pt-8">
              <h2 className="text-xs font-semibold text-neutral-900">
                About This Product
              </h2>

              <div className="mt-4 space-y-4 text-sm leading-[1.8] text-neutral-600">
                {product.description && <p>{product.description}</p>}
                <p>
                  Developed, verified, and distributed by the Crops and
                  Resources Research and Development Center at Central Luzon
                  State University.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
