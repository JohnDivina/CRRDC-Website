"use client";

import { useState } from "react";
import { Article } from "./Article";
import { LatestArticlesStrip } from "./LatestArticlesStrip";
import { FEATURED_ARTICLE, type ArticleItem } from "@/data/articles";

export function ArticlesFeature() {
  const [featuredArticle, setFeaturedArticle] = useState(FEATURED_ARTICLE);

  const featureArticle = (article: ArticleItem) => {
    setFeaturedArticle(article);
    document
      .getElementById("article")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Article article={featuredArticle} />
      <LatestArticlesStrip onFeature={featureArticle} />
      <p className="sr-only" aria-live="polite">
        Featured article: {featuredArticle.title}
      </p>
    </>
  );
}
