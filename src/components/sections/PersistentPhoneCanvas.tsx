"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { ClampToEdgeWrapping, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, type Group } from "three";
import { phoneMotion } from "@/lib/phone-motion";

const BODY_WIDTH = 3;
const BODY_HEIGHT = 6;

const PROJECT_SCREENS = [
  "/images/projects/metric/metric.png",
  "/images/projects/fruitect/fruitect-1.jpeg",
  "/images/projects/word-scrabble/word-scrabble.png",
];

function PhoneModel({ photo, onReady }: { photo: string; onReady: () => void }) {
  const root = useRef<Group>(null);
  const body = useRef<MeshPhysicalMaterial>(null);
  const screenGlass = useRef<MeshPhysicalMaterial>(null);
  const screenSurface = useRef<MeshBasicMaterial>(null);
  const lens = useRef<MeshPhysicalMaterial>(null);
  const detailMaterials = useRef<MeshStandardMaterial[]>([]);
  const textureRef = useRef<typeof loadedTextures[number] | null>(null);
  const lastScreenAspect = useRef(0);
  const loadedTextures = useTexture([photo, ...PROJECT_SCREENS]);
  const [heroTexture, ...projectTextures] = loadedTextures;
  const size = useThree(state => state.size);
  const viewport = useThree(state => state.viewport);
  const gl = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  const textures = useMemo(() => loadedTextures.map(loadedTexture => {
    const copy = loadedTexture.clone();
    copy.colorSpace = SRGBColorSpace;
    copy.wrapS = ClampToEdgeWrapping;
    copy.wrapT = ClampToEdgeWrapping;
    copy.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    copy.needsUpdate = true;
    return copy;
  }), [gl, loadedTextures]);

  useEffect(() => {
    textureRef.current = textures[0];
    lastScreenAspect.current = 0;
    phoneMotion.invalidate = invalidate;
    invalidate();
    onReady();
    return () => {
      if (phoneMotion.invalidate === invalidate) phoneMotion.invalidate = null;
      textures.forEach(texture => texture.dispose());
    };
  }, [invalidate, onReady, textures]);

  useEffect(() => {
    const material = screenSurface.current;
    const syncColor = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      if (material) material.color.set(getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() || "#f4f4f4");
      if (body.current) {
        body.current.color.set(dark ? "#555963" : "#343841");
        body.current.emissive.set(dark ? "#252a34" : "#17191e");
      }
      invalidate();
    };
    syncColor();
    const observer = new MutationObserver(syncColor);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [invalidate]);

  useFrame(() => {
    const object = root.current;
    if (!object) return;
    const unitsPerPixel = viewport.width / size.width;
    const selectedTexture = phoneMotion.screenIndex < 0 ? heroTexture : projectTextures[phoneMotion.screenIndex];
    if (selectedTexture && textureRef.current !== textures[phoneMotion.screenIndex + 1]) {
      textureRef.current = phoneMotion.screenIndex < 0 ? textures[0] : textures[phoneMotion.screenIndex + 1];
      if (screenSurface.current) screenSurface.current.map = textureRef.current;
      lastScreenAspect.current = 0;
    }
    const map = textureRef.current;
    if (map) {
      const imageSize = map.image as { width: number; height: number };
      const imageAspect = imageSize.width / imageSize.height;
      const landscape = Math.abs(phoneMotion.rotationZ) > 0.5;
      const screenAspect = landscape
        ? (5.3 / 2.62) * (phoneMotion.width / phoneMotion.height) * (BODY_WIDTH / BODY_HEIGHT)
        : (2.62 / 5.3) * (phoneMotion.width / phoneMotion.height) * (BODY_HEIGHT / BODY_WIDTH);
      if (Math.abs(screenAspect - lastScreenAspect.current) > 0.002) {
        if (imageAspect > screenAspect) {
          const crop = screenAspect / imageAspect;
          map.repeat.set(crop, 1);
          map.offset.set((1 - crop) / 2, 0);
        } else {
          const crop = imageAspect / screenAspect;
          map.repeat.set(1, crop);
          map.offset.set(0, (1 - crop) * 0.12);
        }
        map.updateMatrix();
        lastScreenAspect.current = screenAspect;
      }
    }
    object.position.set(
      (phoneMotion.x - size.width / 2) * unitsPerPixel,
      (size.height / 2 - phoneMotion.y) * unitsPerPixel,
      0,
    );
    const landscape = Math.abs(phoneMotion.rotationZ) > 0.5;
    object.scale.set(
      (landscape ? phoneMotion.height : phoneMotion.width) * unitsPerPixel / BODY_WIDTH,
      (landscape ? phoneMotion.width : phoneMotion.height) * unitsPerPixel / BODY_HEIGHT,
      Math.max(0.7, phoneMotion.width * unitsPerPixel / BODY_WIDTH),
    );
    object.rotation.set(phoneMotion.rotationX, phoneMotion.rotationY, phoneMotion.rotationZ);
    object.visible = phoneMotion.opacity > 0.001;
    if (body.current) body.current.opacity = phoneMotion.opacity;
    if (screenGlass.current) screenGlass.current.opacity = phoneMotion.opacity;
    if (screenSurface.current) screenSurface.current.opacity = phoneMotion.opacity;
    if (lens.current) lens.current.opacity = phoneMotion.opacity;
    detailMaterials.current.forEach(material => { material.opacity = phoneMotion.opacity; });
  });

  return (
    <group ref={root} visible={false}>
      <RoundedBox args={[BODY_WIDTH, BODY_HEIGHT, 0.3]} radius={0.3} smoothness={8} castShadow>
        <meshPhysicalMaterial ref={body} color="#343841" emissive="#17191e" emissiveIntensity={0.35} metalness={0.48} roughness={0.24} clearcoat={0.8} clearcoatRoughness={0.22} transparent opacity={0} />
      </RoundedBox>
      <RoundedBox position={[0, 0, 0.164]} args={[2.78, 5.7, 0.025]} radius={0.27} smoothness={8}>
        <meshPhysicalMaterial ref={screenGlass} color="#08090b" roughness={0.16} clearcoat={1} transparent opacity={0} />
      </RoundedBox>
      <mesh position={[0, -0.02, 0.184]}>
        <planeGeometry args={[2.62, 5.3]} />
        <meshBasicMaterial ref={screenSurface} map={heroTexture} transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
      <RoundedBox position={[0, 2.63, 0.203]} args={[0.9, 0.2, 0.035]} radius={0.1} smoothness={8}>
        <meshStandardMaterial ref={material => { if (material) detailMaterials.current[0] = material; }} color="#08090c" roughness={0.25} transparent opacity={0} />
      </RoundedBox>
      <mesh position={[0.27, 2.63, 0.228]}>
        <sphereGeometry args={[0.065, 20, 16]} />
        <meshPhysicalMaterial ref={lens} color="#18202a" metalness={0.3} roughness={0.18} transparent opacity={0} />
      </mesh>
      <RoundedBox position={[-1.53, 1.55, 0]} args={[0.09, 0.56, 0.13]} radius={0.04} smoothness={4}>
        <meshStandardMaterial ref={material => { if (material) detailMaterials.current[1] = material; }} color="#343740" metalness={0.35} roughness={0.3} transparent opacity={0} />
      </RoundedBox>
      <RoundedBox position={[-1.53, 0.72, 0]} args={[0.09, 0.4, 0.13]} radius={0.04} smoothness={4}>
        <meshStandardMaterial ref={material => { if (material) detailMaterials.current[2] = material; }} color="#343740" metalness={0.35} roughness={0.3} transparent opacity={0} />
      </RoundedBox>
      <RoundedBox position={[1.53, 1.15, 0]} args={[0.09, 0.72, 0.13]} radius={0.04} smoothness={4}>
        <meshStandardMaterial ref={material => { if (material) detailMaterials.current[3] = material; }} color="#343740" metalness={0.35} roughness={0.3} transparent opacity={0} />
      </RoundedBox>
    </group>
  );
}

function CanvasFallback({ onUnavailable }: { onUnavailable: () => void }) {
  useEffect(() => onUnavailable(), [onUnavailable]);
  return null;
}

export default function PersistentPhoneCanvas({ photo, onReady, onUnavailable }: { photo: string; onReady: () => void; onUnavailable: () => void }) {
  return (
    <div className="persistent-phone-canvas" aria-hidden="true">
      <Canvas
        orthographic
        camera={{ position: [0, 0, 20], zoom: 100, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        fallback={<CanvasFallback onUnavailable={onUnavailable} />}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[-4, 5, 8]} intensity={2.1} />
        <pointLight position={[4, -3, 6]} intensity={0.75} color="#c5d3ec" />
        <PhoneModel photo={photo} onReady={onReady} />
      </Canvas>
    </div>
  );
}
