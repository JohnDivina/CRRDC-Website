"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ExternalLink, Play } from "lucide-react";
import { LATEST_VIDEO_ARTICLES, SPOTLIGHT_VIDEO } from "@/data/articles";

export function VideoSpotlight() {
  const recentListRef = useRef<HTMLDivElement | null>(null);
  const recentTrackRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const [isHoveringList, setIsHoveringList] = useState(false);

  useEffect(() => {
    isPausedRef.current = isHoveringList;
  }, [isHoveringList]);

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
      if (previousTime && !isPausedRef.current) {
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

  const youtubeEmbedUrl = `https://www.youtube.com/embed/${SPOTLIGHT_VIDEO.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${SPOTLIGHT_VIDEO.youtubeId}&rel=0&modestbranding=1&playsinline=1`;

  return (
    <section className="border-t border-neutral-200/70 bg-white pb-14 pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Looping YouTube Video Spotlight Card */}
          <div className="lg:col-span-7">
            <div className="flex h-[380px] w-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-950 shadow-sm sm:h-[440px]">
              <div className="relative flex-1 w-full bg-black">
                <iframe
                  title={SPOTLIGHT_VIDEO.title}
                  src={youtubeEmbedUrl}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              </div>

              {/* Clean Video Info Bar */}
              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-neutral-950 px-5 py-3.5 text-white">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold tracking-tight sm:text-base">
                    {SPOTLIGHT_VIDEO.title}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-neutral-400">
                    {SPOTLIGHT_VIDEO.date} &bull; Playing on loop
                  </p>
                </div>

                <a
                  href={SPOTLIGHT_VIDEO.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#009639] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#007a2e]"
                >
                  YouTube
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Latest Video Articles redirecting to YouTube */}
          <aside className="lg:col-span-5">
            <div className="flex h-[380px] flex-col rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:h-[440px]">
              <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
                <h3 className="text-xl font-bold tracking-tight text-neutral-900">
                  Latest Video Articles
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                  <Play className="h-3 w-3 text-[#009639]" />
                  YouTube
                </span>
              </div>

              <div
                ref={recentListRef}
                onMouseEnter={() => setIsHoveringList(true)}
                onMouseLeave={() => setIsHoveringList(false)}
                onFocus={() => setIsHoveringList(true)}
                onBlur={() => setIsHoveringList(false)}
                className="min-h-0 flex-1 overflow-hidden"
              >
                <div ref={recentTrackRef} className="flex flex-col">
                  {[0, 1].map((pass) => (
                    <div
                      key={pass}
                      aria-hidden={pass === 1 ? true : undefined}
                      className="flex flex-col gap-2 pb-2"
                    >
                      {LATEST_VIDEO_ARTICLES.map((video) => (
                        <a
                          key={`${pass}-${video.id}`}
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={pass === 1 ? -1 : undefined}
                          className="group flex items-center gap-4 rounded-xl px-2 py-2 transition-colors hover:bg-neutral-50"
                        >
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                            <Image
                              src={video.thumbnail}
                              alt={pass === 1 ? "" : video.title}
                              fill
                              sizes="56px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
                              <Play className="h-4 w-4 fill-white text-white" />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-bold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-[#009639]">
                              {video.title}
                            </h4>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
                              <span>{video.date}</span>
                              <span>&bull;</span>
                              <span className="inline-flex items-center gap-1 font-medium text-[#009639]">
                                {video.duration}
                                <ExternalLink className="h-3 w-3" />
                              </span>
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
