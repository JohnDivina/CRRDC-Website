"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

const defaultGradientColors = [
  "rgb(255, 100, 150)",
  "rgb(100, 150, 255)",
  "rgb(255, 200, 100)",
];

function GradientLayer({
  springX,
  springY,
  gradientColor,
  opacity,
  multiplier,
}: {
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  gradientColor: string;
  opacity: number;
  multiplier: number;
}) {
  const x = useTransform(springX, (value) => value * multiplier);
  const y = useTransform(springY, (value) => value * multiplier);
  const background = useMotionTemplate`radial-gradient(circle at ${x}px ${y}px, ${gradientColor} 0%, transparent 50%)`;

  return (
    <motion.div
      className="absolute inset-0"
      style={{ opacity, background }}
      aria-hidden="true"
    />
  );
}

type NoiseBackgroundProps = {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  gradientColors?: string[];
  noiseIntensity?: number;
  speed?: number;
  backdropBlur?: boolean;
  animating?: boolean;
};

export function NoiseBackground({
  children,
  className,
  containerClassName,
  gradientColors = defaultGradientColors,
  noiseIntensity = 0.2,
  speed = 0.1,
  backdropBlur = false,
  animating = true,
}: NoiseBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 100, damping: 30 });
  const springY = useSpring(y, { stiffness: 100, damping: 30 });
  const topGradientX = useTransform(springX, (value) => value * 0.1 - 50);
  const velocityRef = useRef({ x: 0, y: 0 });
  const lastDirectionChangeRef = useRef(0);
  const noiseFilterId = `noise-${useId().replace(/:/g, "")}`;
  const generateVelocityRef = useRef(() => {
    const angle = Math.random() * Math.PI * 2;
    const magnitude = speed * (0.5 + Math.random() * 0.5);
    return { x: Math.cos(angle) * magnitude, y: Math.sin(angle) * magnitude };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    x.set(container.clientWidth / 2);
    y.set(container.clientHeight / 2);
  }, [x, y]);

  useEffect(() => {
    generateVelocityRef.current = () => {
      const angle = Math.random() * Math.PI * 2;
      const magnitude = speed * (0.5 + Math.random() * 0.5);
      return { x: Math.cos(angle) * magnitude, y: Math.sin(angle) * magnitude };
    };
    velocityRef.current = generateVelocityRef.current();
  }, [speed]);

  useAnimationFrame((time) => {
    const container = containerRef.current;
    if (!animating || !container) return;

    const maxX = container.clientWidth;
    const maxY = container.clientHeight;
    if (time - lastDirectionChangeRef.current > 1500 + Math.random() * 1500) {
      velocityRef.current = generateVelocityRef.current();
      lastDirectionChangeRef.current = time;
    }

    let nextX = x.get() + velocityRef.current.x * 16;
    let nextY = y.get() + velocityRef.current.y * 16;
    const padding = 20;

    if (
      nextX < padding ||
      nextX > maxX - padding ||
      nextY < padding ||
      nextY > maxY - padding
    ) {
      const angle = Math.random() * Math.PI * 2;
      const magnitude = speed * (0.5 + Math.random() * 0.5);
      velocityRef.current = {
        x: Math.cos(angle) * magnitude,
        y: Math.sin(angle) * magnitude,
      };
      lastDirectionChangeRef.current = time;
      nextX = Math.max(padding, Math.min(maxX - padding, nextX));
      nextY = Math.max(padding, Math.min(maxY - padding, nextY));
    }

    x.set(nextX);
    y.set(nextY);
  });

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative overflow-hidden rounded-2xl bg-neutral-200 p-2 backdrop-blur-sm dark:bg-neutral-800",
        "shadow-[0px_0.5px_1px_0px_var(--color-neutral-400)_inset,0px_1px_0px_0px_var(--color-neutral-100)]",
        "dark:shadow-[0px_1px_0px_0px_var(--color-neutral-950)_inset,0px_1px_0px_0px_var(--color-neutral-800)]",
        backdropBlur &&
          "after:absolute after:inset-0 after:h-full after:w-full after:backdrop-blur-lg after:content-['']",
        containerClassName,
      )}
      style={{ "--noise-opacity": noiseIntensity } as CSSProperties}
    >
      <GradientLayer
        springX={springX}
        springY={springY}
        gradientColor={gradientColors[0] ?? defaultGradientColors[0]}
        opacity={0.4}
        multiplier={1}
      />
      <GradientLayer
        springX={springX}
        springY={springY}
        gradientColor={gradientColors[1] ?? defaultGradientColors[1]}
        opacity={0.3}
        multiplier={0.7}
      />
      <GradientLayer
        springX={springX}
        springY={springY}
        gradientColor={gradientColors[2] ?? gradientColors[0] ?? defaultGradientColors[0]}
        opacity={0.25}
        multiplier={1.2}
      />

      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 rounded-t-2xl opacity-80 blur-sm"
        style={{
          background: `linear-gradient(to right, ${gradientColors.join(", ")})`,
          x: animating ? topGradientX : 0,
        }}
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          className="h-full w-full opacity-[var(--noise-opacity)]"
          preserveAspectRatio="none"
          style={{ mixBlendMode: "overlay" }}
        >
          <filter id={noiseFilterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${noiseFilterId})`} />
        </svg>
      </div>

      <div className={cn("relative z-10", className)}>{children}</div>
    </div>
  );
}
