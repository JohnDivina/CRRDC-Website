"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  X,
  ArrowUpRight,
  Calendar,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ALL_ARTICLES } from "@/data/articles";

const ITEMS_PER_PAGE = 5;

export function ArticleList() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredArticles = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    if (!q) return ALL_ARTICLES;
    return ALL_ARTICLES.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        (article.articleAuthor?.toLowerCase().includes(q) ?? false)
    );
  }, [appliedQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredArticles.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredArticles, safePage]);

  const startIndex =
    filteredArticles.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(safePage * ITEMS_PER_PAGE, filteredArticles.length);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(searchInput);
    setCurrentPage(1);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    setAppliedQuery(value);
    setCurrentPage(1);
  };

  const handleClear = () => {
    setSearchInput("");
    setAppliedQuery("");
    setCurrentPage(1);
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
          </div>

          {/* Search Form */}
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
                className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#009639] focus:outline-none focus:ring-2 focus:ring-[#009639]/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#009639] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#007a2e]"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </form>
        </div>

        {/* Paginated Listed Articles */}
        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-neutral-900">
              No matching articles found
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Try adjusting your search keywords to explore more publications.
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="mt-4 cursor-pointer rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:text-[#009639] hover:shadow-sm"
            >
              Reset search
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {paginatedArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/articles/${article.slug}`}
                  className="group flex w-full flex-col gap-4 rounded-2xl bg-white p-4 text-left shadow-[0_2px_14px_rgba(0,0,0,0.045)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)] sm:flex-row sm:items-stretch sm:gap-6 sm:p-5"
                >
                  {/* Thumbnail */}
                  <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-auto sm:min-h-[7.5rem] sm:w-44">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Details + Bottom-Right Personnel Credit */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                            <Calendar className="h-3 w-3" />
                            {article.date}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                            <BookOpen className="h-3 w-3" />
                            {article.readTime}
                          </span>
                        </div>

                        <div className="hidden shrink-0 items-center justify-center rounded-full border border-neutral-200 p-2 text-neutral-500 transition group-hover:border-[#009639] group-hover:bg-[#009639] group-hover:text-white sm:flex">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </div>
                      </div>

                      <h3 className="mt-2 text-lg font-bold tracking-tight text-neutral-900 transition-colors group-hover:text-[#009639]">
                        {article.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-neutral-600">
                        {article.description}
                      </p>
                    </div>

                    {/* Bottom-Right Personnel Avatar + Name */}
                    <div className="mt-3 flex items-center justify-end">
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600">
                        <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                          <img
                            src={article.authorAvatar}
                            alt={article.author}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <span>{article.author}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination Bar */}
            <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-neutral-200/80 pt-6 sm:flex-row">
              <p className="text-xs text-neutral-500">
                Showing{" "}
                <span className="font-semibold text-neutral-800">
                  {startIndex}–{endIndex}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-neutral-800">
                  {filteredArticles.length}
                </span>{" "}
                articles
              </p>

              <nav
                aria-label="Articles pagination"
                className="flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:text-[#009639] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => {
                    const isCurrent = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`h-8 w-8 cursor-pointer rounded-full text-xs font-semibold transition ${
                          isCurrent
                            ? "bg-[#009639] text-white shadow-xs"
                            : "bg-white text-neutral-700 shadow-xs hover:-translate-y-0.5 hover:text-[#009639] hover:shadow-sm"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage === totalPages}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:text-[#009639] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </nav>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
