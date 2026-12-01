"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ParallaxHeroImages } from "@/components/ui/parallax-hero-images";

// Curated 6 pictures for the hero parallax
const heroImages = [
  "/images/hero/crrdc-hero-01.jpg",
  "/images/hero/crrdc-hero-02.jpg",
  "/images/hero/crrdc-hero-03.jpg",
  "/images/hero/crrdc-hero-04.jpg",
  "/images/hero/crrdc-hero-05.jpg",
  "/images/hero/crrdc-hero-06.jpg",
];

export function Hero() {
  return (
    <section
      id="about"
      className="relative flex min-h-[84dvh] sm:min-h-[88dvh] w-full items-center justify-center overflow-hidden bg-[#fbfcf9] pt-24 pb-16"
    >
      {/* Hero Background Image (80% opacity) */}
      <Image
        src="/images/hero/background.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none z-0 object-cover object-center opacity-80"
      />

      {/* Aceternity — Parallax Hero Images (6 images, edge-focus) */}
      <ParallaxHeroImages images={heroImages} variant="edge-focus" />

      {/* Central Content */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 text-center">
        <h1
          className="text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl md:text-[3.25rem]"
          style={{
            textShadow:
              "0 2px 14px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.35)",
          }}
        >
          Crops and Resources Research
          <br />
          &amp; <span className="text-[#22c55e]">Development Center</span>
        </h1>

        <p
          className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-[#F5F7F2] sm:text-base"
          style={{ textShadow: "0 1px 8px rgba(0, 0, 0, 0.55)" }}
        >
          Pioneering science-driven agriculture, genetic improvement, and
          sustainable farming technology for Central Luzon and beyond.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#divisions"
            className="rounded-full bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-neutral-800 active:scale-[0.98]"
          >
            Explore Divisions
          </a>
          <Link
            href="/shop"
            className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 shadow-xs transition hover:border-neutral-300 hover:text-neutral-900 active:scale-[0.98]"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </section>
  );
}
