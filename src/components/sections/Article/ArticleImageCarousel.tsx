"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

interface ArticleImageCarouselProps {
  images: string[];
  alt: string;
  sizes: string;
  priority?: boolean;
}

export function ArticleImageCarousel({
  images,
  alt,
  sizes,
  priority = false,
}: ArticleImageCarouselProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const activeImage = images[imageIndex] ?? images[0];

  useEffect(() => {
    if (images.length < 2) return;

    const intervalId = window.setInterval(() => {
      setImageIndex((current) => (current + 1) % images.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [images]);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ perspective: 1000, transformStyle: "preserve-3d" }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeImage}
          className="absolute inset-0"
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, rotateY: -90, scale: 0.96 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, rotateY: 0, scale: 1 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, rotateY: 90, scale: 0.96 }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ backfaceVisibility: "hidden" }}
        >
          <Image
            src={activeImage}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
