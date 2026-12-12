"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Heart, Plus, Minus, Check, X } from "lucide-react";
import type { Product } from "@/types";
import { formatPHP } from "@/types";
import { useCart } from "@/hooks/useCart";
import CartModal from "./CartModal";
import AddToCartModal from "./AddToCartModal";
import FavoritesModal from "./FavoritesModal";

interface MobileStorefrontProps {
  initialProducts: Product[];
}

type SortOption = "popular" | "price-asc" | "price-desc" | "name-asc";
type CategoryKey = "all" | "seeds" | "rice" | "seedlings" | "favorites";

const UNIT_LABELS: Record<string, string> = {
  packet: "pack",
  kg: "kg",
  sack: "sack",
  unit: "unit",
};

export default function MobileStorefront({ initialProducts }: MobileStorefrontProps) {
  const { addItem } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [displayCount, setDisplayCount] = useState(12);

  // Modals
  const [cartModalOpen, setCartModalOpen] = useState(false);
  const [favoritesModalOpen, setFavoritesModalOpen] = useState(false);
  const [addToCartModalData, setAddToCartModalData] = useState<{
    product: Product;
    quantity: number;
  } | null>(null);

  // Wishlist, Quantities & Feedback
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("openCart") === "true") setCartModalOpen(true);
      if (params.get("openFavorites") === "true") setFavoritesModalOpen(true);
    }

    const onOpenCart = () => setCartModalOpen(true);
    const onOpenFav = () => setFavoritesModalOpen(true);
    window.addEventListener("crrdc-open-cart", onOpenCart);
    window.addEventListener("crrdc-open-favorites", onOpenFav);
    return () => {
      window.removeEventListener("crrdc-open-cart", onOpenCart);
      window.removeEventListener("crrdc-open-favorites", onOpenFav);
    };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crrdc-wishlist");
      if (saved) setWishlist(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const toggleWishlist = (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem("crrdc-wishlist", JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("crrdc-wishlist-updated"));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleQtyChange = (
    productId: string,
    delta: number,
    maxStock: number,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = Math.max(1, Math.min(maxStock, current + delta));
      return { ...prev, [productId]: next };
    });
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock_qty <= 0) return;

    const qty = quantities[product.id] || 1;
    addItem(product, qty);

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1200);

    setAddToCartModalData({ product, quantity: qty });
  };

  const filteredProducts = useMemo(() => {
    return initialProducts.filter((p) => {
      if (selectedCategory !== "all") {
        if (selectedCategory === "favorites" && !wishlist.includes(p.id)) return false;
        if (selectedCategory === "seeds" && p.category !== "seed") return false;
        if (selectedCategory === "rice" && p.category !== "rice") return false;
        if (selectedCategory === "seedlings" && p.category !== "seedling") return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.specification || "").toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [initialProducts, selectedCategory, searchQuery, wishlist]);

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "popular") {
      list.sort((a, b) => (b.is_popular ? 1 : 0) - (a.is_popular ? 1 : 0));
    } else if (sortBy === "price-asc") {
      list.sort((a, b) => a.price_php - b.price_php);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price_php - a.price_php);
    } else if (sortBy === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [filteredProducts, sortBy]);

  const displayedProducts = sortedProducts.slice(0, displayCount);
  const hasMore = displayCount < sortedProducts.length;

  const categories: { key: CategoryKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "seeds", label: "Seeds" },
    { key: "rice", label: "Rice" },
    { key: "seedlings", label: "Seedlings" },
    { key: "favorites", label: wishlist.length > 0 ? `Saved (${wishlist.length})` : "Saved" },
  ];

  return (
    <div className="storefront-page-container min-h-screen bg-[#f4f3ef] text-neutral-900">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 pt-10 pb-24">
        {/* Minimal Top Navigation & Search Strip */}
        <div className="mb-12 flex flex-col gap-6 border-b border-neutral-900/10 pb-6 md:flex-row md:items-end md:justify-between">
          {/* Category Text Links */}
          <nav
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`cursor-pointer pb-1.5 text-sm transition-colors ${
                    isActive
                      ? "border-b border-neutral-900 font-medium text-neutral-900"
                      : "border-b border-transparent text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                size={14}
                className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="w-full border-b border-neutral-900/15 bg-transparent py-1.5 pl-5 pr-6 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-neutral-900"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="cursor-pointer border-b border-neutral-900/15 bg-transparent py-1.5 text-xs text-neutral-600 focus:border-neutral-900 focus:outline-none"
            >
              <option value="popular">Sort: Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A–Z</option>
            </select>
          </div>
        </div>

        {/* Minimal Gallery Product Grid */}
        {displayedProducts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-base font-medium text-neutral-900">
              No products found
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              {selectedCategory === "favorites"
                ? "Save items with the heart icon to view them here."
                : "Try another keyword or clear your filter."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="mt-6 cursor-pointer border-b border-neutral-900 pb-0.5 text-xs font-medium text-neutral-900 transition hover:text-[#009639] hover:border-[#009639]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {displayedProducts.map((product) => {
              const isOutOfStock = product.stock_qty <= 0;
              const isFavorited = wishlist.includes(product.id);
              const currentQty = quantities[product.id] || 1;
              const isAdded = !!addedIds[product.id];
              const unitLabel = UNIT_LABELS[product.unit_type] || "unit";

              return (
                <article
                  key={product.id}
                  className={`group flex flex-col ${isOutOfStock ? "opacity-75" : ""}`}
                >
                  {/* Clean Editorial Product Stage */}
                  <div className="relative aspect-[4/4] w-full overflow-hidden rounded-xl bg-[#ebe9e3]">
                    <Link
                      href={`/products/${product.id}`}
                      className="block h-full w-full"
                    >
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
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </Link>

                    {/* Subtle Save Button */}
                    <button
                      type="button"
                      onClick={(e) => toggleWishlist(product.id, e)}
                      aria-label={isFavorited ? "Remove from saved" : "Save product"}
                      className={`absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/85 backdrop-blur-xs transition-opacity duration-200 ${
                        isFavorited
                          ? "opacity-100 text-neutral-900"
                          : "opacity-0 text-neutral-600 group-hover:opacity-100 hover:text-neutral-900"
                      }`}
                    >
                      <Heart
                        size={14}
                        fill={isFavorited ? "#171717" : "none"}
                        strokeWidth={1.75}
                      />
                    </button>

                    {isOutOfStock && (
                      <span className="pointer-events-none absolute bottom-3 left-3 bg-neutral-900/85 px-2.5 py-1 text-[10px] font-medium tracking-widest text-white uppercase">
                        Sold out
                      </span>
                    )}
                  </div>

                  {/* Minimalist Info Row: Name + Price (KLUR rhythm) */}
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <Link
                      href={`/products/${product.id}`}
                      className="min-w-0 text-[15px] font-medium tracking-tight text-neutral-900 transition-colors hover:text-[#009639]"
                    >
                      <h2 className="truncate">{product.name}</h2>
                    </Link>
                    <span className="shrink-0 text-[15px] font-normal tabular-nums text-neutral-900">
                      {formatPHP(product.price_php).replace(".00", "")}
                    </span>
                  </div>

                  {/* Quiet Specification & Stock Line */}
                  <div className="mt-1 flex items-center justify-between gap-3 text-xs text-neutral-500">
                    <p className="truncate">
                      {product.specification || product.description || "CLSU Certified Product"}
                    </p>
                    <span className="shrink-0 text-[11px] text-neutral-400">
                      {isOutOfStock ? "Out of stock" : `${product.stock_qty} avail.`}
                    </span>
                  </div>

                  {/* Minimalistic Quantity & Add to Cart Row */}
                  <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-neutral-900/10 pt-3">
                    {/* Hairline Quantity Stepper */}
                    <div
                      className={`inline-flex items-center gap-2 ${
                        isOutOfStock ? "pointer-events-none opacity-40" : ""
                      }`}
                    >
                      <button
                        type="button"
                        disabled={isOutOfStock || currentQty <= 1}
                        onClick={(e) =>
                          handleQtyChange(product.id, -1, product.stock_qty, e)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-900/15 text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="min-w-[1.5rem] text-center text-xs font-medium tabular-nums text-neutral-900">
                        {isOutOfStock ? 0 : currentQty}
                      </span>
                      <button
                        type="button"
                        disabled={isOutOfStock || currentQty >= product.stock_qty}
                        onClick={(e) =>
                          handleQtyChange(product.id, 1, product.stock_qty, e)
                        }
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-900/15 text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Plus size={11} />
                      </button>
                      <span className="text-[11px] text-neutral-400">
                        {unitLabel}
                      </span>
                    </div>

                    {/* Minimal Add to Cart Button */}
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(e) => handleAddToCart(product, e)}
                      aria-label={`Add ${product.name} to cart`}
                      className={`inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide transition-colors ${
                        isOutOfStock
                          ? "cursor-not-allowed bg-neutral-300 text-neutral-500"
                          : isAdded
                          ? "bg-[#009639] text-white"
                          : "bg-neutral-900 text-white hover:bg-[#009639]"
                      }`}
                    >
                      {isOutOfStock ? (
                        <span>Sold Out</span>
                      ) : isAdded ? (
                        <>
                          <Check size={13} />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Cart</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Load More */}
        {hasMore && (
          <div className="mt-16 text-center">
            <button
              type="button"
              onClick={() => setDisplayCount((prev) => prev + 6)}
              className="cursor-pointer border border-neutral-900/20 px-6 py-2.5 text-xs font-medium tracking-wide text-neutral-800 transition hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              Load more
            </button>
          </div>
        )}
      </div>

      {/* Preserved Cart & Favorites Modals */}
      <AddToCartModal
        isOpen={!!addToCartModalData}
        product={addToCartModalData?.product || null}
        quantity={addToCartModalData?.quantity || 1}
        onClose={() => setAddToCartModalData(null)}
        onViewCart={() => {
          setAddToCartModalData(null);
          setCartModalOpen(true);
        }}
      />

      <CartModal
        isOpen={cartModalOpen}
        onClose={() => setCartModalOpen(false)}
      />

      <FavoritesModal
        isOpen={favoritesModalOpen}
        onClose={() => setFavoritesModalOpen(false)}
        favoriteIds={wishlist}
        products={initialProducts}
        onRemoveFavorite={toggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setCartModalOpen(true)}
      />
    </div>
  );
}
