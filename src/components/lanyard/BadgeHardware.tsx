"use client";

import { RoundedBox } from "@react-three/drei/core/RoundedBox";
import { ExtrudeGeometry, Path, Shape, type CanvasTexture } from "three";
import { useEffect, useMemo } from "react";

export const cardWidth = 1.55;
export const cardHeight = cardWidth / 0.63;
export const holderHeight = cardHeight + 0.3;

function roundedRectangle(x: number, y: number, width: number, height: number, radius: number) {
  const path = new Path();
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.quadraticCurveTo(x + width, y, x + width, y + radius);
  path.lineTo(x + width, y + height - radius);
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  path.lineTo(x + radius, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - radius);
  path.lineTo(x, y + radius);
  path.quadraticCurveTo(x, y, x + radius, y);
  return path;
}

export function BadgeHardware({ textures }: { textures: CanvasTexture[] | null }) {
  const frame = useMemo(() => {
    const width = cardWidth * 1.1;
    const outer = roundedRectangle(-width / 2, -holderHeight / 2, width, holderHeight, 0.12);
    const shape = new Shape(outer.getPoints(12));
    shape.holes.push(roundedRectangle(-cardWidth / 2, -cardHeight / 2 - 0.075, cardWidth, cardHeight, 0.093));
    for (const x of [-0.5, 0, 0.5]) {
      shape.holes.push(roundedRectangle(x - 0.115, holderHeight / 2 - 0.14, 0.23, 0.065, 0.03));
    }
    const hole = new Path();
    hole.absarc(0, holderHeight / 2 - 0.18, 0.025, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return new ExtrudeGeometry(shape, { depth: 0.075, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.012, bevelThickness: 0.01, curveSegments: 12 });
  }, []);
  useEffect(() => () => frame.dispose(), [frame]);
  return <>
    <group position={[0, -0.075, 0]}>
      <RoundedBox args={[cardWidth, cardHeight, cardWidth * 0.03]} radius={cardWidth * 0.06} smoothness={5}>
        <meshStandardMaterial color="#1E2B4A" roughness={0.5} />
      </RoundedBox>
      {textures && <>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[cardWidth, cardHeight]} />
          <meshBasicMaterial map={textures[0]} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[cardWidth, cardHeight]} />
          <meshBasicMaterial map={textures[1]} transparent toneMapped={false} />
        </mesh>
      </>}
    </group>
    <mesh geometry={frame} position={[0, 0, -0.0375]}>
      <meshPhysicalMaterial color="#91AAB8" transparent opacity={0.7} roughness={0.22} metalness={0.15} clearcoat={0.8} clearcoatRoughness={0.2} depthWrite={false} />
    </mesh>
    {[-0.5, 0, 0.5].map(x => <mesh key={x} position={[x, holderHeight / 2 - 0.108, -0.045]}>
      <boxGeometry args={[0.21, 0.045, 0.008]} />
      <meshStandardMaterial color="#334650" roughness={0.65} />
    </mesh>)}
  </>;
}

export function ClipAssembly() {
  const metal = <meshStandardMaterial color="#C0C6CC" metalness={1} roughness={0.35} />;
  return <group position={[0, holderHeight / 2, 0]}>
    <mesh position={[0, -0.035, 0.045]}>
      <torusGeometry args={[0.14, 0.018, 12, 40]} />
      {metal}
    </mesh>
    <mesh position={[0, 0.18, 0]} rotation={[0, 0, -0.55]}>
      <torusGeometry args={[0.065, 0.018, 12, 32, Math.PI * 1.65]} />
      {metal}
    </mesh>
    <mesh position={[0, 0.26, 0]}>
      <cylinderGeometry args={[0.032, 0.032, 0.08, 16]} />
      {metal}
    </mesh>
    <RoundedBox position={[0, 0.35, 0]} args={[0.19, 0.13, 0.07]} radius={0.025} smoothness={3}>
      {metal}
    </RoundedBox>
  </group>;
}
