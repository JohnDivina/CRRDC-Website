import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ALL_ARTICLES, formatCompactAuthorName } from "@/data/articles";

export function ArticlesEditorialGrid() {
  const [latestPost, ...restArticles] = ALL_ARTICLES;
  const gridArticles = restArticles.slice(0, 7);

  if (!latestPost) return null;

  return (
    <section className="bg-[#f8f9f7] pt-24 pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Featured Latest Post — Slim Horizontal Split Card */}
        <Link
          href={`/articles/${latestPost.slug}`}
          className="group grid grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-[0_2px_14px_rgba(0,0,0,0.045)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)] lg:grid-cols-12"
        >
          {/* Left: Full-bleed Photo */}
          <div className="relative h-56 w-full overflow-hidden bg-neutral-100 sm:h-64 lg:col-span-6 lg:h-[280px]">
            <Image
              src={latestPost.image}
              alt={latestPost.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>

          {/* Right: Editorial Details */}
          <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-6 lg:p-8">
            <span className="text-xs font-semibold text-[#009639]">
              Latest Post
            </span>

            <h1 className="mt-2 text-xl font-bold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-[#009639] sm:text-2xl">
              {latestPost.title}
            </h1>

            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-neutral-600">
              {latestPost.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
              <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                <img
                  src={latestPost.authorAvatar}
                  alt={latestPost.author}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="font-semibold text-neutral-800">
                {latestPost.author}
              </span>
              <span>&middot;</span>
              <span>{latestPost.date}</span>
              <span>&middot;</span>
              <span>{latestPost.readTime}</span>
            </div>
          </div>
        </Link>

        {/* Bento-Style Slim Editorial Tiles (Elongated 2-col accents) */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gridArticles.map((article, idx) => {
            const isElongated = idx === 0 || idx === 6;

            return (
              <Link
                key={article.slug}
                href={`/articles/${article.slug}`}
                className={`group flex flex-col overflow-hidden rounded-2xl bg-white p-3.5 shadow-[0_2px_14px_rgba(0,0,0,0.045)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)] ${
                  isElongated ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
              >
                {/* Fixed Slim Cover Image so elongated tiles stay sleek */}
                <div className="relative h-40 w-full overflow-hidden rounded-xl bg-neutral-100 sm:h-44">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes={
                      isElongated
                        ? "(max-width: 1024px) 100vw, 66vw"
                        : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    }
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                {/* Compact Card Body */}
                <div className="flex flex-1 flex-col justify-between pt-3.5">
                  <div>
                    <h2 className="text-[15px] font-bold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-[#009639] sm:text-base">
                      {article.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                      {article.description}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                    <span className="shrink-0">
                      {article.date} &middot; {article.readTime}
                    </span>
                    <span
                      title={article.author}
                      className="inline-flex shrink-0 items-center gap-1.5 font-medium text-neutral-600"
                    >
                      <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                        <img
                          src={article.authorAvatar}
                          alt={article.author}
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className="whitespace-nowrap">
                        {isElongated
                          ? article.author
                          : formatCompactAuthorName(article.author)}
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
