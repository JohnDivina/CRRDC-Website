"use client";

import React, { useEffect, useRef } from "react";

interface SunAbsorptionParticlesProps {
  containerRef: React.RefObject<HTMLElement | null>;
  targetRef: React.RefObject<HTMLElement | null>;
}

// Warm bright light-yellow sunlight palette matched to the sun in hero/background.jpg
const SUN_COLORS = [
  [255, 252, 224], // bright sunlight yellow-white
  [255, 247, 198], // soft light yellow
  [255, 242, 178], // warm morning sun yellow
  [255, 250, 212], // luminous pale sun gold
] as const;

// Exact CoreGraphics-measured sun center in public/images/hero/background.jpg (4000x2256)
const IMG_ASPECT = 4000 / 2256;
const SUN_NORM_X = 0.3336;
const SUN_NORM_Y = 0.2846;

interface Particle {
  progress: number;
  speed: number;
  startX: number;
  startY: number;
  cp1X: number;
  cp1Y: number;
  cp2X: number;
  cp2Y: number;
  endX: number;
  endY: number;
  radius: number;
  baseAlpha: number;
  color: readonly [number, number, number];
  wobbleAmp: number;
  wobbleFreq: number;
  wobblePhase: number;
}

function cubicBezier(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

// Smooth ease-in-out with a gentle absorption pull near the end
function easeAbsorption(t: number): number {
  return t < 0.5
    ? 2 * t * t
    : 1 - Math.pow(-2 * t + 2, 2.4) / 2;
}

export function SunAbsorptionParticles({
  containerRef,
  targetRef,
}: SunAbsorptionParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let sunX = 0;
    let sunY = 0;
    let targetBox = { left: 0, top: 0, width: 320, height: 48 };
    let isVisible = true;
    let rafId = 0;
    let lastTime = 0;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Compute exact sun coordinates under CSS `object-cover object-center`
      const containerAspect = width / Math.max(1, height);
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;

      if (containerAspect > IMG_ASPECT) {
        drawW = width;
        drawH = width / IMG_ASPECT;
        offsetY = (height - drawH) / 2;
      } else {
        drawH = height;
        drawW = height * IMG_ASPECT;
        offsetX = (width - drawW) / 2;
      }

      sunX = Math.max(24, offsetX + SUN_NORM_X * drawW);
      sunY = Math.max(24, offsetY + SUN_NORM_Y * drawH);

      const targetEl = targetRef.current;
      if (targetEl) {
        const tRect = targetEl.getBoundingClientRect();
        targetBox = {
          left: tRect.left - rect.left,
          top: tRect.top - rect.top,
          width: Math.max(120, tRect.width),
          height: Math.max(28, tRect.height),
        };
      } else {
        targetBox = {
          left: width * 0.25,
          top: height * 0.46,
          width: width * 0.5,
          height: 48,
        };
      }
    };

    const spawnParticle = (initialProgress = 0): Particle => {
      const angle = Math.random() * Math.PI * 2;
      const sunRadius = Math.random() * 20;
      const startX = sunX + Math.cos(angle) * sunRadius;
      const startY = sunY + Math.sin(angle) * sunRadius;

      // Distribute absorption points smoothly across "Crops and Resources Research"
      const endX = targetBox.left + (0.04 + Math.random() * 0.92) * targetBox.width;
      const endY = targetBox.top + (0.18 + Math.random() * 0.64) * targetBox.height;

      const dx = endX - startX;
      const dy = endY - startY;

      // Graceful natural arc curving from the sun down into the text
      const arcSpread = (Math.random() - 0.45) * 140;
      const cp1X = startX + dx * (0.28 + Math.random() * 0.16) + arcSpread * 0.45;
      const cp1Y = startY + dy * (0.12 + Math.random() * 0.18) - Math.abs(arcSpread) * 0.25;
      const cp2X = startX + dx * (0.68 + Math.random() * 0.16) - arcSpread * 0.3;
      const cp2Y = startY + dy * (0.62 + Math.random() * 0.22) + arcSpread * 0.2;

      const color = SUN_COLORS[Math.floor(Math.random() * SUN_COLORS.length)];

      return {
        progress: initialProgress,
        // Slow, serene travel (~4.5s to 7.8s per particle)
        speed: 0.125 + Math.random() * 0.095,
        startX,
        startY,
        cp1X,
        cp1Y,
        cp2X,
        cp2Y,
        endX,
        endY,
        radius: 1.5 + Math.random() * 2.4,
        baseAlpha: 0.45 + Math.random() * 0.42,
        color,
        wobbleAmp: 3 + Math.random() * 7,
        wobbleFreq: 1.6 + Math.random() * 1.4,
        wobblePhase: Math.random() * Math.PI * 2,
      };
    };

    measure();

    const particleCount = width < 640 ? 22 : 38;
    const particles: Particle[] = Array.from({ length: particleCount }, () =>
      spawnParticle(Math.random())
    );

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      measure();
      for (let i = 0; i < particles.length; i++) {
        particles[i] = spawnParticle(particles[i].progress);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.progress += p.speed * dt;

        if (p.progress >= 1) {
          particles[i] = spawnParticle(0);
          continue;
        }

        const t = easeAbsorption(p.progress);
        const xBase = cubicBezier(t, p.startX, p.cp1X, p.cp2X, p.endX);
        const yBase = cubicBezier(t, p.startY, p.cp1Y, p.cp2Y, p.endY);

        // Soft organic drift that narrows to zero right as the text absorbs the particle
        const driftDamp = Math.sin(p.progress * Math.PI);
        const wobble =
          Math.sin(p.progress * Math.PI * p.wobbleFreq + p.wobblePhase) *
          p.wobbleAmp *
          driftDamp;

        const x = xBase + wobble * 0.5;
        const y = yBase + wobble;

        // Smooth fade-in from sun, steady warm travel, soft absorption dissolve into letters
        let alphaFactor = 1;
        if (p.progress < 0.14) {
          alphaFactor = p.progress / 0.14;
        } else if (p.progress > 0.8) {
          alphaFactor = (1 - p.progress) / 0.2;
        }

        const alpha = p.baseAlpha * Math.max(0, Math.min(1, alphaFactor));
        const currentRadius =
          p.progress > 0.82
            ? p.radius * (0.45 + 0.55 * ((1 - p.progress) / 0.18))
            : p.radius;

        const [r, g, b] = p.color;

        // Soft natural sunlight halo
        const haloRadius = currentRadius * 3.4;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${alpha * 0.42})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright center mote
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 254, 249, ${Math.min(1, alpha * 1.1)})`;
        ctx.arc(x, y, Math.max(0.8, currentRadius * 0.48), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [containerRef, targetRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5]"
    />
  );
}
