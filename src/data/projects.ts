export type Project = {
  slug: string;
  title: string;
  role: string;
  period: string;
  platforms: readonly string[];
  summary: string;
  description: string;
  buildDescription: string;
  features: readonly string[];
  stack: readonly string[];
  screenshots: readonly string[];
  demoUrl?: string;
  liveUrl: string;
  repoUrl: string;
  accent: string;
};

export const projects: readonly Project[] = [
  {
    slug: "metric",
    title: "M.E.T.R.I.C.",
    role: "Project Manager and Full-Stack Developer",
    period: "Jan 2025 — Present",
    platforms: ["Web", "Mobile (PWA)"],
    summary: "Mock Board Examination System.",
    description: "Mock Board Examination System built with a partner.",
    buildDescription: "Built with a partner using Next.js, Python, Supabase, Docker, and Nginx, as listed in the project data.",
    features: [],
    stack: ["Next.js", "Python", "Supabase", "Docker", "Nginx"],
    screenshots: ["/images/projects/metric/metric.png"],
    liveUrl: "https://metric-supabase-app-stv1.vercel.app/",
    repoUrl: "https://github.com/martjung-developer/metric_supabase-app",
    accent: "#8FA8D6",
  },
  {
    slug: "fruitect",
    title: "FRUITECT",
    role: "",
    period: "Aug 2025 — Present",
    platforms: ["Web", "Mobile (PWA)"],
    summary: "AI fruit detection app.",
    description: "AI fruit detection app with no database.",
    buildDescription: "Built with Flutter and a Python API stack that lists FastAPI, TensorFlow, scikit-learn, ONNX, YOLO11n, MobileNetV2, and Nginx.",
    features: [],
    stack: ["Flutter", "Python", "FastAPI", "TensorFlow", "scikit-learn", "ONNX", "YOLO11n", "MobileNetV2", "Nginx"],
    screenshots: [
      "/images/projects/fruitect/fruitect-1.jpeg",
      "/images/projects/fruitect/fruitect-2.png",
      "/images/projects/fruitect/fruitect-3.png",
      "/images/projects/fruitect/fruitect-4.png",
    ],
    liveUrl: "https://fruit-detector-iota.vercel.app/",
    repoUrl: "https://github.com/martjung-developer/fruit-detector-app",
    accent: "#8FA8D6",
  },
  {
    slug: "word-scrabble",
    title: "Word Scrabble",
    role: "",
    period: "Sep — Dec 2025",
    platforms: ["Web", "Mobile"],
    summary: "Word game.",
    description: "Word game for web and mobile.",
    buildDescription: "Built for web and mobile with HTML, CSS, and JavaScript.",
    features: [],
    stack: ["HTML", "CSS", "JavaScript"],
    screenshots: ["/images/projects/word-scrabble/word-scrabble.png"],
    liveUrl: "https://word-scrabble-game.vercel.app/",
    repoUrl: "https://github.com/martjung-developer/word-scrabble-game",
    accent: "#8FA8D6",
  },
];

export const screenshotDimensions: Readonly<Record<string, { width: number; height: number }>> = {
  "/images/projects/metric/metric.png": { width: 1920, height: 1080 },
  "/images/projects/fruitect/fruitect-1.jpeg": { width: 828, height: 1696 },
  "/images/projects/fruitect/fruitect-2.png": { width: 828, height: 1694 },
  "/images/projects/fruitect/fruitect-3.png": { width: 828, height: 1695 },
  "/images/projects/fruitect/fruitect-4.png": { width: 828, height: 1694 },
  "/images/projects/word-scrabble/word-scrabble.png": { width: 1899, height: 1080 },
};

export function isLandscapeScreenshot(path?: string) {
  const dimensions = path ? screenshotDimensions[path] : undefined;
  return !!dimensions && dimensions.width > dimensions.height;
}
