"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowRight, Calendar, BookOpen } from "lucide-react";
import { ALL_ARTICLES } from "@/data/articles";

export function ArticleList() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ALL_ARTICLES.map((a) => a.category)));
    return ["All", ...unique];
  }, []);

  const filteredArticles = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    return ALL_ARTICLES.filter((article) => {
      const matchesCategory =
        selectedCategory === "All" || article.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q)
      );
    });
  }, [appliedQuery, selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(searchInput);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    setAppliedQuery(value);
  };

  const handleClear = () => {
    setSearchInput("");
    setAppliedQuery("");
    setSelectedCategory("All");
  };

  return (
    <section className="py-16 bg-[#fbfcf9] border-t border-neutral-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              All Articles
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Search and filter all CRRDC research highlights, programs, and
              publications.
            </p>
          </div>

          {/* Search Form + Button */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchInput}
                onChange={handleInputChange}
                placeholder="Search articles, topics, authors..."
                aria-label="Search articles"
                className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#008736] focus:outline-none focus:ring-2 focus:ring-[#008736]/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setAppliedQuery("");
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#008736] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006e2b]"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </form>
        </div>

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#008736] text-white shadow-xs"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-[#008736]/40 hover:text-[#008736]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Listed Articles */}
        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-neutral-900">
              No matching articles found
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Try adjusting your search keywords or clearing the category
              filter.
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="mt-4 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:border-[#008736] hover:text-[#008736]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/articles/${article.slug}`}
                className="group flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#008736]/30 hover:shadow-md sm:flex-row sm:items-center sm:gap-6 sm:p-5"
              >
                {/* Thumbnail */}
                <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-44">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 176px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                      <Calendar className="h-3 w-3" />
                      {article.date}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                      <BookOpen className="h-3 w-3" />
                      {article.readTime}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold tracking-tight text-neutral-900 transition-colors group-hover:text-[#008736]">
                    {article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-neutral-600">
                    {article.description}
                  </p>
                  <p className="mt-2 text-xs font-medium text-neutral-500">
                    By {article.author}
                  </p>
                </div>

                {/* Action Arrow */}
                <div className="hidden shrink-0 items-center justify-center rounded-full border border-neutral-200 p-2.5 text-neutral-500 transition group-hover:border-[#008736] group-hover:bg-[#008736] group-hover:text-white sm:flex">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
