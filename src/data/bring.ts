import { figmaProjects, makeupBrands } from "@/data/figma";
import { projects } from "@/data/projects";

export type BringStat = {
  value: number;
  label: string;
  source: string;
};

export type BringCard = {
  id: "ai-ml" | "full-stack" | "cross-platform" | "clean-design";
  title: string;
  description: string;
  tag: string;
  stat: BringStat;
  projectSlug: string | null;
  targetSection: string;
  linkLabel: string;
  colSpan: 1 | 2;
  visualDescription: string;
};

const fruitect = projects.find((project) => project.slug === "fruitect");
const metric = projects.find((project) => project.slug === "metric");

const fruitectModels = (fruitect?.stack ?? []).filter(
  (tool) => tool === "MobileNetV2" || tool === "YOLO11n"
);

export const bringCards: readonly BringCard[] = [
  {
    id: "ai-ml",
    title: "AI / ML",
    description: "Image models trained in Python and exported to ONNX.",
    tag: "Models",
    stat: {
      value: fruitectModels.length,
      label: fruitectModels.length === 1 ? "model" : "models",
      source: "FRUITECT stack (MobileNetV2 and YOLO11n) in src/data/projects.ts",
    },
    projectSlug: fruitect ? fruitect.slug : null,
    targetSection: "#work",
    linkLabel: "See it in FRUITECT",
    colSpan: 2,
    visualDescription:
      "Animated preview of FRUITECT scanning citrus fruits with bounding boxes and freshness labels.",
  },
  {
    id: "full-stack",
    title: "Full-stack",
    description: "Next.js, Python and Supabase, containerized with Docker and served through Nginx.",
    tag: "Architecture",
    stat: {
      value: metric?.stack.length ?? 0,
      label: "tools in stack",
      source: "M.E.T.R.I.C. stack in src/data/projects.ts",
    },
    projectSlug: metric ? metric.slug : null,
    targetSection: "#work",
    linkLabel: "See it in M.E.T.R.I.C.",
    colSpan: 1,
    visualDescription:
      "Architecture diagram showing Browser connecting to Next.js and Supabase, with Python, Docker, and Nginx chips.",
  },
  {
    id: "cross-platform",
    title: "Cross-platform",
    description: "One idea shipped to web and mobile, installable as a PWA.",
    tag: "Responsive",
    stat: {
      value: fruitect?.platforms.length ?? 2,
      label: "platforms",
      source: "FRUITECT platforms (web and mobile) in src/data/projects.ts",
    },
    projectSlug: fruitect ? fruitect.slug : null,
    targetSection: "#work",
    linkLabel: "See it in FRUITECT",
    colSpan: 1,
    visualDescription:
      "Interactive layout preview morphing between a laptop three-column view and a phone one-column view.",
  },
  {
    id: "clean-design",
    title: "Clean design",
    description: "Interfaces designed in Figma, from color and type tokens to final screens.",
    tag: "Design system",
    stat: {
      value: figmaProjects.length + makeupBrands.length,
      label: "Figma designs",
      source: "Five Figma projects plus five makeup brand concepts in src/data/figma.ts",
    },
    projectSlug: null,
    targetSection: "#figma-designs",
    linkLabel: "See it in Figma designs",
    colSpan: 2,
    visualDescription:
      "Live color swatches read from CSS variables paired with Poppins type specimens and button previews.",
  },
];
