"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type LayoutTextFlipProps = {
  text?: string;
  words?: string[];
  duration?: number;
  className?: string;
};

export function LayoutTextFlip({
  text = "Build amazing ",
  words = ["Landing Pages", "Component Blocks", "Page Sections", "3D Shaders"],
  duration = 3000,
  className,
}: LayoutTextFlipProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;

    const interval = setInterval(() => {
      setCurrentIndex((index) => (index + 1) % words.length);
    }, duration);

    return () => clearInterval(interval);
  }, [duration, words.length]);

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center justify-center gap-2 text-center",
        className,
      )}
    >
      <motion.span
        layout
        className="text-2xl font-bold tracking-tight text-neutral-800 md:text-4xl"
      >
        {text}
      </motion.span>
      {words.length > 0 && (
        <motion.span
          layout
          className="relative inline-block w-fit overflow-hidden rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-2xl font-bold tracking-tight text-[#007a2e] shadow-sm md:text-4xl"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={currentIndex}
              initial={{ y: -32, filter: "blur(8px)" }}
              animate={{ y: 0, filter: "blur(0px)" }}
              exit={{ y: 32, filter: "blur(8px)", opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-block whitespace-nowrap"
            >
              {words[currentIndex]}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </span>
  );
}
