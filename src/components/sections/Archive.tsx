"use client";

import { useMemo, useState } from "react";
import { List, Upload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { FocusCards, type FocusCardItem } from "@/components/ui/focus-cards";
import { LayoutTextFlip } from "@/components/ui/layout-text-flip";
import { NoiseBackground } from "@/components/ui/noise-background";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";

const archiveHeadlineWords = [
  "research reports",
  "publications",
  "institutional records",
];

const archiveSearchPlaceholders = [
  "Search reports and publications...",
  "Find a document by year or office...",
  "Search research, bulletins, and records...",
];

const initialSearchResultCount = 10;

type ArchiveItem = FocusCardItem & {
  id: number;
};

const archiveItems: ArchiveItem[] = [
  { id: 1, title: "Annual Research Accomplishment Report", summary: "Institutional research outputs and accomplishments.", date: "Dec 18, 2025", year: "2025", documentType: "Annual Report", office: "CRRDC", size: "12.4 MB" },
  { id: 2, title: "Certified Seed Distribution Record", summary: "Certified seed allocation and distribution summary.", date: "Oct 06, 2025", year: "2025", documentType: "Registry", office: "Seed Production", size: "8.1 MB" },
  { id: 3, title: "Crop Breeding Research Abstracts", summary: "Abstracts from crop breeding and genetics studies.", date: "Sep 22, 2025", year: "2025", documentType: "Research Abstract", office: "Plant Breeding Division", size: "5.8 MB" },
  { id: 4, title: "Laboratory Inventory Report", summary: "Annual inventory of laboratory equipment and supplies.", date: "Jul 14, 2025", year: "2025", documentType: "Inventory", office: "Administrative Office", size: "3.2 MB" },
  { id: 5, title: "Technology Transfer Forum Proceedings", summary: "Presentations and resolutions from the technology forum.", date: "Nov 28, 2024", year: "2024", documentType: "Proceedings", office: "Technology Transfer", size: "16.7 MB" },
  { id: 6, title: "Postharvest Training Modules", summary: "Training guides for postharvest handling and processing.", date: "Aug 30, 2024", year: "2024", documentType: "Training Material", office: "Farm Resources Division", size: "21.3 MB" },
  { id: 7, title: "External Research Project Directory", summary: "Directory of externally funded research projects.", date: "May 17, 2024", year: "2024", documentType: "Directory", office: "Research Office", size: "4.6 MB" },
  { id: 8, title: "Agricultural Commodity Bulletin", summary: "Research and production bulletin for priority commodities.", date: "Feb 09, 2024", year: "2024", documentType: "Bulletin", office: "Crop Management Division", size: "7.5 MB" },
  { id: 9, title: "Facilities and Operations Manual", summary: "Guidelines for laboratory access and facility operations.", date: "Dec 12, 2023", year: "2023", documentType: "Manual", office: "Administrative Office", size: "9.9 MB" },
  { id: 10, title: "Scientific Communication Portfolio", summary: "Collection of institutional media and communication outputs.", date: "Sep 15, 2023", year: "2023", documentType: "Portfolio", office: "Information and Communications", size: "18.2 MB" },
  { id: 11, title: "Biotechnology Laboratory Reports", summary: "Summary reports from biotechnology laboratory activities.", date: "Jun 21, 2023", year: "2023", documentType: "Technical Report", office: "Research Office", size: "11.1 MB" },
  { id: 12, title: "Center Governance and Plans", summary: "Historical center governance documents and operational plans.", date: "Mar 08, 2023", year: "2023", documentType: "Planning Document", office: "CRRDC", size: "6.4 MB" },
];

export function Archive() {
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInputKey, setSearchInputKey] = useState(0);
  const [listAll, setListAll] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return archiveItems.filter((item) =>
      [item.title, item.summary, item.documentType, item.office, item.year]
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [searchQuery]);

  const hasSearchQuery = searchQuery.trim().length > 0;
  const isBrowsing = hasSearchQuery || listAll;
  const visibleItems = showAll
    ? filteredItems
    : filteredItems.slice(0, initialSearchResultCount);
  const documentGroups = useMemo(() => {
    const groups = new Map<string, ArchiveItem[]>();
    for (const item of filteredItems) {
      const group = groups.get(item.documentType) ?? [];
      group.push(item);
      groups.set(item.documentType, group);
    }
    return [...groups.entries()].map(([category, items]) => ({ category, items }));
  }, [filteredItems]);

  const clearSearch = () => {
    setSearchQuery("");
    setListAll(false);
    setSearchInputKey((key) => key + 1);
  };
  const toggleAllDocuments = () => {
    if (listAll) {
      setListAll(false);
      setShowAll(false);
      return;
    }

    setSearchQuery("");
    setSearchInputKey((key) => key + 1);
    setShowAll(true);
    setListAll(true);
  };

  return (
    <section
      id="archive"
      className="min-h-screen scroll-mt-16 bg-[#f3f3f3] pt-20 pb-8 text-neutral-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-8">
        <div className="flex justify-end gap-3">
          <NoiseBackground
            containerClassName="rounded-full p-[2px]"
            gradientColors={["rgb(0, 135, 54)", "rgb(18, 77, 38)", "rgb(234, 179, 8)"]}
            speed={0.14}
          >
            <button
              type="button"
              onClick={toggleAllDocuments}
              aria-pressed={listAll}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#124d26] shadow-sm transition-colors hover:bg-[#f4f8f2]"
            >
              <List size={16} aria-hidden="true" />
              List All
            </button>
          </NoiseBackground>

          <NoiseBackground
            containerClassName="rounded-full p-[2px]"
            gradientColors={["rgb(0, 135, 54)", "rgb(18, 77, 38)", "rgb(234, 179, 8)"]}
            speed={0.14}
          >
            <button
              type="button"
              disabled
              title="Document upload is not available yet"
              aria-label="Upload Docu (not available yet)"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-neutral-500 opacity-75 shadow-sm"
            >
              <Upload size={16} aria-hidden="true" />
              Upload Docu
            </button>
          </NoiseBackground>
        </div>

        <AnimatePresence>
          {!isBrowsing && (
            <motion.div
              key="archive-search-headline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="fixed left-1/2 top-[calc(50%-6rem)] z-[59] w-[90vw] -translate-x-1/2 text-center"
            >
              <LayoutTextFlip
                text="Search the "
                words={archiveHeadlineWords}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {!listAll && (
            <motion.div
              key="archive-search"
              layout
              exit={{ opacity: 0, y: -12 }}
              transition={{ layout: { duration: 0.45, ease: "easeInOut" } }}
              className={
                isBrowsing
                  ? "mx-auto mt-5 w-full max-w-2xl"
                  : "fixed left-1/2 top-1/2 z-[60] w-[90vw] max-w-2xl -translate-x-1/2 -translate-y-1/2"
              }
            >
              <PlaceholdersAndVanishInput
                key={searchInputKey}
                placeholders={archiveSearchPlaceholders}
                ariaLabel="Search archive"
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setListAll(false);
                  setShowAll(false);
                }}
                onSubmit={() => undefined}
                vanishOnSubmit={false}
                className="h-14 max-w-2xl"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {listAll ? (
          <div className="mt-8 space-y-8">
            {documentGroups.map(({ category, items }) => (
              <section
                key={category}
                aria-labelledby={`archive-category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <h3
                  id={`archive-category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className="mb-3 text-lg font-semibold text-neutral-900"
                >
                  {category}
                </h3>
                <ul className="divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-300 bg-white">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-neutral-900">{item.title}</h4>
                        <p className="mt-1 text-xs text-neutral-600">{item.summary}</p>
                      </div>
                      <p className="shrink-0 text-xs text-neutral-500">
                        {item.date} · {item.office} · {item.size}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : hasSearchQuery && filteredItems.length === 0 ? (
          <p
            role="status"
            className="mt-6 text-center text-sm text-neutral-600"
          >
            No files match your search.
          </p>
        ) : hasSearchQuery ? (
          <div
            role="tabpanel"
            className="mt-[18px]"
          >
            <FocusCards cards={visibleItems} />
          </div>
        ) : null}

        {isBrowsing && (
          <div className="mt-5 flex items-center justify-between">
            {hasSearchQuery ? (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-[10px] font-medium text-neutral-700 transition-colors hover:border-neutral-500"
              >
                Clear search
              </button>
            ) : (
              <span />
            )}
            <span className="text-[10px] text-neutral-500">
              {filteredItems.length} matching archive files
            </span>
            {hasSearchQuery && filteredItems.length > initialSearchResultCount && (
              <button
                type="button"
                aria-expanded={showAll}
                onClick={() => setShowAll((current) => !current)}
                className="rounded-full bg-neutral-800 px-4 py-2 text-[10px] font-medium text-white transition-colors hover:bg-neutral-700"
              >
                {showAll ? "See less" : "See more"}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
