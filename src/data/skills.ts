import { figmaProjects, makeupBrands } from "@/data/figma";
import { projects } from "@/data/projects";

export type SkillCategory =
  | "Languages"
  | "Frameworks"
  | "Backend and APIs"
  | "AI/ML"
  | "DevOps"
  | "Tools";

export type LogoTone = "color" | "mono" | "invert-dark" | "shadow-dark" | "rounded";

export type SkillItem = {
  id: string;
  name: string;
  category: SkillCategory;
  logo: string;
  logoTone: LogoTone;
  note: string;
  aliases?: readonly string[];
};

export const skills = [
  { group: "Languages", items: ["Python", "JavaScript", "HTML", "CSS", "TypeScript"] },
  { group: "Frameworks", items: ["React", "Next.js", "Flutter"] },
  { group: "Backend and APIs", items: ["FastAPI", "Supabase"] },
  { group: "AI/ML", items: ["TensorFlow", "scikit-learn", "ONNX", "YOLO11n", "MobileNetV2"] },
  { group: "DevOps", items: ["Docker", "Nginx", "Git", "Vercel"] },
  { group: "Tools", items: ["GitHub"] },
] as const;

export const techLogos: Readonly<Record<string, string>> = {
  HTML: "html.png",
  HTML5: "html.png",
  CSS: "css.png",
  JavaScript: "javascript.png",
  TypeScript: "typescript.jpg",
  "Next.js": "nextjs-logo.png",
  React: "react.png",
  FastAPI: "fast-api.png",
  Python: "python.png",
  Flutter: "flutter.png",
  Firebase: "firebase.png",
  Supabase: "supabase.png",
  Docker: "docker.png",
  Git: "git.png",
  GitHub: "github.png",
  Vercel: "vercel.png",
  TensorFlow: "tensorflow.png",
  "scikit-learn": "scikit-learn.png",
  ONNX: "onnx.png",
  YOLO11n: "yolo11n.png",
  MobileNetV2: "mobilenetv2.png",
  Nginx: "nginx.png",
};

export const skillItems: readonly SkillItem[] = [
  { id: "python", name: "Python", category: "Languages", logo: "python.png", logoTone: "color", note: "" },
  { id: "javascript", name: "JavaScript", category: "Languages", logo: "javascript.png", logoTone: "color", note: "" },
  { id: "html", name: "HTML", category: "Languages", logo: "html.png", logoTone: "color", note: "", aliases: ["html5"] },
  { id: "css", name: "CSS", category: "Languages", logo: "css.png", logoTone: "color", note: "" },
  { id: "typescript", name: "TypeScript", category: "Languages", logo: "typescript.jpg", logoTone: "rounded", note: "" },
  { id: "react", name: "React", category: "Frameworks", logo: "react.png", logoTone: "color", note: "" },
  { id: "nextjs", name: "Next.js", category: "Frameworks", logo: "nextjs-logo.png", logoTone: "invert-dark", note: "", aliases: ["next.js"] },
  { id: "flutter", name: "Flutter", category: "Frameworks", logo: "flutter.png", logoTone: "color", note: "" },
  { id: "fastapi", name: "FastAPI", category: "Backend and APIs", logo: "fast-api.png", logoTone: "color", note: "" },
  { id: "supabase", name: "Supabase", category: "Backend and APIs", logo: "supabase.png", logoTone: "color", note: "" },
  { id: "tensorflow", name: "TensorFlow", category: "AI/ML", logo: "tensorflow.png", logoTone: "color", note: "" },
  { id: "scikit-learn", name: "scikit-learn", category: "AI/ML", logo: "scikit-learn.png", logoTone: "shadow-dark", note: "" },
  { id: "onnx", name: "ONNX", category: "AI/ML", logo: "onnx.png", logoTone: "color", note: "" },
  { id: "yolo11n", name: "YOLO11n", category: "AI/ML", logo: "yolo11n.png", logoTone: "color", note: "" },
  { id: "mobilenetv2", name: "MobileNetV2", category: "AI/ML", logo: "mobilenetv2.png", logoTone: "color", note: "" },
  { id: "docker", name: "Docker", category: "DevOps", logo: "docker.png", logoTone: "color", note: "" },
  { id: "nginx", name: "Nginx", category: "DevOps", logo: "nginx.png", logoTone: "color", note: "" },
  { id: "git", name: "Git", category: "DevOps", logo: "git.png", logoTone: "color", note: "" },
  { id: "vercel", name: "Vercel", category: "DevOps", logo: "vercel.png", logoTone: "mono", note: "" },
  { id: "github", name: "GitHub", category: "Tools", logo: "github.png", logoTone: "invert-dark", note: "" },
];

export const learning: readonly SkillItem[] = [];

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export function getUsedIn(techId: string): string[] {
  const item = skillItems.find((entry) => entry.id === techId);
  if (!item) return [];

  const keys = new Set(
    [item.id, item.name, ...(item.aliases ?? [])].map((entry) => normalize(entry))
  );

  const matched = projects
    .filter((project) => project.stack.some((tool) => keys.has(normalize(tool))))
    .map((project) => project.title);

  if (techId === "figma" && figmaProjects.length + makeupBrands.length > 0) {
    matched.push("Figma designs");
  }

  return matched;
}

export function getProjectSkillIds(projectSlug: string): string[] {
  const project = projects.find((entry) => entry.slug === projectSlug);
  if (!project) return [];
  const stackKeys = new Set(project.stack.map((tool) => normalize(tool)));

  return skillItems
    .filter((item) => {
      const keys = [item.id, item.name, ...(item.aliases ?? [])].map((entry) => normalize(entry));
      return keys.some((key) => stackKeys.has(key));
    })
    .map((item) => item.id);
}

export const marquee = [
  "HTML", "CSS", "JavaScript", "TypeScript", "Next.js", "Python",
  "Flutter", "Supabase", "Docker", "Git", "GitHub", "Vercel", "TensorFlow",
  "scikit-learn", "ONNX", "YOLO11n", "MobileNetV2", "Nginx",
].map((name) => ({ name, image: techLogos[name] }));

export const heroChips = ["HTML5", "CSS", "JavaScript", "Python", "React", "Next.js", "Flutter", "Supabase"] as const;
export const orbitIcons = ["Python", "Flutter", "Next.js", "Supabase", "Docker", "JavaScript", "HTML", "TypeScript"] as const;

export const strengths = [
  { title: "AI / ML", description: "Working with machine learning models and Python-based applications.", icon: "spark" },
  { title: "Full-stack", description: "Connecting interfaces, APIs, and data across the stack.", icon: "layers" },
  { title: "Cross-platform", description: "Building for web, mobile, and progressive web apps.", icon: "devices" },
  { title: "Clean design", description: "Bringing a considered visual approach to digital interfaces.", icon: "pen" },
] as const;
