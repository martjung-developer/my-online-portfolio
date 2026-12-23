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

export const marquee = [
  "HTML", "CSS", "JavaScript", "TypeScript", "Next.js", "Python",
  "Flutter", "Supabase", "Docker", "Git", "GitHub", "Vercel", "TensorFlow",
  "scikit-learn", "ONNX", "YOLO11n", "MobileNetV2", "Nginx",
].map(name => ({ name, image: techLogos[name] }));

export const heroChips = ["HTML5", "CSS", "JavaScript", "Python", "React", "Next.js", "Flutter", "Supabase"] as const;
export const orbitIcons = ["Python", "Flutter", "Next.js", "Supabase", "Docker", "JavaScript", "HTML", "TypeScript"] as const;

export const strengths = [
  { title: "AI / ML", description: "Working with machine learning models and Python-based applications.", icon: "spark" },
  { title: "Full-stack", description: "Connecting interfaces, APIs, and data across the stack.", icon: "layers" },
  { title: "Cross-platform", description: "Building for web, mobile, and progressive web apps.", icon: "devices" },
  { title: "Clean design", description: "Bringing a considered visual approach to digital interfaces.", icon: "pen" },
] as const;
