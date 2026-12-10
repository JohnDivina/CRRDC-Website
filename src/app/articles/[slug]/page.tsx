import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppNavbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/sections/Footer";
import { ALL_ARTICLES, getArticleBySlug } from "@/data/articles";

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

  return (
    <div className="flex flex-col min-h-screen bg-[#fbfcf9]">
      <AppNavbar />

      <main id="main-content" className="flex-grow pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Back link */}
          <div className="mb-6">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-[#008736]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Articles
            </Link>
          </div>

          {/* Centered Category / Page Heading (matching reference design) */}
          <h1 className="mb-10 text-center text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
            {article.category}
          </h1>

          {/* Horizontal Split Feature Card */}
          <article className="grid grid-cols-1 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm md:grid-cols-2">
            {/* Left: Rounded Image */}
            <div className="p-3 sm:p-4">
              <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-neutral-100 sm:h-80 md:h-full md:min-h-[340px]">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Right: Title, Description & Author/Date Footer */}
            <div className="flex flex-col justify-between p-6 sm:p-10">
              <div>
                <h2 className="text-2xl font-bold leading-snug tracking-tight text-neutral-900 sm:text-3xl">
                  {article.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-neutral-600">
                  {article.description}
                </p>
              </div>

              <div className="mt-8 flex items-center gap-3 text-sm text-neutral-500">
                <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-white">
                  <Image
                    src={article.authorAvatar}
                    alt={article.author}
                    fill
                    sizes="28px"
                    className="object-contain p-0.5"
                  />
                </div>
                <span className="font-medium text-neutral-900">
                  {article.author}
                </span>
                <span>&bull;</span>
                <span>{article.date}</span>
              </div>
            </div>
          </article>

          {/* Full Article Content */}
          <div className="mx-auto mt-12 max-w-4xl space-y-5 text-base leading-relaxed text-neutral-700">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
