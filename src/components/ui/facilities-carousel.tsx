"use client";

import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type FacilityItem = {
  quote: string;
  name: string;
  designation: string;
  src: string;
};

interface FacilitiesCarouselProps {
  facilities: FacilityItem[];
  autoplay?: boolean;
  autoplayInterval?: number;
}

export function FacilitiesCarousel({
  facilities,
  autoplay = true,
  autoplayInterval = 6000,
}: FacilitiesCarouselProps) {
  const count = facilities.length;
  const extendedFacilities = [...facilities, ...facilities, ...facilities];

  const [virtualIndex, setVirtualIndex] = useState(count);
  const [withTransition, setWithTransition] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const activeIndex = ((virtualIndex % count) + count) % count;

  const handleNext = useCallback(() => {
    setWithTransition(true);
    setVirtualIndex((prev) => prev + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setWithTransition(true);
    setVirtualIndex((prev) => prev - 1);
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      setWithTransition(true);
      setVirtualIndex(count + index);
    },
    [count],
  );

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;

    if (virtualIndex >= 2 * count) {
      setWithTransition(false);
      setVirtualIndex((prev) => prev - count);
    } else if (virtualIndex < count) {
      setWithTransition(false);
      setVirtualIndex((prev) => prev + count);
    }
  };

  useEffect(() => {
    if (!withTransition) {
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setWithTransition(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
  }, [withTransition]);

  useEffect(() => {
    if (!autoplay || isPaused) return;
    const interval = setInterval(handleNext, autoplayInterval);
    return () => clearInterval(interval);
  }, [autoplay, autoplayInterval, isPaused, handleNext]);

  return (
    <div
      className="w-full font-sans antialiased focus:outline-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") handleNext();
        if (e.key === "ArrowLeft") handlePrev();
      }}
      tabIndex={0}
      aria-label="Research facilities carousel"
    >
      {/* Full-width horizontal carousel viewport */}
      <div className="w-full overflow-hidden py-2">
        <div className="mx-auto w-[90vw] sm:w-[82vw] md:w-[76vw] max-w-5xl">
          <div
            onTransitionEnd={handleTransitionEnd}
            className="flex"
            style={{
              transform: `translateX(-${virtualIndex * 100}%)`,
              transition: withTransition
                ? "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)"
                : "none",
            }}
          >
            {extendedFacilities.map((facility, idx) => {
              const isCurrent = idx === virtualIndex;

              return (
                <div
                  key={`${facility.name}-${idx}`}
                  className="w-full shrink-0 px-2 sm:px-3.5"
                >
                  <article
                    onClick={() => {
                      if (!isCurrent) {
                        setWithTransition(true);
                        setVirtualIndex(idx);
                      }
                    }}
                    className={`grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border bg-white/95 shadow-lg transition-all duration-500 ease-out ${
                      isCurrent
                        ? "scale-100 opacity-100 border-neutral-200/90 shadow-xl"
                        : "scale-[0.94] opacity-50 hover:opacity-75 border-neutral-200/60 cursor-pointer"
                    }`}
                  >
                    {/* Facility Image */}
                    <div className="relative h-52 sm:h-60 md:col-span-7 md:h-[clamp(300px,50dvh,460px)] w-full overflow-hidden bg-neutral-100">
                      <Image
                        src={facility.src}
                        alt={facility.name}
                        fill
                        sizes="(max-width: 768px) 90vw, 60vw"
                        draggable={false}
                        className="object-cover object-center transition-transform duration-700 ease-out"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/5" />
                    </div>

                    {/* Facility Details */}
                    <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-5 md:p-8 lg:p-10">
                      <div>
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#008736]">
                          {facility.designation}
                        </span>
                        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-neutral-900 sm:text-xl lg:text-2xl leading-snug">
                          {facility.name}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                          {facility.quote}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-end border-t border-neutral-200/70 pt-3 text-xs text-neutral-500">
                        <span className="text-[11px] uppercase tracking-wider text-[#008736]/80 font-semibold">
                          CRRDC Infrastructure
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="mx-auto mt-4 flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 sm:px-8">
        <div className="flex items-center">
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Select facility"
          >
            {facilities.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View ${item.name}`}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-6 bg-[#008736]"
                    : "w-1.5 bg-neutral-300 hover:bg-neutral-400"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous facility"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs transition hover:border-neutral-300 hover:text-neutral-900 active:scale-95"
          >
            <IconArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next facility"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs transition hover:border-neutral-300 hover:text-neutral-900 active:scale-95"
          >
            <IconArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
