import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppNavbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/sections/Footer";
import { ALL_ARTICLES, CRRDC_PERSONNEL, getArticleBySlug } from "@/data/articles";

export function generateStaticParams() {
  return ALL_ARTICLES.map((article) => ({ slug: article.slug }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const authorRole =
    article.authorRole ??
    (article.author.includes("Franz")
      ? CRRDC_PERSONNEL.franzGarcia.role
      : CRRDC_PERSONNEL.clsuResearchExtension.role);

  const articleWriterName =
    article.articleAuthor ?? CRRDC_PERSONNEL.memoEditorial.name;
  const articleWriterAvatar =
    article.articleAuthorAvatar ?? CRRDC_PERSONNEL.memoEditorial.avatar;

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9f7]">
      <AppNavbar />

      <main id="main-content" className="flex-grow pt-28 pb-20">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
          >
            <Link
              href="/articles"
              className="transition-colors hover:text-[#009639]"
            >
              Articles
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-neutral-700">{article.title}</span>
          </nav>

          {/* Article Heading */}
          <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-neutral-900 sm:text-4xl lg:text-[42px]">
            {article.title}
          </h1>

          {/* Lead Subtitle */}
          <p className="mt-4 text-base leading-relaxed text-neutral-600 sm:text-lg">
            {article.description}
          </p>

          {/* Author & Date Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-white">
                <img
                  src={article.authorAvatar}
                  alt={article.author}
                  className="h-full w-full object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-900">
                  {article.author}
                </p>
                <p className="text-xs text-neutral-500">{authorRole}</p>
              </div>
            </div>

            <p className="text-xs text-neutral-500 sm:text-sm">
              {article.date} &middot; {article.readTime}
            </p>
          </div>

          {/* Rounded Hero Image */}
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-neutral-100 shadow-xs">
            <Image
              src={article.image}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>

          {/* Clean White Reading Card */}
          <div className="mt-8 rounded-2xl border border-neutral-200/70 bg-white p-6 shadow-xs sm:p-10">
            <h2 className="text-lg font-bold leading-snug tracking-tight text-neutral-900 sm:text-xl">
              {article.title}
            </h2>

            <div className="mt-5 space-y-5 text-[15px] leading-[1.8] text-neutral-700 sm:text-base">
              {article.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Separate Article Author Credit (no boxes) */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5 text-xs text-neutral-500">
              <span className="inline-flex items-center gap-2">
                <span>Written by</span>
                <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                  <img
                    src={articleWriterAvatar}
                    alt={articleWriterName}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="font-medium text-neutral-800">
                  {articleWriterName}
                </span>
              </span>

              <span>{article.date}</span>
            </div>
          </div>

          {/* Back Link */}
          <div className="mt-8">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-[#009639]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Articles
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
