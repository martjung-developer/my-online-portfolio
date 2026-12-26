"use client";

import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import * as THREE from "three";
import { TechLogo } from "@/components/ui/TechLogo";

export type StoryProject = {
  title: string;
  summary: string;
  how: string;
  stack: string[];
  image: string;
  liveUrl: string;
  repoUrl: string;
};

type Progress = RefObject<{ p: number }>;

const COLORS = ["#8f8a81", "#e3e2de", "#2b2b2d"];
const VIEW = 4.5;
const SIMPLE = "(max-width: 767px), (prefers-reduced-motion: reduce)";
const ease = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);

const MODEL_CONFIGS = [
  { url: "/models/iphone_15_pro_max_in_blue_titanium.glb", screenMat: "screen", screenMesh: "", flipY: false },
  { url: "/models/aiphone_15_pro_-_low_poly_smartphone.glb", screenMat: "Screen", screenMesh: "BasePhone_Screen_0", flipY: true },
  { url: "/models/iphone-15-pro.glb", screenMat: "", screenMesh: "xXDHkMplTIDAXLN", flipY: true },
] as const;

function useScreens(projects: StoryProject[]) {
  const invalidate = useThree((state) => state.invalidate);
  const screens = useMemo(() => projects.map((_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 1266;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = MODEL_CONFIGS[i]?.flipY ?? true;
    texture.anisotropy = 8;
    return { canvas, texture };
  }), [projects]);

  useEffect(() => {
    screens.forEach(({ canvas, texture }, i) => {
      const image = new window.Image();
      image.onload = () => {
        const context = canvas.getContext("2d");
        if (!context) return;
        const isLandscape = image.width > image.height;
        const padX = isLandscape ? 24 : 52;
        const drawWidth = canvas.width - padX * 2;
        const drawHeight = (image.height / image.width) * drawWidth;
        const offsetY = (canvas.height - drawHeight) / 2;
        context.fillStyle = isLandscape ? "#0a0a0a" : "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, padX, offsetY, drawWidth, drawHeight);
        texture.needsUpdate = true;
        invalidate();
      };
      image.src = projects[i].image;
    });
    return () => screens.forEach(({ texture }) => texture.dispose());
  }, [screens, projects, invalidate]);

  return screens;
}

function Phone({ projects, progress }: { projects: StoryProject[]; progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const screens = useScreens(projects);
  const gltf0 = useGLTF(MODEL_CONFIGS[0].url);
  const gltf1 = useGLTF(MODEL_CONFIGS[1].url);
  const gltf2 = useGLTF(MODEL_CONFIGS[2].url);
  const invalidate = useThree((state) => state.invalidate);
  const pointer = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.current.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ty = (event.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    const onLeave = () => {
      pointer.current.tx = 0;
      pointer.current.ty = 0;
      invalidate();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [invalidate]);

  const { models, screenMats } = useMemo(() => {
    const gltfs = [gltf0, gltf1, gltf2];
    const builtModels: THREE.Group[] = [];
    const builtScreenMats: THREE.MeshBasicMaterial[] = [];

    gltfs.forEach((gltf, idx) => {
      const cfg = MODEL_CONFIGS[idx];
      const clone = gltf.scene.clone(true);
      const box = new THREE.Box3().setFromObject(clone);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const scale = 2.89 / (size.y || 1);
      clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      clone.scale.setScalar(scale);

      const screenMaterial = new THREE.MeshBasicMaterial({
        map: screens[idx % screens.length].texture,
        toneMapped: false,
      });
      builtScreenMats.push(screenMaterial);

      clone.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const mat = child.material;
        const matName = mat instanceof THREE.Material ? mat.name : "";
        if ((cfg.screenMesh && child.name === cfg.screenMesh) || (cfg.screenMat && matName === cfg.screenMat)) {
          child.material = screenMaterial;
        }
      });

      const wrapper = new THREE.Group();
      wrapper.add(clone);
      wrapper.visible = idx === 0;
      builtModels.push(wrapper);
    });

    return { models: builtModels, screenMats: builtScreenMats };
  }, [gltf0, gltf1, gltf2, screens]);

  useEffect(() => () => {
    screenMats.forEach((mat) => mat.dispose());
  }, [screenMats]);

  useFrame(({ clock }) => {
    const node = group.current;
    if (!node) return;
    const p = progress.current.p;
    const i = Math.min(projects.length - 1, Math.floor(p));
    const t = p - i;
    const spin = ease(0, 0.22, t);
    const shown = i > 0 && spin < 0.5 ? i - 1 : i;
    const enter = i === 0 ? spin : 1;
    const zoom = ease(0.34, 0.52, t) * (1 - ease(0.82, 0.96, t));
    const spinBlend = 1 - ease(0.28, 0.38, t) * (1 - ease(0.88, 0.96, t));
    const rawSpin = ((clock.getElapsedTime() / 15) * Math.PI * 2) % (Math.PI * 2);
    const shortestSpin = rawSpin > Math.PI ? rawSpin - Math.PI * 2 : rawSpin;
    const idleSpin = shortestSpin * spinBlend;
    const pt = pointer.current;
    pt.x += (pt.tx - pt.x) * 0.1;
    pt.y += (pt.ty - pt.y) * 0.1;
    node.position.x = pt.x * 0.14 * spinBlend;
    node.position.y = (1 - enter) * 5;
    node.rotation.x = pt.y * 0.16 * spinBlend;
    node.rotation.y = Math.PI + (i === 0 ? (1 - spin) * -Math.PI * 1.6 : spin * Math.PI * 2) + idleSpin + pt.x * 0.3 * spinBlend;
    node.rotation.z = (1 - enter) * 0.35;
    node.scale.setScalar(1 + zoom * 0.25);
    models.forEach((model, idx) => {
      model.visible = idx === shown % models.length;
    });
    invalidate();
  });

  return (
    <group ref={group}>
      {models.map((model, idx) => (
        <primitive key={MODEL_CONFIGS[idx].url} object={model} />
      ))}
    </group>
  );
}

function Details({ project }: { project: StoryProject }) {
  return (
    <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-10 p-6 md:grid-cols-2">
      <Image src={project.image} alt={`${project.title} screenshot`} width={1200} height={900} className="max-h-[62vh] w-full rounded-2xl object-contain" />
      <div style={{ color: "var(--text)" }}>
        <h3 className="text-4xl font-semibold">{project.title}</h3>
        <p className="mt-3" style={{ color: "var(--muted)" }}>{project.summary}</p>
        <h4 className="mt-5 font-semibold">How I built it</h4>
        <p className="mt-1" style={{ color: "var(--muted)" }}>{project.how}</p>
        <ul className="mt-5 flex flex-wrap items-center gap-3">
          {project.stack.map((name) => (
            <li
              key={name}
              title={name}
              className="flex h-11 w-11 items-center justify-center rounded-xl border"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <TechLogo name={name} size={24} alt={name} />
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-5 py-2.5 text-sm font-medium"
              style={{ background: "var(--accent)", color: "var(--button-text)" }}
            >
              Live demo
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border px-5 py-2.5 text-sm font-medium"
              style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--text)" }}
            >
              GitHub
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function subscribe(callback: () => void) {
  const query = window.matchMedia(SIMPLE);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export default function ProjectStory({ projects }: { projects: StoryProject[] }) {
  const simple = useSyncExternalStore(subscribe, () => window.matchMedia(SIMPLE).matches, () => true);
  const [webgl] = useState(() => typeof document !== "undefined" && Boolean(document.createElement("canvas").getContext("webgl2")));
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const redraw = useRef<() => void>(() => {});
  const progress = useRef({ p: 0 });
  const flat = simple || !webgl;

  useEffect(() => {
    const section = root.current;
    if (flat || !section) return;
    gsap.registerPlugin(ScrollTrigger);
    const state = progress.current;
    const paint = () => {
      const box = stage.current;
      if (!box) return;
      const side = Math.max(0, (box.clientWidth - (1.35 / VIEW) * box.clientHeight) / 2);
      panels.current.forEach((panel, i) => {
        if (!panel) return;
        const t = state.p - i;
        const open = t >= 0 && t <= 1 ? ease(0.36, 0.54, t) * (1 - ease(0.8, 0.94, t)) : 0;
        const rest = 1 - open;
        panel.style.visibility = open > 0.001 ? "visible" : "hidden";
        panel.style.opacity = `${ease(0, 0.25, open)}`;
        panel.style.clipPath = `inset(${18.3 * rest}% ${side * rest}px round ${36 * rest}px)`;
        panel.style.pointerEvents = open > 0.97 ? "auto" : "none";
      });
      box.style.opacity = `${1 - ease(projects.length - 0.05, projects.length, state.p)}`;
      redraw.current();
    };
    const context = gsap.context(() => {
      gsap.fromTo(state, { p: 0 }, {
        p: projects.length,
        ease: "none",
        onUpdate: paint,
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
      });
      gsap.to("#top", { opacity: 0, ease: "none", scrollTrigger: { trigger: "#top", start: "center top", end: "bottom top", scrub: true } });
    });
    paint();
    ScrollTrigger.refresh();
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("resize", paint);
      context.revert();
    };
  }, [flat, projects]);

  if (flat) {
    return (
      <div className="space-y-6">
        {projects.map((project) => (
          <article key={project.title} className="ps-static-mist relative overflow-hidden rounded-3xl" style={{ color: "var(--text)" }}>
            <Details project={project} />
          </article>
        ))}
      </div>
    );
  }

  return (
    <div ref={root} style={{ height: `${projects.length * 260 + 100}vh` }}>
      <div ref={stage} className="sticky top-0 h-screen w-full">
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{ fov: 30, position: [0, 0, VIEW / 2 / Math.tan(Math.PI / 12)] }}
          gl={{ alpha: true }}
          onCreated={({ invalidate }) => { redraw.current = () => invalidate(); }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={1.6} />
          <Environment resolution={256}>
            <Lightformer intensity={2.5} position={[-4, 1, 3]} scale={[2, 6, 1]} />
            <Lightformer intensity={1.5} position={[4, 2, 2]} scale={[2, 4, 1]} />
            <Lightformer intensity={2} position={[0, 3, -4]} scale={[6, 2, 1]} />
          </Environment>
          <Suspense fallback={null}>
            <Phone projects={projects} progress={progress} />
          </Suspense>
        </Canvas>
        {projects.map((project, i) => (
          <div
            key={project.title}
            ref={(node) => { panels.current[i] = node; }}
            className="ps-static-mist invisible absolute inset-0 flex items-center overflow-hidden"
            style={{ color: "var(--text)" }}
          >
            <Details project={project} />
          </div>
        ))}
      </div>
    </div>
  );
}
