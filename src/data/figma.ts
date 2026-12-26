export type DesignItem = {
  slug: string;
  title: string;
  category: string;
  type: "Group" | "Individual";
  description: string;
  tools: readonly string[];
  figmaUrl: string;
  images: readonly string[];
  isMockup?: boolean;
  color?: string;
  logo?: string;
  logoOnLight?: boolean;
};

export const MAKEUPS_FIGMA_URL =
  "https://www.figma.com/design/qXwR5RJN4bJwzN4GENSNJn/FinalTask1_Martir?node-id=0-1&t=jzoNJMsDQPTcj9Qi-1";

export const figmaProjects: readonly DesignItem[] = [
  {
    slug: "bvlgari",
    title: "BVLGARI",
    category: "E-commerce Concept",
    type: "Individual",
    description: "E-commerce concept design crafted for luxury jewelry and accessories browsing.",
    tools: ["Figma"],
    figmaUrl: "https://www.figma.com/design/UuJJUq41gQDnGCfgNeSx87/ECOMMERCE",
    images: [
      "/images/projects/figma/bvlgari/bvlgari1.png",
      "/images/projects/figma/bvlgari/bvlgari2.png",
      "/images/projects/figma/bvlgari/bvlgari3.png",
      "/images/projects/figma/bvlgari/bvlgari4.png",
      "/images/projects/figma/bvlgari/bvlgari5.png",
    ],
    isMockup: true,
  },
  {
    slug: "laura",
    title: "LAURA",
    category: "Mini LMS",
    type: "Group",
    description: "Mini learning management system design featuring login, dashboard, and course views.",
    tools: ["Figma"],
    figmaUrl: "https://www.figma.com/design/WIYg30fCtQ4ZyO3zUwoFwj/Mini-LMS_Martir---Sim?node-id=0-1",
    images: [
      "/images/projects/figma/laura/laura1.png",
      "/images/projects/figma/laura/laura2.png",
      "/images/projects/figma/laura/laura3.png",
      "/images/projects/figma/laura/laura4.png",
    ],
    isMockup: true,
  },
  {
    slug: "lootvault",
    title: "LootVault",
    category: "Web Marketplace UI",
    type: "Group",
    description: "UI design for a dark-themed gaming cosmetics marketplace and armory storefront.",
    tools: ["Figma"],
    figmaUrl: "https://www.figma.com/design/LSZPwkButqBg1ogswSwa7F/MOCKUP-WEB?node-id=0-1",
    images: [
      "/images/projects/figma/lootvault/lootvault1.png",
      "/images/projects/figma/lootvault/lootvault2.png",
      "/images/projects/figma/lootvault/lootvault3.png",
      "/images/projects/figma/lootvault/lootvault4.png",
    ],
    isMockup: true,
  },
  {
    slug: "mirva",
    title: "MIRVA",
    category: "Travel Website",
    type: "Group",
    description: "Travel website design showcasing coastal destinations, booking cues, and curated trips.",
    tools: ["Figma"],
    figmaUrl: "https://www.figma.com/design/UZvl1jb0wm46zwp1c9qaFr/MIRVA",
    images: [
      "/images/projects/figma/mirva/mirva1.png",
      "/images/projects/figma/mirva/mirva2.png",
      "/images/projects/figma/mirva/mirva3.png",
      "/images/projects/figma/mirva/mirva4.png",
      "/images/projects/figma/mirva/mirva5.png",
    ],
    isMockup: true,
  },
  {
    slug: "nextride",
    title: "NextRide",
    category: "Mobile App UI",
    type: "Group",
    description: "Mobile app concept design presented as polished multi-screen product mockups.",
    tools: ["Figma"],
    figmaUrl: "https://www.figma.com/design/Gi8nsEaCnMbxK7oUVoUXIK/NEXTRIDE-APP-Group-5",
    images: [
      "/images/projects/figma/nextride/nextride1.png",
      "/images/projects/figma/nextride/nextride2.png",
      "/images/projects/figma/nextride/nextride3.png",
      "/images/projects/figma/nextride/nextride4.png",
      "/images/projects/figma/nextride/nextride5.png",
      "/images/projects/figma/nextride/nextride6.png",
    ],
    isMockup: true,
  },
];

export const makeupBrands: readonly DesignItem[] = [
  {
    slug: "strokes",
    title: "Strokes",
    category: "Beauty Concept",
    type: "Individual",
    description: "A clean editorial layout highlighting brow and eye beauty essentials in muted sage tones. Sections organize featured products, imagery, and navigation with calm spacing.",
    tools: ["Figma"],
    figmaUrl: MAKEUPS_FIGMA_URL,
    images: ["/images/projects/figma/makeups/strokes.png"],
    color: "#5F6A59",
    logo: "/images/projects/figma/makeups/logos/strokes-logo.png",
    logoOnLight: true,
  },
  {
    slug: "happyskin",
    title: "Happy Skin",
    category: "Beauty Concept",
    type: "Individual",
    description: "A bright rose-toned concept redesign showcasing lip and complexion products with soft rounded cards. The hero pairs bold headlines with clear calls to explore the collection.",
    tools: ["Figma"],
    figmaUrl: MAKEUPS_FIGMA_URL,
    images: ["/images/projects/figma/makeups/happyskin.png"],
    color: "#E6728B",
    logo: "/images/projects/figma/makeups/logos/happyskin-logo.png",
    logoOnLight: true,
  },
  {
    slug: "teviant",
    title: "Teviant",
    category: "Beauty Concept",
    type: "Individual",
    description: "A soft blush storefront concept built around editorial portrait photography and refined typography. Product highlights and navigation keep the focus on visual elegance.",
    tools: ["Figma"],
    figmaUrl: MAKEUPS_FIGMA_URL,
    images: ["/images/projects/figma/makeups/teviant.png"],
    color: "#F9C2BD",
    logo: "/images/projects/figma/makeups/logos/teviant-logo.png",
    logoOnLight: true,
  },
  {
    slug: "sunniesface",
    title: "Sunnies Face",
    category: "Beauty Concept",
    type: "Individual",
    description: "A bold crimson concept redesign featuring strong contrast, minimal copy, and prominent product visuals. The layout guides visitors smoothly from the hero banner to featured items.",
    tools: ["Figma"],
    figmaUrl: MAKEUPS_FIGMA_URL,
    images: ["/images/projects/figma/makeups/sunniesface.png"],
    color: "#A0171A",
    logo: "/images/projects/figma/makeups/logos/sunnies-logo.png",
    logoOnLight: true,
  },
  {
    slug: "issy",
    title: "Issy",
    category: "Beauty Concept",
    type: "Individual",
    description: "A monochrome dark concept redesign emphasizing sleek framing and minimalist product grids. Clean typography and generous whitespace give the imagery room to stand out.",
    tools: ["Figma"],
    figmaUrl: MAKEUPS_FIGMA_URL,
    images: ["/images/projects/figma/makeups/issy.png"],
    color: "#1C1D20",
    logo: "/images/projects/figma/makeups/logos/issy-logo.png",
    logoOnLight: true,
  },
];
