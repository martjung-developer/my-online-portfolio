export type Project = {
  slug: string;
  title: string;
  role: string;
  period: string;
  platforms: readonly string[];
  summary: string;
  description: string;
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
    features: [],
    stack: ["Next.js", "Python", "Supabase", "Docker", "Nginx"],
    screenshots: ["/images/projects/metric-1.png"],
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
    features: [],
    stack: ["Flutter", "Python", "FastAPI", "TensorFlow", "scikit-learn", "ONNX", "YOLO11n", "MobileNetV2", "Nginx"],
    screenshots: ["/images/projects/fruitect-1.png"],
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
    features: [],
    stack: ["HTML", "CSS", "JavaScript"],
    screenshots: ["/images/projects/word-scrabble-1.png"],
    liveUrl: "https://word-scrabble-game.vercel.app/",
    repoUrl: "https://github.com/martjung-developer/word-scrabble-game",
    accent: "#8FA8D6",
  },
];
