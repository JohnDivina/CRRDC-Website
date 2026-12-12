"use client";

import React from "react";
import Link from "next/link";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import type { Product, ProductCategory } from "@/types";
import { formatPHP } from "@/types";
import {
  IconArrowUpRight,
  IconLeaf,
  IconPackage,
  IconPlant,
  IconSeeding,
} from "@tabler/icons-react";

interface ProductsFeaturesProps {
  products: Product[];
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  seed: "Certified Seeds",
  rice: "Quality Rice",
  seedling: "Seedlings",
  other: "Agri Inputs",
};

function getCategoryIcon(category: ProductCategory) {
  switch (category) {
    case "seed":
      return <IconSeeding className="h-4 w-4 text-[#009639]" />;
    case "rice":
      return <IconLeaf className="h-4 w-4 text-[#009639]" />;
    case "seedling":
      return <IconPlant className="h-4 w-4 text-[#009639]" />;
    default:
      return <IconPackage className="h-4 w-4 text-[#009639]" />;
  }
}

function getBentoSpanClass(index: number, total: number): string {
  // Follow the signature Aceternity BentoGrid md:col-span-2 rhythm (indices 3 & 6)
  // while keeping rows cleanly balanced when the shop catalog grows or shrinks.
  if (total === 8) {
    return index === 3 ? "md:col-span-2" : "";
  }
  const mod = index % 7;
  if (mod === 3 || mod === 6) {
    return "md:col-span-2";
  }
  return "";
}

function ProductMediaHeader({ product }: { product: Product }) {
  const isOutOfStock = product.stock_qty <= 0;
  const isLowStock = product.stock_qty > 0 && product.stock_qty <= (product.low_stock_threshold ?? 10);

  return (
    <div className="relative flex flex-1 w-full h-full min-h-[10rem] overflow-hidden rounded-xl bg-neutral-100">
      <img
        src={product.image_url || "/images/clsu-campus-banner.jpg"}
        alt={product.name}
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = "true";
            img.src = "/images/clsu-campus-banner.jpg";
          }
        }}
        className="h-full w-full object-cover transition-transform duration-300 group-hover/bento:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

      {/* Solid neutral stock bubble (Anti-Slop compliant) */}
      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-800 shadow-xs">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isOutOfStock
              ? "bg-neutral-400"
              : isLowStock
              ? "bg-neutral-600"
              : "bg-[#009639]"
          }`}
        />
        {isOutOfStock
          ? "Out of stock"
          : isLowStock
          ? `Low stock · ${product.stock_qty}`
          : "In stock"}
      </span>

      {/* Solid high-contrast price tag */}
      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center rounded-full bg-neutral-900 px-2.5 py-0.5 text-xs font-bold text-white shadow-xs">
        {formatPHP(product.price_php).replace(".00", "")}
      </span>
    </div>
  );
}

export function ProductsFeatures({ products }: ProductsFeaturesProps) {
  return (
    <section
      id="products"
      className="pt-14 pb-20 bg-neutral-50/70 border-t border-neutral-200/60"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col items-center text-center">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Products &amp; Features
          </h2>

          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#009639] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#007a2e] active:scale-[0.98]"
          >
            Shop now
          </Link>
        </div>

        {/* Full-Width BentoGrid aligned with other sections */}
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
            <p className="text-sm font-semibold text-neutral-900">
              No active products available right now.
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Products added in the CRRDC Shop will automatically appear here.
            </p>
          </div>
        ) : (
          <BentoGrid className="max-w-none mx-auto md:auto-rows-[21rem]">
            {products.map((product, i) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className={`block h-full ${getBentoSpanClass(i, products.length)}`}
              >
                <BentoGridItem
                  title={
                    <span className="text-neutral-900 transition-colors group-hover/bento:text-[#009639]">
                      {product.name}
                    </span>
                  }
                  description={
                    <span className="line-clamp-2 text-neutral-600">
                      {product.specification
                        ? `${product.specification} — ${product.description || "CLSU-developed agricultural product."}`
                        : product.description || "CLSU-developed agricultural product."}
                    </span>
                  }
                  header={<ProductMediaHeader product={product} />}
                  icon={
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-600">
                        {getCategoryIcon(product.category)}
                        {CATEGORY_LABELS[product.category] || "Product"}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#009639] opacity-0 transition-opacity duration-200 group-hover/bento:opacity-100">
                        View in Shop
                        <IconArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  }
                  className="h-full cursor-pointer border-transparent shadow-[0_2px_14px_rgba(0,0,0,0.045)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)]"
                />
              </Link>
            ))}
          </BentoGrid>
        )}
      </div>
    </section>
  );
}
