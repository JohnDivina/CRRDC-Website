"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Volume2, VolumeX, Play, Pause } from "lucide-react";
import { ALL_ARTICLES, FEATURED_ARTICLE } from "@/data/articles";

export function VideoSpotlight() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recentListRef = useRef<HTMLDivElement | null>(null);
  const recentTrackRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const playPromise = video.play();
            if (playPromise !== undefined) {
              playPromise
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const list = recentListRef.current;
    const track = recentTrackRef.current;
    if (!list || !track) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotion.matches) return;

    let frameId = 0;
    let previousTime = 0;
    let offset = 0;
    const speed = 18;

    const animate = (time: number) => {
      if (previousTime) {
        offset += ((time - previousTime) / 1000) * speed;
        const loopHeight = track.scrollHeight / 2;
        if (loopHeight > 0) offset %= loopHeight;
        track.style.transform = `translate3d(0, -${offset}px, 0)`;
      }

      previousTime = time;
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const togglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const recentArticles = ALL_ARTICLES.slice(1, 6);

  return (
    <section
      ref={sectionRef}
      className="border-t border-neutral-200/70 bg-white pb-14 pt-[99px]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Auto-playing Video Card */}
          <div className="lg:col-span-7">
            <div className="group relative h-[380px] w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-900 shadow-sm sm:h-[440px]">
              <video
                ref={videoRef}
                src="/videos/crrdc-showcase.mp4"
                poster={FEATURED_ARTICLE.image}
                muted={isMuted}
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Gradient Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />

              {/* Top-Right Controls */}
              <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-sm backdrop-blur-xs transition hover:bg-white"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-sm backdrop-blur-xs transition hover:bg-white"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Overlaid Article Info */}
              <Link
                href={`/articles/${FEATURED_ARTICLE.slug}`}
                className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-6 sm:p-8 text-white"
              >
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-900 shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-[#008736]" />
                  {FEATURED_ARTICLE.category}
                </span>

                <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight sm:text-2xl group-hover:underline">
                  {FEATURED_ARTICLE.title}
                </h3>

                <p className="mt-1.5 text-xs text-neutral-300">
                  {FEATURED_ARTICLE.date} &bull; {FEATURED_ARTICLE.readTime}
                </p>

                <p className="mt-2.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-neutral-200">
                  {FEATURED_ARTICLE.description}
                </p>
              </Link>
            </div>
          </div>

          {/* Right: Latest Articles */}
          <aside className="lg:col-span-5">
            <div className="flex h-[380px] flex-col rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:h-[440px]">
              <div className="mb-4 flex shrink-0 items-center">
                <h3 className="text-xl font-bold tracking-tight text-neutral-900">
                  Latest Video Article
                </h3>
              </div>

              <div
                ref={recentListRef}
                className="mt-[0.3cm] min-h-0 max-h-[300px] flex-1 overflow-hidden"
              >
                <div ref={recentTrackRef} className="flex flex-col">
                  <div className="flex flex-col gap-2">
                    {recentArticles.map((article) => (
                      <Link
                        key={article.slug}
                        href={`/articles/${article.slug}`}
                        className="group flex items-center gap-4 rounded-xl py-2 transition-colors hover:bg-neutral-50"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                          <Image
                            src={article.image}
                            alt={article.title}
                            fill
                            sizes="56px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-[#008736]">
                            {article.title}
                          </h4>
                          <p className="mt-1 text-sm text-neutral-500">
                            {article.category}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div aria-hidden="true" className="flex flex-col gap-2">
                    {recentArticles.map((article) => (
                      <div
                        key={`loop-${article.slug}`}
                        className="flex items-center gap-4 rounded-xl py-2"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                          <Image
                            src={article.image}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold leading-snug tracking-tight text-neutral-900">
                            {article.title}
                          </h4>
                          <p className="mt-1 text-sm text-neutral-500">
                            {article.category}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
