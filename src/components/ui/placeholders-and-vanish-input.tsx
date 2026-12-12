"use client";

import {
  AnimatePresence,
  motion,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";

type Particle = {
  x: number;
  y: number;
  r: number;
  color: string;
};

type PlaceholdersAndVanishInputProps = {
  placeholders: string[];
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  ariaLabel?: string;
  className?: string;
  vanishOnSubmit?: boolean;
  initialValue?: string;
};

export function PlaceholdersAndVanishInput({
  placeholders,
  onChange,
  onSubmit,
  ariaLabel = "Search",
  className,
  vanishOnSubmit = true,
  initialValue = "",
}: PlaceholdersAndVanishInputProps) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [value, setValue] = useState(initialValue);
  const [animating, setAnimating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (placeholders.length < 2) return;

    const startRotation = () => {
      if (intervalRef.current === null) {
        intervalRef.current = setInterval(() => {
          setCurrentPlaceholder((current) => (current + 1) % placeholders.length);
        }, 3000);
      }
    };
    const stopRotation = () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") startRotation();
      else stopRotation();
    };

    startRotation();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      stopRotation();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [placeholders]);

  useEffect(
    () => () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    },
    [],
  );

  const draw = useCallback(() => {
    const input = inputRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!input || !canvas || !context) return;

    canvas.width = 800;
    canvas.height = 800;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const styles = getComputedStyle(input);
    context.font = `${parseFloat(styles.fontSize) * 2}px ${styles.fontFamily}`;
    context.fillStyle = "#000";
    context.fillText(value, 16, 40);

    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const particles: Particle[] = [];
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        const index = 4 * (y * canvas.width + x);
        if (pixels[index + 3] > 0) {
          particles.push({
            x,
            y,
            r: 1,
            color: `rgba(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]}, ${pixels[index + 3]})`,
          });
        }
      }
    }
    particlesRef.current = particles;
  }, [value]);

  useEffect(() => {
    draw();
  }, [draw]);

  const vanish = () => {
    const inputValue = inputRef.current?.value ?? "";
    if (!inputValue.trim() || animating) return;

    draw();
    setAnimating(true);
    const start = particlesRef.current.reduce(
      (maxX, particle) => Math.max(maxX, particle.x),
      0,
    );

    const animateFrame = (position: number) => {
      animationFrameRef.current = requestAnimationFrame(() => {
        const remaining: Particle[] = [];
        for (const particle of particlesRef.current) {
          if (particle.x < position) {
            remaining.push(particle);
          } else if (particle.r > 0) {
            particle.x += Math.random() > 0.5 ? 1 : -1;
            particle.y += Math.random() > 0.5 ? 1 : -1;
            particle.r -= 0.05 * Math.random();
            remaining.push(particle);
          }
        }
        particlesRef.current = remaining;

        const context = canvasRef.current?.getContext("2d");
        if (context) {
          context.clearRect(position, 0, 800, 800);
          for (const particle of remaining) {
            if (particle.x > position) {
              context.beginPath();
              context.rect(particle.x, particle.y, particle.r, particle.r);
              context.fillStyle = particle.color;
              context.fill();
            }
          }
        }

        if (remaining.length > 0) {
          animateFrame(position - 8);
        } else {
          setValue("");
          setAnimating(false);
          animationFrameRef.current = null;
        }
      });
    };

    animateFrame(start);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!inputRef.current?.value.trim() || animating) return;
    onSubmit(event);
    if (vanishOnSubmit) vanish();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      inputRef.current?.form?.requestSubmit();
    }
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "relative mx-auto h-12 w-full max-w-xl overflow-hidden rounded-full border border-neutral-300 bg-white shadow-sm transition focus-within:border-[#009639] focus-within:ring-2 focus-within:ring-[#009639]/15",
        value && "bg-neutral-50",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-2 top-[20%] z-10 origin-top-left scale-50 pr-20",
          animating ? "opacity-100" : "opacity-0",
        )}
      />
      <input
        ref={inputRef}
        type="search"
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => {
          if (!animating) {
            setValue(event.target.value);
            onChange(event);
          }
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative z-20 h-full w-full rounded-full border-0 bg-transparent pl-4 pr-12 text-xs text-neutral-900 outline-none focus:ring-0 sm:text-sm",
          animating && "text-transparent",
        )}
      />
      <button
        type="submit"
        aria-label="Submit search"
        disabled={!value.trim() || animating}
        className="absolute right-2 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#007a2e] text-white transition-colors hover:bg-[#009639] disabled:bg-neutral-200 disabled:text-neutral-500"
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <motion.path
            d="M5 12h14"
            initial={{ strokeDasharray: "50%", strokeDashoffset: "50%" }}
            animate={{ strokeDashoffset: value ? 0 : "50%" }}
            transition={{ duration: 0.3, ease: "linear" }}
          />
          <path d="m13 6 6 6-6 6" />
        </motion.svg>
      </button>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex items-center"
      >
        <AnimatePresence mode="wait">
          {!value && placeholders.length > 0 && (
            <motion.p
              key={currentPlaceholder}
              initial={{ y: 5, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.3, ease: "linear" }}
              className="w-[calc(100%-3.5rem)] truncate pl-4 text-left text-xs text-neutral-500 sm:text-sm"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
