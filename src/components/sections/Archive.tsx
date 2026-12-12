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
  "financial records",
  "institutional archives",
];

const archiveSearchPlaceholders = [
  "Ask: Financial reports from 2024...",
  "Ask: Show all seed production records...",
  "Ask: What training manuals are from 2024?",
  "Ask: Latest research reports in 2025...",
];

const initialSearchResultCount = 10;

type ArchiveItem = FocusCardItem & {
  id: number;
  tags: string[];
};

const archiveItems: ArchiveItem[] = [
  {
    id: 1,
    title: "Annual Research Accomplishment Report",
    summary: "Institutional research outputs and accomplishments across CRRDC divisions.",
    date: "Dec 18, 2025",
    year: "2025",
    documentType: "Annual Report",
    office: "CRRDC",
    size: "12.4 MB",
    tags: ["research", "annual", "accomplishment", "report", "outputs"],
  },
  {
    id: 2,
    title: "Annual Financial & Budget Utilization Report 2025",
    summary: "Consolidated statement of funds, research grants, and operational expenditures for FY 2025.",
    date: "Dec 10, 2025",
    year: "2025",
    documentType: "Financial Report",
    office: "Administrative & Finance Office",
    size: "4.9 MB",
    tags: ["financial", "finance", "budget", "expenditure", "audit", "fund", "report", "accounting"],
  },
  {
    id: 3,
    title: "Certified Seed Distribution Record",
    summary: "Certified seed allocation and distribution summary.",
    date: "Oct 06, 2025",
    year: "2025",
    documentType: "Registry",
    office: "Seed Production",
    size: "8.1 MB",
    tags: ["seed", "seeds", "certified", "distribution", "registry", "allocation"],
  },
  {
    id: 4,
    title: "Crop Breeding Research Abstracts",
    summary: "Abstracts from crop breeding and genetics studies.",
    date: "Sep 22, 2025",
    year: "2025",
    documentType: "Research Abstract",
    office: "Plant Breeding Division",
    size: "5.8 MB",
    tags: ["crop", "breeding", "genetics", "research", "abstract", "plant"],
  },
  {
    id: 5,
    title: "Laboratory Inventory Report",
    summary: "Annual inventory of laboratory equipment and supplies.",
    date: "Jul 14, 2025",
    year: "2025",
    documentType: "Inventory",
    office: "Administrative Office",
    size: "3.2 MB",
    tags: ["laboratory", "lab", "inventory", "equipment", "supplies", "report"],
  },
  {
    id: 6,
    title: "Annual Financial & Fund Utilization Report 2024",
    summary: "Audited institutional financial summary, project fund disbursements, and income statements for FY 2024.",
    date: "Dec 20, 2024",
    year: "2024",
    documentType: "Financial Report",
    office: "Administrative & Finance Office",
    size: "6.2 MB",
    tags: ["financial", "finance", "budget", "expenditure", "audit", "fund", "income", "report", "accounting"],
  },
  {
    id: 7,
    title: "Q4 Budget & Expenditure Statement 2024",
    summary: "Fourth-quarter financial breakdown of seed production revenue, grants, and division expenses in 2024.",
    date: "Dec 04, 2024",
    year: "2024",
    documentType: "Financial Report",
    office: "Administrative & Finance Office",
    size: "3.8 MB",
    tags: ["financial", "finance", "budget", "expenditure", "statement", "revenue", "report", "accounting"],
  },
  {
    id: 8,
    title: "Technology Transfer Forum Proceedings",
    summary: "Presentations and resolutions from the technology forum.",
    date: "Nov 28, 2024",
    year: "2024",
    documentType: "Proceedings",
    office: "Technology Transfer",
    size: "16.7 MB",
    tags: ["technology", "transfer", "forum", "proceedings", "extension"],
  },
  {
    id: 9,
    title: "Postharvest Training Modules",
    summary: "Training guides for postharvest handling and processing.",
    date: "Aug 30, 2024",
    year: "2024",
    documentType: "Training Material",
    office: "Farm Resources Division",
    size: "21.3 MB",
    tags: ["postharvest", "training", "module", "manual", "guide", "handling"],
  },
  {
    id: 10,
    title: "External Research Project Directory",
    summary: "Directory of externally funded research projects.",
    date: "May 17, 2024",
    year: "2024",
    documentType: "Directory",
    office: "Research Office",
    size: "4.6 MB",
    tags: ["external", "research", "project", "projects", "funded", "directory"],
  },
  {
    id: 11,
    title: "Agricultural Commodity Bulletin",
    summary: "Research and production bulletin for priority commodities.",
    date: "Feb 09, 2024",
    year: "2024",
    documentType: "Bulletin",
    office: "Crop Management Division",
    size: "7.5 MB",
    tags: ["agricultural", "commodity", "bulletin", "crop", "production"],
  },
  {
    id: 12,
    title: "Facilities and Operations Manual",
    summary: "Guidelines for laboratory access and facility operations.",
    date: "Dec 12, 2023",
    year: "2023",
    documentType: "Manual",
    office: "Administrative Office",
    size: "9.9 MB",
    tags: ["facilities", "operations", "manual", "guidelines", "laboratory"],
  },
  {
    id: 13,
    title: "Annual Financial Statement & Audit Summary 2023",
    summary: "Year-end financial report and internal audit summary covering FY 2023 CRRDC operations.",
    date: "Dec 01, 2023",
    year: "2023",
    documentType: "Financial Report",
    office: "Administrative & Finance Office",
    size: "5.1 MB",
    tags: ["financial", "finance", "budget", "audit", "statement", "report", "accounting"],
  },
  {
    id: 14,
    title: "Scientific Communication Portfolio",
    summary: "Collection of institutional media and communication outputs.",
    date: "Sep 15, 2023",
    year: "2023",
    documentType: "Portfolio",
    office: "Information and Communications",
    size: "18.2 MB",
    tags: ["scientific", "communication", "media", "portfolio", "publications"],
  },
  {
    id: 15,
    title: "Biotechnology Laboratory Reports",
    summary: "Summary reports from biotechnology laboratory activities.",
    date: "Jun 21, 2023",
    year: "2023",
    documentType: "Technical Report",
    office: "Research Office",
    size: "11.1 MB",
    tags: ["biotechnology", "biotech", "laboratory", "technical", "report"],
  },
  {
    id: 16,
    title: "Center Governance and Plans",
    summary: "Historical center governance documents and operational plans.",
    date: "Mar 08, 2023",
    year: "2023",
    documentType: "Planning Document",
    office: "CRRDC",
    size: "6.4 MB",
    tags: ["governance", "plans", "planning", "policy", "operational"],
  },
];

const STOP_WORDS = new Set([
  "a", "an", "and", "any", "are", "at", "about", "all", "available", "between",
  "by", "can", "crrdc", "do", "does", "doc", "docs", "document", "documents",
  "file", "files", "find", "for", "from", "get", "give", "have", "i", "in",
  "is", "it", "list", "looking", "me", "need", "of", "on", "or", "please",
  "record", "records", "related", "search", "show", "some", "that", "the",
  "there", "these", "this", "to", "want", "what", "where", "which", "with",
  "year", "years", "you", "archive", "archives",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  financial: ["financial", "finance", "budget", "expenditure", "audit", "fund", "accounting", "income", "revenue"],
  finance: ["financial", "finance", "budget", "expenditure", "audit", "fund", "accounting"],
  budget: ["budget", "financial", "finance", "expenditure", "fund"],
  audit: ["audit", "financial", "statement"],
  money: ["financial", "budget", "fund", "expenditure", "revenue"],
  expense: ["expenditure", "budget", "financial"],
  expenses: ["expenditure", "budget", "financial"],
  report: ["report", "reports", "statement", "summary", "accomplishment"],
  reports: ["report", "reports", "statement", "summary", "accomplishment"],
  seed: ["seed", "seeds", "registry", "distribution"],
  seeds: ["seed", "seeds", "registry", "distribution"],
  training: ["training", "module", "modules", "manual", "guide", "guides"],
  manual: ["manual", "guidelines", "guide", "training"],
  manuals: ["manual", "guidelines", "guide", "training"],
  lab: ["laboratory", "lab", "biotechnology", "facilities", "inventory"],
  laboratory: ["laboratory", "lab", "biotechnology", "facilities", "inventory"],
  research: ["research", "breeding", "biotechnology", "abstract", "project", "accomplishment"],
  project: ["project", "projects", "external", "directory"],
  projects: ["project", "projects", "external", "directory"],
  admin: ["administrative", "finance", "governance", "inventory", "manual"],
  administrative: ["administrative", "finance", "governance", "inventory", "manual"],
};

function normalizeStem(word: string): string {
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith("s") && word.length > 3 && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

interface ArchiveAnswerResult {
  items: ArchiveItem[];
  answer: string;
  interpretedFilters: string[];
  suggestion?: { label: string; query: string };
}

function queryArchiveNaturalLanguage(rawQuery: string): ArchiveAnswerResult {
  const cleaned = rawQuery.trim();
  if (!cleaned) {
    return { items: archiveItems, answer: "", interpretedFilters: [] };
  }

  const lower = cleaned.toLowerCase();

  // 1. Parse temporal constraints (exact year, range, before/after, latest/oldest)
  const yearMatches = Array.from(lower.matchAll(/\b(20\d{2})\b/g)).map((m) => Number(m[1]));
  let minYear: number | null = null;
  let maxYear: number | null = null;
  let exactYears: number[] = [];
  let sortMode: "relevance" | "newest" | "oldest" = "relevance";
  const interpretedFilters: string[] = [];

  if (yearMatches.length >= 2 && /\b(to|through|until|-|–|and|between)\b/.test(lower)) {
    minYear = Math.min(...yearMatches);
    maxYear = Math.max(...yearMatches);
    interpretedFilters.push(`Years: ${minYear}–${maxYear}`);
  } else if (yearMatches.length === 1) {
    const y = yearMatches[0];
    if (/\b(before|prior to|earlier than|under)\s+20\d{2}\b/.test(lower)) {
      maxYear = y - 1;
      interpretedFilters.push(`Before ${y}`);
    } else if (/\b(after|since|from\s+20\d{2}\s+onwards?)\b/.test(lower) && !/\bfrom\s+20\d{2}\b/.test(lower)) {
      minYear = /\bsince\b/.test(lower) ? y : y + 1;
      interpretedFilters.push(`${/\bsince\b/.test(lower) ? "Since" : "After"} ${y}`);
    } else {
      exactYears = [y];
      interpretedFilters.push(`Year: ${y}`);
    }
  } else if (yearMatches.length > 1) {
    exactYears = Array.from(new Set(yearMatches));
    interpretedFilters.push(`Years: ${exactYears.join(", ")}`);
  }

  if (/\b(latest|newest|recent|most recent)\b/.test(lower)) {
    sortMode = "newest";
    interpretedFilters.push("Sorted by newest");
  } else if (/\b(oldest|earliest|historical)\b/.test(lower)) {
    sortMode = "oldest";
    interpretedFilters.push("Sorted by oldest");
  }

  // 2. Extract semantic topic tokens (excluding years, temporal prepositions, and stopwords)
  const rawTokens = lower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter(
      (t) =>
        !/^20\d{2}$/.test(t) &&
        !STOP_WORDS.has(t) &&
        !["before", "after", "since", "until", "through", "latest", "newest", "recent", "oldest", "earliest"].includes(t),
    );

  const topicTokens = Array.from(new Set(rawTokens));
  if (topicTokens.length > 0) {
    interpretedFilters.push(`Topic: ${topicTokens.join(" ")}`);
  }

  // 3. Apply temporal filtering strictly
  const temporallyFiltered = archiveItems.filter((item) => {
    const y = Number(item.year);
    if (exactYears.length > 0 && !exactYears.includes(y)) return false;
    if (minYear !== null && y < minYear) return false;
    if (maxYear !== null && y > maxYear) return false;
    return true;
  });

  // 4. Score & filter by semantic topic match
  const scoreItem = (item: ArchiveItem, tokens: string[]): number => {
    if (tokens.length === 0) return 1;

    const haystack = [
      item.title,
      item.summary,
      item.documentType,
      item.office,
      item.date,
      ...item.tags,
    ]
      .join(" ")
      .toLowerCase();

    const titleAndType = `${item.title} ${item.documentType} ${item.office}`.toLowerCase();

    let totalScore = 0;
    let matchedTokenCount = 0;

    for (const token of tokens) {
      const stem = normalizeStem(token);
      const variants = Array.from(
        new Set([token, stem, ...(SYNONYM_MAP[token] ?? []), ...(SYNONYM_MAP[stem] ?? [])]),
      );

      let tokenBest = 0;
      for (const variant of variants) {
        if (titleAndType.includes(variant)) {
          tokenBest = Math.max(tokenBest, variant === token || variant === stem ? 5 : 3);
        } else if (haystack.includes(variant)) {
          tokenBest = Math.max(tokenBest, variant === token || variant === stem ? 3 : 2);
        }
      }

      if (tokenBest > 0) {
        matchedTokenCount += 1;
        totalScore += tokenBest;
      }
    }

    // For multi-word queries (e.g., "financial reports"), require all meaningful tokens to match
    // unless a generic word like "report" is paired with a specific topic.
    if (tokens.length > 1 && matchedTokenCount < tokens.length) {
      return 0;
    }

    return totalScore;
  };

  let scored = temporallyFiltered
    .map((item) => ({ item, score: scoreItem(item, topicTokens) }))
    .filter(({ score }) => score > 0);

  // Relaxed fallback if strict AND returned 0 on 3+ token questions (match at least half)
  if (scored.length === 0 && topicTokens.length >= 3) {
    const minNeeded = Math.ceil(topicTokens.length * 0.6);
    scored = temporallyFiltered
      .map((item) => {
        let hits = 0;
        let pts = 0;
        for (const t of topicTokens) {
          const s = scoreItem(item, [t]);
          if (s > 0) {
            hits += 1;
            pts += s;
          }
        }
        return { item, score: hits >= minNeeded ? pts : 0 };
      })
      .filter(({ score }) => score > 0);
  }

  scored.sort((a, b) => {
    if (sortMode === "newest") return Number(b.item.year) - Number(a.item.year) || b.score - a.score;
    if (sortMode === "oldest") return Number(a.item.year) - Number(b.item.year) || b.score - a.score;
    return b.score - a.score || Number(b.item.year) - Number(a.item.year);
  });

  const matchedItems = scored.map((s) => s.item);

  // 5. Generate concise, grounded AI-style natural language answer
  const yearLabel =
    exactYears.length > 0
      ? `from ${exactYears.join(", ")}`
      : minYear !== null && maxYear !== null
      ? `from ${minYear} to ${maxYear}`
      : minYear !== null
      ? `since ${minYear}`
      : maxYear !== null
      ? `before ${maxYear + 1}`
      : "";

  const topicLabel = topicTokens.length > 0 ? topicTokens.join(" ") : "archive records";

  if (matchedItems.length > 0) {
    const count = matchedItems.length;
    const noun = count === 1 ? "document" : "documents";
    const topTitles = matchedItems
      .slice(0, 3)
      .map((i) => i.title)
      .join("; ");
    const extra = count > 3 ? `, and ${count - 3} more` : "";
    const answer = `Found ${count} ${noun} matching "${topicLabel}"${yearLabel ? ` ${yearLabel}` : ""}: ${topTitles}${extra}.`;

    return { items: matchedItems, answer, interpretedFilters };
  }

  // Helpful suggestion when nothing matched (e.g., year had no match, but topic exists in another year)
  const topicOnlyMatches =
    topicTokens.length > 0
      ? archiveItems.filter((item) => scoreItem(item, topicTokens) > 0)
      : [];

  let suggestion: { label: string; query: string } | undefined;
  let answer = `No archive records matched "${cleaned}".`;

  if (topicOnlyMatches.length > 0 && yearLabel) {
    const availableYears = Array.from(new Set(topicOnlyMatches.map((i) => i.year))).sort().reverse();
    answer = `No "${topicLabel}" documents were found ${yearLabel}. The archive has ${topicOnlyMatches.length} matching ${topicOnlyMatches.length === 1 ? "record" : "records"} from ${availableYears.join(", ")}.`;
    suggestion = {
      label: `Show ${topicLabel} from ${availableYears[0]}`,
      query: `${topicLabel} from ${availableYears[0]}`,
    };
  } else {
    const allYears = Array.from(new Set(archiveItems.map((i) => i.year))).sort();
    answer = `No archive records matched "${cleaned}". Available records span ${allYears[0]}–${allYears[allYears.length - 1]} across Financial Reports, Research Reports, Registries, Training Materials, and Manuals.`;
    suggestion = {
      label: "Try: Financial reports from 2024",
      query: "financial reports from 2024",
    };
  }

  return { items: [], answer, interpretedFilters, suggestion };
}

export function Archive() {
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInputKey, setSearchInputKey] = useState(0);
  const [listAll, setListAll] = useState(false);

  const searchResult = useMemo(
    () => queryArchiveNaturalLanguage(searchQuery),
    [searchQuery],
  );
  const filteredItems = searchResult.items;

  const hasSearchQuery = searchQuery.trim().length > 0;
  const isBrowsing = hasSearchQuery || listAll;
  const visibleItems = showAll
    ? filteredItems
    : filteredItems.slice(0, initialSearchResultCount);

  const documentGroups = useMemo(() => {
    const groups = new Map<string, ArchiveItem[]>();
    for (const item of archiveItems) {
      const group = groups.get(item.documentType) ?? [];
      group.push(item);
      groups.set(item.documentType, group);
    }
    return [...groups.entries()].map(([category, items]) => ({ category, items }));
  }, []);

  const clearSearch = () => {
    setSearchQuery("");
    setListAll(false);
    setSearchInputKey((key) => key + 1);
  };

  const applySuggestedQuery = (query: string) => {
    setListAll(false);
    setShowAll(false);
    setSearchQuery(query);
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
      className="min-h-screen scroll-mt-16 bg-[#f3f3f3] pt-20 pb-12 text-neutral-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-8">
        <div className="flex justify-end gap-3">
          <NoiseBackground
            containerClassName="rounded-full p-[2px]"
            gradientColors={["rgb(0, 150, 57)", "rgb(0, 122, 46)", "rgb(234, 179, 8)"]}
            speed={0.14}
          >
            <button
              type="button"
              onClick={toggleAllDocuments}
              aria-pressed={listAll}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#007a2e] shadow-sm transition-colors hover:bg-[#f4f8f2]"
            >
              <List size={16} aria-hidden="true" />
              List All
            </button>
          </NoiseBackground>

          <NoiseBackground
            containerClassName="rounded-full p-[2px]"
            gradientColors={["rgb(0, 150, 57)", "rgb(0, 122, 46)", "rgb(234, 179, 8)"]}
            speed={0.14}
          >
            <button
              type="button"
              disabled
              title="Document upload is managed via the Admin Portal"
              aria-label="Upload Docu (Admin Portal)"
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
                text="Ask the "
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
                initialValue={searchQuery}
                ariaLabel="Ask a question about CRRDC archive documents"
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setListAll(false);
                  setShowAll(false);
                }}
                onSubmit={(event) => {
                  event.preventDefault();
                }}
                vanishOnSubmit={false}
                className="h-14 max-w-2xl"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI-style Answer Summary Panel */}
        {!listAll && hasSearchQuery && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mt-6 max-w-4xl rounded-2xl border border-neutral-200 bg-white px-5 py-4 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#009639]" />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed text-neutral-800">
                  {searchResult.answer}
                </p>

                {searchResult.interpretedFilters.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {searchResult.interpretedFilters.map((filter) => (
                      <span
                        key={filter}
                        className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700"
                      >
                        {filter}
                      </span>
                    ))}
                  </div>
                )}

                {searchResult.suggestion && (
                  <button
                    type="button"
                    onClick={() =>
                      applySuggestedQuery(searchResult.suggestion!.query)
                    }
                    className="mt-3 inline-flex cursor-pointer items-center rounded-full bg-[#009639] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#007a2e]"
                  >
                    {searchResult.suggestion.label}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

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
        ) : hasSearchQuery && filteredItems.length > 0 ? (
          <div role="tabpanel" className="mt-5">
            <FocusCards cards={visibleItems} />
          </div>
        ) : null}

        {isBrowsing && (
          <div className="mt-5 flex items-center justify-between">
            {hasSearchQuery ? (
              <button
                type="button"
                onClick={clearSearch}
                className="cursor-pointer rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-500"
              >
                Clear search
              </button>
            ) : (
              <span />
            )}
            <span className="text-xs text-neutral-500">
              {listAll ? archiveItems.length : filteredItems.length} matching archive files
            </span>
            {hasSearchQuery && filteredItems.length > initialSearchResultCount && (
              <button
                type="button"
                aria-expanded={showAll}
                onClick={() => setShowAll((current) => !current)}
                className="cursor-pointer rounded-full bg-neutral-800 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-700"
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
