"use client";

import React from "react";
import { BookOpen, Calendar } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ArticleItem } from "@/data/articles";
import { ArticleImageCarousel } from "./ArticleImageCarousel";

interface ArticleProps {
  article: ArticleItem;
}

export function Article({ article }: ArticleProps) {
  const images = article.images?.length ? article.images : [article.image];
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="article"
      className="scroll-mt-24 border-b border-neutral-200/80 bg-[#fbfcf9] pb-16 pt-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            CRRDC Articles
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Research highlights, specialized R&amp;D centers, and institutional
            updates from Central Luzon State University.
          </p>
        </div>

        <motion.article
          key={article.slug}
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.99 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          }
          className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
        >
          <div className="relative h-64 overflow-hidden bg-neutral-100 sm:h-80 lg:h-[360px]">
            <ArticleImageCarousel
              images={images}
              alt={article.title}
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072614]/85 via-[#072614]/15 to-transparent" />
            <span className="absolute bottom-5 left-5 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#006838] shadow-sm sm:bottom-7 sm:left-7">
              {article.category}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div>
              <h3 className="text-xl font-bold leading-snug tracking-tight text-neutral-900 sm:text-2xl">
                {article.title}
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-600">
                {article.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                <span>CLSU Research &amp; Extension</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {article.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {article.readTime}
                </span>
              </div>
            </div>

          </div>
        </motion.article>
      </div>
    </section>
  );
}
