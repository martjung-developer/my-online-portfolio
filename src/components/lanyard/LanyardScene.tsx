"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment } from "@react-three/drei/core/Environment";
import { Lightformer } from "@react-three/drei/core/Lightformer";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRapier, useRopeJoint, type RapierRigidBody } from "@react-three/rapier";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, MathUtils, Plane, Vector3, type CanvasTexture } from "three";
import { createCardTextures, createStrapTexture } from "./cardTextures";
import { BadgeHardware, ClipAssembly, cardWidth, holderHeight } from "./BadgeHardware";
import type { LanyardControls } from "./Lanyard";

const anchorY = 3.9;
const nodeYs = [3.35, 2.8, 2.25, 1.7];
const ribbonSteps = 80;
const zero: [number, number, number] = [0, 0, 0];

function SceneContents({ controls: controlsRef, active, onReady, onFailure }: {
  controls: RefObject<LanyardControls | null>;
  active: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  const { rapier } = useRapier();
  const { invalidate, gl } = useThree();
  const anchor = useRef<RapierRigidBody>(null!);
  const node1 = useRef<RapierRigidBody>(null!);
  const node2 = useRef<RapierRigidBody>(null!);
  const node3 = useRef<RapierRigidBody>(null!);
  const node4 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  const face = useRef<import("three").Group>(null);
  const flipTarget = useRef(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef<{ startX: number; startY: number; offset: Vector3; moved: boolean } | null>(null);
  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), 0), []);
  const point = useMemo(() => new Vector3(), []);
  const ribbon = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array((ribbonSteps + 1) * 2 * 3), 3));
    const indices = [];
    const uv = new Float32Array((ribbonSteps + 1) * 4);
    for (let i = 0; i <= ribbonSteps; i++) {
      uv.set([0, i / ribbonSteps * 14, 1, i / ribbonSteps * 14], i * 4);
    }
    geometry.setAttribute("uv", new BufferAttribute(uv, 2));
    for (let i = 0; i < ribbonSteps; i++) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geometry.setIndex(indices);
    return geometry;
  }, []);
  const strap = useMemo(() => createStrapTexture(), []);
  const [textures, setTextures] = useState<CanvasTexture[] | null>(null);
  useRopeJoint(anchor, node1, [zero, zero, 0.55]);
  useRopeJoint(node1, node2, [zero, zero, 0.55]);
  useRopeJoint(node2, node3, [zero, zero, 0.55]);
  useRopeJoint(node3, node4, [zero, zero, 0.55]);
  useRopeJoint(node4, card, [zero, [0, holderHeight / 2 + 0.415, 0], 0.24]);
  useEffect(() => {
    let cancelled = false;
    let owned: CanvasTexture[] = [];
    void createCardTextures().then(result => {
      if (cancelled) result.forEach(texture => texture.dispose());
      else {
        owned = result;
        setTextures(result);
      }
    }).catch(onFailure);
    return () => {
      cancelled = true;
      owned.forEach(texture => texture.dispose());
    };
  }, [onFailure]);
  useEffect(() => () => {
    ribbon.dispose();
    strap.dispose();
    if (clickTimer.current) clearTimeout(clickTimer.current);
  }, [ribbon, strap]);
  useEffect(() => {
    if (!textures) return;
    onReady();
    invalidate();
    const contextLost = () => onFailure();
    gl.domElement.addEventListener("webglcontextlost", contextLost);
    return () => gl.domElement.removeEventListener("webglcontextlost", contextLost);
  }, [textures, onReady, onFailure, invalidate, gl]);
  useEffect(() => {
    controlsRef.current = {
      flip: () => { flipTarget.current += Math.PI; invalidate(); },
      nudge: (x, y) => { card.current?.applyImpulse({ x: x * 0.55, y: y * 0.35, z: 0 }, true); invalidate(); },
    };
    return () => { controlsRef.current = null; };
  }, [controlsRef, invalidate]);
  useEffect(() => {
    if (!active) return;
    const wiggle = () => {
      card.current?.applyImpulse({ x: (Math.random() - 0.5) * 0.13, y: 0, z: 0 }, true);
      invalidate();
    };
    const first = window.setTimeout(wiggle, 350);
    const idle = window.setInterval(wiggle, 9000);
    return () => { clearTimeout(first); clearInterval(idle); };
  }, [active, invalidate]);
  useFrame((_, delta) => {
    if (!active) return;
    const bodies = [anchor, node1, node2, node3, node4];
    if (bodies.some(body => !body.current) || !card.current) return;
    const cardPosition = card.current.translation();
    const rotation = card.current.rotation();
    const top = new Vector3(0, holderHeight / 2 + 0.415, 0)
      .applyQuaternion({ ...rotation, isQuaternion: true } as import("three").Quaternion)
      .add(new Vector3(cardPosition.x, cardPosition.y, cardPosition.z));
    const points = bodies.map(body => {
      const position = body.current.translation();
      return new Vector3(position.x, position.y, position.z);
    });
    points.push(top);
    const curve = new CatmullRomCurve3(points);
    const positions = ribbon.getAttribute("position");
    for (let i = 0; i <= ribbonSteps; i++) {
      const t = i / ribbonSteps;
      const p = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const twist = MathUtils.smoothstep(p.y, 1.8, 2.45) * Math.PI;
      const side = new Vector3(-tangent.y, tangent.x, 0).normalize()
        .applyAxisAngle(tangent, twist).multiplyScalar(0.07);
      positions.setXYZ(i * 2, p.x + side.x, p.y + side.y, p.z);
      positions.setXYZ(i * 2 + 1, p.x - side.x, p.y - side.y, p.z);
    }
    positions.needsUpdate = true;
    ribbon.computeVertexNormals();
    if (face.current) {
      face.current.rotation.y = MathUtils.damp(face.current.rotation.y, flipTarget.current, 10, Math.min(delta, 0.05));
    }
    const nodesMoving = bodies.slice(1).some(body => {
      const velocity = body.current.linvel();
      return Math.hypot(velocity.x, velocity.y, velocity.z) > 0.012;
    });
    const velocity = card.current.linvel();
    const angular = card.current.angvel();
    if (drag.current || nodesMoving || Math.hypot(velocity.x, velocity.y, velocity.z) > 0.012 ||
        Math.hypot(angular.x, angular.y, angular.z) > 0.015 ||
        Math.abs((face.current?.rotation.y ?? 0) - flipTarget.current) > 0.001) invalidate();
  });
  const startDrag = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const body = card.current;
    if (!body) return;
    const position = body.translation();
    event.ray.intersectPlane(plane, point);
    drag.current = { startX: event.clientX, startY: event.clientY, offset: new Vector3(position.x, position.y, position.z).sub(point), moved: false };
    (event.target as unknown as Element).setPointerCapture(event.pointerId);
    invalidate();
  };
  const moveDrag = (event: ThreeEvent<PointerEvent>) => {
    const state = drag.current;
    const body = card.current;
    if (!state || !body) return;
    if (!state.moved && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 6) return;
    if (!state.moved) {
      state.moved = true;
      body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
    }
    event.ray.intersectPlane(plane, point);
    point.add(state.offset);
    body.setNextKinematicTranslation({ x: MathUtils.clamp(point.x, -1.7, 1.7), y: MathUtils.clamp(point.y, -1.7, 2.1), z: 0 });
    invalidate();
  };
  const endDrag = (event: ThreeEvent<PointerEvent>) => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    if (state.moved) card.current?.setBodyType(rapier.RigidBodyType.Dynamic, true);
    else if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
      flipTarget.current += Math.PI;
    } else {
      clickTimer.current = setTimeout(() => {
        clickTimer.current = null;
        flipTarget.current += Math.PI;
        invalidate();
      }, 220);
    }
    (event.target as unknown as Element).releasePointerCapture(event.pointerId);
    invalidate();
  };
  const cancelDrag = () => {
    if (drag.current?.moved) card.current?.setBodyType(rapier.RigidBodyType.Dynamic, true);
    drag.current = null;
    invalidate();
  };
  return <>
    <RigidBody ref={anchor} type="fixed" colliders={false} position={[0, anchorY, 0]} />
    <RigidBody ref={node1} colliders={false} position={[0, nodeYs[0], 0]} linearDamping={1.2} angularDamping={2}>
      <BallCollider args={[0.025]} mass={0.12} collisionGroups={0} />
    </RigidBody>
    <RigidBody ref={node2} colliders={false} position={[0, nodeYs[1], 0]} linearDamping={1.2} angularDamping={2}>
      <BallCollider args={[0.025]} mass={0.12} collisionGroups={0} />
    </RigidBody>
    <RigidBody ref={node3} colliders={false} position={[0, nodeYs[2], 0]} linearDamping={1.2} angularDamping={2}>
      <BallCollider args={[0.025]} mass={0.12} collisionGroups={0} />
    </RigidBody>
    <RigidBody ref={node4} colliders={false} position={[0, nodeYs[3], 0]} linearDamping={1.2} angularDamping={2}>
      <BallCollider args={[0.025]} mass={0.12} collisionGroups={0} />
    </RigidBody>
    <mesh geometry={ribbon} frustumCulled={false}>
      <meshStandardMaterial map={strap} side={DoubleSide} roughness={0.85} />
    </mesh>
    <RigidBody ref={card} colliders={false} position={[0, -0.33, 0]} linearDamping={0.7} angularDamping={2.2} mass={1}>
      <CuboidCollider args={[cardWidth * 1.1 / 2, holderHeight / 2, 0.0475]} />
      <group onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag}>
        <group ref={face}>
          <BadgeHardware textures={textures} />
        </group>
      </group>
      <ClipAssembly />
    </RigidBody>
  </>;
}

export default function LanyardScene({ controls, active, onReady, onFailure }: {
  controls: RefObject<LanyardControls | null>;
  active: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  return <Canvas frameloop={active ? "demand" : "never"} dpr={[1, 2]} camera={{ position: [0, 0, 8.3], fov: 32 }}
    style={{ touchAction: "pan-y" }} fallback={null}>
    <ambientLight intensity={1.25} />
    <directionalLight position={[3, 5, 6]} intensity={2} />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 3, 4]} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={1.5} position={[-3, 0, 2]} scale={[2, 4, 1]} />
    </Environment>
    <directionalLight position={[-4, 1, 3]} intensity={0.65} />
    <Suspense fallback={null}>
      <Physics gravity={[0, -9.81, 0]} paused={!active} colliders={false}>
        <SceneContents controls={controls} active={active} onReady={onReady} onFailure={onFailure} />
      </Physics>
    </Suspense>
  </Canvas>;
}
