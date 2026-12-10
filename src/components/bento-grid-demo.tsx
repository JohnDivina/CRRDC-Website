import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { ALL_ARTICLES } from "@/data/articles";
import {
  IconArrowWaveRightUp,
  IconBoxAlignRightFilled,
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";

const ICONS = [
  <IconClipboardCopy key="0" className="h-4 w-4 text-neutral-500" />,
  <IconFileBroken key="1" className="h-4 w-4 text-neutral-500" />,
  <IconSignature key="2" className="h-4 w-4 text-neutral-500" />,
  <IconTableColumn key="3" className="h-4 w-4 text-neutral-500" />,
  <IconArrowWaveRightUp key="4" className="h-4 w-4 text-neutral-500" />,
  <IconBoxAlignTopLeft key="5" className="h-4 w-4 text-neutral-500" />,
  <IconBoxAlignRightFilled key="6" className="h-4 w-4 text-neutral-500" />,
];

export default function BentoGridDemo() {
  const latestSeven = ALL_ARTICLES.slice(0, 7);

  return (
    <BentoGrid className="max-w-7xl mx-auto">
      {latestSeven.map((item, i) => (
        <Link
          key={item.slug}
          href={`/articles/${item.slug}`}
          className={i === 3 || i === 6 ? "md:col-span-2 block" : "block"}
        >
          <BentoGridItem
            title={item.title}
            description={item.description}
            header={
              <div className="relative flex flex-1 w-full h-full min-h-[6rem] overflow-hidden rounded-xl bg-neutral-100">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover/bento:scale-105"
                />
              </div>
            }
            icon={ICONS[i % ICONS.length]}
            className="h-full cursor-pointer"
          />
        </Link>
      ))}
    </BentoGrid>
  );
}
