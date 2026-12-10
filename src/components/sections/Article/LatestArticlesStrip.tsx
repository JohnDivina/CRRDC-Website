import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ArticleItem } from "@/data/articles";
import { LATEST_ARTICLES } from "@/data/articles";
import { ArticleImageCarousel } from "./ArticleImageCarousel";

interface LatestArticlesStripProps {
  onFeature: (article: ArticleItem) => void;
}

export function LatestArticlesStrip({ onFeature }: LatestArticlesStripProps) {
  const [rotationIndex, setRotationIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRotationIndex((current) => (current + 1) % LATEST_ARTICLES.length);
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, []);

  const visibleArticles = Array.from({ length: 4 }, (_, index) => {
    return LATEST_ARTICLES[(rotationIndex + index) % LATEST_ARTICLES.length];
  });

  return (
    <section className="py-12 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
            {visibleArticles.map((article) => (
              <motion.button
                key={article.slug}
                layout
                type="button"
                onClick={() => onFeature(article)}
                aria-label={`Feature ${article.title}`}
                className="group flex min-w-0 flex-col text-left"
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -28 }}
                transition={{
                  layout: { type: "spring", stiffness: 220, damping: 28 },
                  opacity: { duration: 0.35 },
                  x: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                }}
              >
                <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-neutral-100 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-md">
                  <ArticleImageCarousel
                    images={
                      article.images?.length ? article.images : [article.image]
                    }
                    alt={article.title}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-neutral-700 shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-[#008736]" />
                    {article.category}
                  </span>
                </div>

                <h3 className="text-sm font-bold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-[#008736]">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                  {article.description}
                </p>
                <p className="mt-2.5 text-[11px] text-neutral-400">
                  {article.date} &bull; {article.readTime}
                </p>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
