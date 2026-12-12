export interface PersonnelProfile {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export const CRRDC_PERSONNEL: Record<string, PersonnelProfile> = {
  franzGarcia: {
    id: "personnel-franz-garcia",
    name: "Dr. Franz Marielle Nogoy Garcia",
    role: "Center Director, CRRDC",
    avatar: "/images/crrdc-logo.png",
  },
  clsuResearchExtension: {
    id: "personnel-clsu-re",
    name: "CLSU Research & Extension",
    role: "Research & Extension Office",
    avatar: "/images/clsu-logo.png",
  },
  memoEditorial: {
    id: "personnel-memo-editorial",
    name: "CRRDC Communications Desk",
    role: "MEMO Editorial Unit",
    avatar: "/images/crrdc-logo.png",
  },
};

export interface ArticleItem {
  slug: string;
  title: string;
  category: string;
  description: string;
  content: string[];
  image: string;
  images?: string[];
  /** Personnel credited as the project/report author (shown bottom-right on cards) */
  author: string;
  authorAvatar: string;
  authorRole?: string;
  /** Separate article writer/contributor displayed inside the opened article */
  articleAuthor?: string;
  articleAuthorAvatar?: string;
  articleAuthorRole?: string;
  date: string;
  readTime: string;
  youtubeId?: string;
  youtubeUrl?: string;
}

export interface VideoArticleItem {
  id: string;
  title: string;
  description: string;
  date: string;
  duration: string;
  thumbnail: string;
  youtubeId: string;
  youtubeUrl: string;
}

export const SPOTLIGHT_VIDEO: VideoArticleItem = {
  id: "clsu-avp-urpo",
  title: "Central Luzon State University — Research & Innovation Showcase",
  description:
    "Discover how CLSU and the Crops and Resources Research and Development Center advance science-driven agriculture, crop breeding, and sustainable AANR development.",
  date: "December 2026",
  duration: "Featured Video",
  thumbnail: "/images/clsu-campus-banner.jpg",
  youtubeId: "sUCMhAVgYhQ",
  youtubeUrl: "https://www.youtube.com/watch?v=sUCMhAVgYhQ",
};

export const LATEST_VIDEO_ARTICLES: VideoArticleItem[] = [
  {
    id: "video-knowledge-products",
    title: "Knowledge Products & Extension Media",
    description: "Research monographs, farmer guides, and multimedia extension features.",
    date: "November 2026",
    duration: "Watch on YouTube",
    thumbnail: "/images/facilities/multimedia-editing-and-management-operations-memo.jpg",
    youtubeId: "sUCMhAVgYhQ",
    youtubeUrl: "https://www.youtube.com/watch?v=sUCMhAVgYhQ",
  },
  {
    id: "video-dawn-of-innovation",
    title: "The Dawn of Agricultural Innovation",
    description: "Climate-resilient crop varieties and research breakthroughs at CLSU.",
    date: "October 2026",
    duration: "Watch on YouTube",
    thumbnail: "/images/hero/hero-pic1.jpg",
    youtubeId: "sUCMhAVgYhQ",
    youtubeUrl: "https://www.youtube.com/results?search_query=Central+Luzon+State+University+CRRDC+agricultural+innovation",
  },
  {
    id: "video-ethics-review",
    title: "Research Integrity & Biosafety Standards",
    description: "Inside CLSU's laboratory protocols and responsible agricultural research.",
    date: "November 2026",
    duration: "Watch on YouTube",
    thumbnail: "/images/facilities/agro-biological-research-laboratory.jpg",
    youtubeId: "sUCMhAVgYhQ",
    youtubeUrl: "https://www.youtube.com/results?search_query=Central+Luzon+State+University+research+laboratory",
  },
  {
    id: "video-generated-technologies",
    title: "Generated Technologies & Seed Systems",
    description: "Field-tested crop varieties, post-harvest tools, and certified seeds.",
    date: "November 2026",
    duration: "Watch on YouTube",
    thumbnail: "/images/facilities/food-product-and-development-laboratory.jpg",
    youtubeId: "sUCMhAVgYhQ",
    youtubeUrl: "https://www.youtube.com/results?search_query=CLSU+KAMALIG+agricultural+technologies",
  },
  {
    id: "video-community-engagements",
    title: "Community Engagements & Field Days",
    description: "Hands-on technology transfer with Central Luzon farming communities.",
    date: "November 2026",
    duration: "Watch on YouTube",
    thumbnail: "/images/divisions/crop-management-division.jpg",
    youtubeId: "sUCMhAVgYhQ",
    youtubeUrl: "https://www.youtube.com/results?search_query=CLSU+Research+and+Extension+farmers+field+day",
  },
];

export const FEATURED_ARTICLE: ArticleItem = {
  slug: "university-research-program-office-urpo",
  title: "University Research Program Office (URPO)",
  category: "R&D Centers",
  description:
    "A core office under the R&E Program that brings specialized centers together for inclusive and sustainable AANR development.",
  content: [
    "The University Research Program Office (URPO) serves as the central coordinating hub under Central Luzon State University's Research and Extension (R&E) Program. It unifies specialized research centers, laboratories, and multidisciplinary teams to deliver science-based solutions for agriculture, aquatic, and natural resources (AANR).",
    "Through collaborative governance and shared research infrastructure, URPO streamlines grant management, technology commercialization, and community extension initiatives across Region III and beyond.",
    "Under the leadership of Center Director Dr. Franz Marielle Nogoy Garcia, CRRDC and its partner units continue to advance climate-resilient crop production, precision farming, and farmer-centered innovation.",
  ],
  image: "/images/clsu-campus-banner.jpg",
  author: "Dr. Franz Marielle Nogoy Garcia",
  authorAvatar: "/images/clsu-logo.png",
  date: "December 2026",
  readTime: "4 min read",
};

export const LATEST_POSTS: ArticleItem[] = [
  {
    slug: "ethics-review-committee",
    title: "Ethics Review Committee",
    category: "Research & Extension",
    description:
      "Ensuring ethical integrity, biosafety compliance, and responsible research conduct across all university R&D initiatives.",
    content: [
      "The CLSU Ethics Review Committee safeguards the rights, safety, and welfare of human participants, animal subjects, and environmental ecosystems involved in university-led research.",
      "All proposals undergo rigorous protocol screening aligned with national and international research ethics standards before field or laboratory implementation.",
    ],
    image: "/images/facilities/agro-biological-research-laboratory.jpg",
    images: [
      "/images/facilities/agro-biological-research-laboratory.jpg",
      "/images/facilities/crop-pest-and-disease-diagnostic-laboratory.jpg",
      "/images/facilities/molecular-biology-and-biotechnology-laboratory.jpg",
    ],
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "November 24, 2026",
    readTime: "3 min read",
  },
  {
    slug: "generated-technologies",
    title: "Generated Technologies",
    category: "Research & Extension",
    description:
      "Explore patented crop varieties, post-harvest equipment, and sustainable farming innovations developed by CLSU researchers.",
    content: [
      "CRRDC and CLSU's R&D divisions consistently generate practical, field-tested agricultural technologies ranging from high-yielding seed varieties to bio-fertilizer formulations and post-harvest cold-chain systems.",
      "Many of these technologies have secured intellectual property protection through patents and utility models, ready for adoption by cooperatives and agribusinesses.",
    ],
    image: "/images/facilities/food-product-and-development-laboratory.jpg",
    images: [
      "/images/facilities/food-product-and-development-laboratory.jpg",
      "/images/facilities/seed-technology-and-post-harvest-laboratory.jpg",
      "/images/facilities/cold-storage-facility.jpg",
    ],
    author: "Dr. Franz Marielle Nogoy Garcia",
    authorAvatar: "/images/clsu-logo.png",
    date: "November 18, 2026",
    readTime: "5 min read",
  },
  {
    slug: "community-engagements",
    title: "Community Engagements",
    category: "Research & Extension",
    description:
      "Partnering with local farming communities, LGUs, and cooperatives for hands-on technology transfer and capacity building.",
    content: [
      "Extension and community engagement bridge laboratory discoveries with real-world farm productivity. CRRDC conducts seasonal field days, farmer field schools, and technical trainings across Central Luzon.",
      "By working closely with local government units and agricultural cooperatives, researchers gather direct field feedback to refine crop management recommendations.",
    ],
    image: "/images/divisions/crop-management-division.jpg",
    images: [
      "/images/divisions/crop-management-division.jpg",
      "/images/divisions/plant-breeding-and-genetic-resources-division.jpg",
      "/images/hero/hero-pic5.jpg",
    ],
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "November 10, 2026",
    readTime: "4 min read",
  },
  {
    slug: "knowledge-products",
    title: "Knowledge Products",
    category: "Research & Extension",
    description:
      "Access peer-reviewed monographs, farmer guides, policy briefs, and digital extension materials published by CRRDC.",
    content: [
      "Through the Multimedia Editing and Management Operations (MEMO) unit, CRRDC transforms complex scientific findings into accessible manuals, instructional videos, and policy briefs.",
      "These knowledge products support students, extension workers, and farmers in adopting evidence-based agricultural practices.",
    ],
    image:
      "/images/facilities/multimedia-editing-and-management-operations-memo.jpg",
    images: [
      "/images/facilities/multimedia-editing-and-management-operations-memo.jpg",
      "/images/hero/hero-pic3.jpg",
      "/images/hero/hero-pic4.jpg",
    ],
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "November 02, 2026",
    readTime: "3 min read",
  },
];

export const BENTO_ARTICLES: ArticleItem[] = [
  {
    slug: "the-dawn-of-innovation",
    title: "The Dawn of Innovation",
    category: "Crop Science",
    description:
      "Explore the birth of groundbreaking ideas and inventions shaping climate-resilient agriculture.",
    content: [
      "Agricultural innovation at CRRDC begins with identifying pressing challenges faced by Filipino farmers—from shifting rainfall patterns to emerging crop pests.",
      "By combining traditional agronomic wisdom with modern biotechnology, researchers pioneer resilient crop varieties and sustainable cultivation systems.",
    ],
    image: "/images/hero/hero-pic1.jpg",
    images: [
      "/images/hero/hero-pic1.jpg",
      "/images/facilities/plant-breeding-and-nursery-laboratory.jpg",
      "/images/hero/hero-pic2.jpg",
    ],
    author: "Dr. Franz Marielle Nogoy Garcia",
    authorAvatar: "/images/clsu-logo.png",
    date: "October 28, 2026",
    readTime: "4 min read",
  },
  {
    slug: "the-digital-revolution",
    title: "The Digital Revolution",
    category: "Agri-Tech",
    description:
      "Dive into the transformative power of technology across seed registries, telemetry, and lab access.",
    content: [
      "Digital platforms are transforming how agricultural data is collected, verified, and shared. From online seed registries to microclimate weather telemetry, CRRDC is modernizing research workflows.",
      "Real-time monitoring empowers researchers and growers to make faster, data-driven decisions throughout the cropping season.",
    ],
    image: "/images/divisions/information-and-communications-division.jpg",
    images: [
      "/images/divisions/information-and-communications-division.jpg",
      "/images/hero/hero-pic3.jpg",
      "/images/facilities/multimedia-editing-and-management-operations-memo.jpg",
    ],
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "October 21, 2026",
    readTime: "3 min read",
  },
  {
    slug: "the-art-of-design",
    title: "The Art of Design",
    category: "Engineering",
    description:
      "Discover thoughtful and functional engineering for post-harvest storage and farm machinery.",
    content: [
      "Thoughtful engineering design directly reduces post-harvest losses and labor costs for smallholder farmers.",
      "CRRDC's farm resources and post-harvest division develops practical, locally maintainable tools tailored to regional cropping systems.",
    ],
    image:
      "/images/divisions/farm-resources-and-post-harvest-division.jpg",
    images: [
      "/images/divisions/farm-resources-and-post-harvest-division.jpg",
      "/images/facilities/cold-storage-facility.jpg",
      "/images/facilities/seed-technology-and-post-harvest-laboratory.jpg",
    ],
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "October 15, 2026",
    readTime: "4 min read",
  },
  {
    slug: "the-power-of-communication",
    title: "The Power of Communication",
    category: "Extension & Media",
    description:
      "Understand the impact of effective science communication in bringing research findings to farming communities.",
    content: [
      "Scientific breakthroughs achieve their fullest impact only when clearly communicated to the communities they are designed to serve.",
      "Through multimedia storytelling, field demonstrations, and digital bulletins, CRRDC ensures research insights reach farmers in clear, actionable formats.",
    ],
    image: "/images/hero/hero-pic3.jpg",
    images: [
      "/images/hero/hero-pic3.jpg",
      "/images/facilities/multimedia-editing-and-management-operations-memo.jpg",
      "/images/hero/hero-pic4.jpg",
    ],
    author: "Dr. Franz Marielle Nogoy Garcia",
    authorAvatar: "/images/clsu-logo.png",
    date: "October 09, 2026",
    readTime: "5 min read",
  },
  {
    slug: "the-pursuit-of-knowledge",
    title: "The Pursuit of Knowledge",
    category: "Genomics & Biotech",
    description:
      "Join the quest for understanding plant genetics, soil health, and molecular crop improvement.",
    content: [
      "Inside CLSU's molecular biology and soil analytical laboratories, researchers investigate genetic markers and nutrient dynamics that underpin crop performance.",
      "This foundational knowledge accelerates breeding cycles and informs precision soil management across Central Luzon.",
    ],
    image:
      "/images/facilities/molecular-biology-and-biotechnology-laboratory.jpg",
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "October 02, 2026",
    readTime: "4 min read",
  },
  {
    slug: "the-joy-of-creation",
    title: "The Joy of Creation",
    category: "Product Development",
    description:
      "Experience the process of turning indigenous crops into value-added food and bioenergy products.",
    content: [
      "Value-adding transforms raw agricultural harvests into shelf-stable, nutritious food products and renewable bioenergy inputs.",
      "CRRDC's food product development team collaborates with local entrepreneurs to bring university-formulated products to market.",
    ],
    image: "/images/facilities/cold-storage-facility.jpg",
    author: "CLSU Research & Extension",
    authorAvatar: "/images/clsu-logo.png",
    date: "September 25, 2026",
    readTime: "3 min read",
  },
  {
    slug: "the-spirit-of-adventure",
    title: "The Spirit of Adventure",
    category: "Field Research",
    description:
      "Embark on collaborative multi-location trials and discoveries across Central Luzon's diverse agro-ecosystems.",
    content: [
      "Field trials take CRRDC researchers across rainfed uplands, irrigated lowlands, and coastal farming communities throughout Region III.",
      "Every multi-location trial strengthens our understanding of how new crop varieties perform under real-world farmer conditions.",
    ],
    image: "/images/hero/hero-pic5.jpg",
    author: "Dr. Franz Marielle Nogoy Garcia",
    authorAvatar: "/images/clsu-logo.png",
    date: "September 18, 2026",
    readTime: "4 min read",
  },
];

export const ALL_ARTICLES: ArticleItem[] = [
  FEATURED_ARTICLE,
  ...LATEST_POSTS,
  ...BENTO_ARTICLES,
];

export const LATEST_ARTICLES: ArticleItem[] = [
  ...LATEST_POSTS,
  ...BENTO_ARTICLES.slice(0, 4),
];

export function getArticleBySlug(slug: string): ArticleItem | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

const HONORIFIC_PREFIXES = new Set([
  "dr.",
  "prof.",
  "engr.",
  "atty.",
  "mr.",
  "ms.",
  "mrs.",
  "hon.",
  "dir.",
  "arch.",
]);

/**
 * Formats long author/personnel names cleanly for compact cards
 * (e.g. "Dr. Franz Marielle Nogoy Garcia" -> "Dr. FMNGarcia").
 */
export function formatCompactAuthorName(name: string, maxLength = 18): string {
  const trimmed = name.trim();
  if (trimmed.length <= maxLength) return trimmed;

  if (trimmed.toLowerCase() === "clsu research & extension") return "CLSU R&E";
  if (trimmed.toLowerCase() === "crrdc communications desk") return "CRRDC Comms";

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length < 2) return trimmed;

  // Handle institutional/office names without collapsing into initials+surname
  if (
    trimmed.includes("&") ||
    /\b(office|division|center|unit|desk|committee|institute)\b/i.test(trimmed)
  ) {
    return parts.slice(0, 2).join(" ");
  }

  let prefix = "";
  let nameParts = parts;
  if (HONORIFIC_PREFIXES.has(parts[0].toLowerCase()) && parts.length >= 3) {
    prefix = `${parts[0]} `;
    nameParts = parts.slice(1);
  }

  const surname = nameParts[nameParts.length - 1];
  const initials = nameParts
    .slice(0, -1)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return `${prefix}${initials}${surname}`;
}
