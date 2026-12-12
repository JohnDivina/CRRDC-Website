"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ParallaxHeroImages } from "@/components/ui/parallax-hero-images";
import { SunAbsorptionParticles } from "@/components/ui/sun-absorption-particles";

// Curated 6 pictures for the hero parallax
const heroImages = [
  "/images/hero/hero-pic1.jpg",
  "/images/hero/hero-pic2.jpg",
  "/images/hero/hero-pic3.jpg",
  "/images/hero/hero-pic4.jpg",
  "/images/hero/hero-pic5.jpg",
  "/images/hero/hero-pic6.jpg",
];

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleTargetRef = useRef<HTMLSpanElement | null>(null);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-[#fbfcf9] pt-24 pb-16"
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

      {/* Sunlight particles drifting smoothly from the sun and absorbing into the center name */}
      <SunAbsorptionParticles
        containerRef={sectionRef}
        targetRef={titleTargetRef}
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
          <span ref={titleTargetRef} className="inline-block">
            Crops and Resources Research
          </span>
          <br />
          &amp; <span className="text-[#009639]">Development Center</span>
        </h1>
      </div>
    </section>
  );
}
