"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export type FocusCardItem = {
  title: string;
  summary: string;
  date: string;
  year: string;
  documentType: string;
  office: string;
  size: string;
};

function FocusCard({
  card,
  index,
  hovered,
  setHovered,
}: {
  card: FocusCardItem;
  index: number;
  hovered: number | null;
  setHovered: (index: number | null) => void;
}) {
  return (
    <article
      tabIndex={0}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(index)}
      onBlur={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setHovered(null);
        }
      }}
      className={cn(
        "group relative h-[10.5rem] w-full overflow-hidden rounded-xl border border-neutral-300 bg-gradient-to-br from-white via-[#f5f8f2] to-[#e5eee2] p-4 shadow-sm transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-lg focus-visible:z-10 focus-visible:-translate-y-1 focus-visible:scale-[1.03] focus-visible:shadow-lg md:h-[16.8rem]",
        hovered !== null && hovered !== index && "scale-[0.995] blur-[1px]",
      )}
    >
      <div className="absolute -right-6 -top-8 h-32 w-32 rounded-full bg-[#009639]/[0.07] transition-transform duration-300 group-hover:scale-110" />

      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate rounded-full border border-neutral-200/80 bg-white/90 px-2.5 py-1 text-[10px] font-medium text-neutral-700">
            {card.documentType}
          </span>
          <FileText
            size={18}
            strokeWidth={1.7}
            aria-hidden="true"
            className="shrink-0 text-[#009639]"
          />
        </div>

        <div className="mt-auto">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 md:text-base">
            {card.title}
          </h3>
          <p className="mt-1 truncate text-[10px] text-neutral-600">
            {card.year} · {card.office} · {card.size}
          </p>
        </div>
      </div>

      <div
        aria-hidden={hovered !== index}
        className={cn(
          "absolute inset-0 flex flex-col justify-end bg-neutral-950/70 p-4 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100",
          hovered === index && "opacity-100",
        )}
      >
        <p className="line-clamp-3 text-xs leading-relaxed">{card.summary}</p>
        <p className="mt-2 text-[10px] text-white/75">
          {card.date} · {card.office}
        </p>
      </div>
    </article>
  );
}

export function FocusCards({ cards }: { cards: FocusCardItem[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {cards.map((card, index) => (
        <FocusCard
          key={card.title}
          card={card}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </div>
  );
}
