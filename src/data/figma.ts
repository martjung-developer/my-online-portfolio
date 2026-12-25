export type FigmaProject = {
  slug: string;
  title: string;
  type: "Group" | "Individual";
  description: string;
  figmaUrl: string;
  images: readonly string[];
};

export const figmaProjects: readonly FigmaProject[] = [
  {
    slug: "lootvault",
    title: "LootVault",
    type: "Group",
    description: "UI design for a web project.",
    figmaUrl: "https://www.figma.com/design/LSZPwkButqBg1ogswSwa7F/MOCKUP-WEB?node-id=0-1",
    images: [
      "/images/projects/figma/lootvault/lootvault1.png",
      "/images/projects/figma/lootvault/lootvault2.png",
      "/images/projects/figma/lootvault/lootvault3.png",
      "/images/projects/figma/lootvault/lootvault4.png",
    ],
  },
  {
    slug: "laura",
    title: "Laura",
    type: "Group",
    description: "Mini learning management system design.",
    figmaUrl: "https://www.figma.com/design/WIYg30fCtQ4ZyO3zUwoFwj/Mini-LMS_Martir---Sim?node-id=0-1",
    images: [
      "/images/projects/figma/laura/laura1.png",
      "/images/projects/figma/laura/laura2.png",
      "/images/projects/figma/laura/laura3.png",
      "/images/projects/figma/laura/laura4.png",
    ],
  },
  {
    slug: "nextride",
    title: "NextRide",
    type: "Group",
    description: "Mobile app design.",
    figmaUrl: "https://www.figma.com/design/Gi8nsEaCnMbxK7oUVoUXIK/NEXTRIDE-APP-Group-5",
    images: [
      "/images/projects/figma/nextride/nextride1.png",
      "/images/projects/figma/nextride/nextride2.png",
    ],
  },
  {
    slug: "bvlgari",
    title: "BVLGARI",
    type: "Individual",
    description: "E-commerce concept design.",
    figmaUrl: "https://www.figma.com/design/UuJJUq41gQDnGCfgNeSx87/ECOMMERCE",
    images: [
      "/images/projects/figma/bvlgari/bvlgari1.png",
      "/images/projects/figma/bvlgari/bvlgari2.png",
      "/images/projects/figma/bvlgari/bvlgari3.png",
      "/images/projects/figma/bvlgari/bvlgari4.png",
      "/images/projects/figma/bvlgari/bvlgari5.png",
    ],
  },
  {
    slug: "mirva",
    title: "MIRVA",
    type: "Group",
    description: "Travel website design.",
    figmaUrl: "https://www.figma.com/design/UZvl1jb0wm46zwp1c9qaFr/MIRVA",
    images: [
      "/images/projects/figma/mirva/mirva1.png",
      "/images/projects/figma/mirva/mirva2.png",
      "/images/projects/figma/mirva/mirva3.png",
      "/images/projects/figma/mirva/mirva4.png",
      "/images/projects/figma/mirva/mirva5.png",
    ],
  },
];
