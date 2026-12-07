"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

const W = 4.2, D = 2.6, H = 0.16, GAP = 0.95;
const damp = THREE.MathUtils.damp;

type Props = {
  progress: RefObject<number>;
  active: number | null;
  onSelect: (i: number) => void;
  accent: string;
  running: boolean;
  quality: "high" | "low";
};

/** Deterministic pseudo-random so the "equipment" layout is stable between renders. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Equipment({ floor, accent }: { floor: number; accent: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(floor * 97 + 13);
    const out: { p: [number, number, number]; s: [number, number, number] }[] = [];
    // rows of machines along the long axis, an open lane in the middle
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 9; i++) {
        if (r() < 0.18) continue;
        const z = -0.85 + row * 0.85;
        if (row === 1 && i % 3 === 1) continue;
        const x = -1.75 + i * 0.44;
        const h = 0.12 + r() * (floor === 2 ? 0.14 : 0.28);
        out.push({ p: [x, H / 2 + h / 2, z + (r() - 0.5) * 0.12], s: [0.22 + r() * 0.1, h, 0.26 + r() * 0.14] });
      }
    }
    return out;
  }, [floor]);

  const once = useRef(false);
  useFrame(() => {
    if (once.current || !ref.current) return;
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      m.compose(new THREE.Vector3(...it.p), new THREE.Quaternion(), new THREE.Vector3(...it.s));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    once.current = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <boxGeometry />
      <meshStandardMaterial color="#17140f" metalness={0.6} roughness={0.35} emissive={accent} emissiveIntensity={0.03} />
    </instancedMesh>
  );
}

function Floor({ index, progress, active, onSelect, accent }: { index: number } & Omit<Props, "running" | "quality">) {
  const group = useRef<THREE.Group>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const slabMat = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), []);
  const accentColor = useMemo(() => new THREE.Color(accent), [accent]);

  useFrame((_, dt) => {
    if (!group.current) return;
    const p = progress.current ?? 0;
    const explode = THREE.MathUtils.smoothstep(p, 0.02, 0.3);
    const base = index * (H + 0.02);
    const y = base + explode * index * GAP - explode * GAP;
    const isActive = active === index;
    const lift = isActive ? 0.18 : 0;
    group.current.position.y = damp(group.current.position.y, y + lift, 10, dt);
    group.current.position.x = damp(group.current.position.x, isActive ? 0.25 : 0, 10, dt);
    const dim = active !== null && !isActive;
    if (edgeMat.current) {
      edgeMat.current.opacity = damp(edgeMat.current.opacity, dim ? 0.18 : isActive || hovered ? 1 : 0.6, 8, dt);
    }
    if (slabMat.current) {
      slabMat.current.emissiveIntensity = damp(slabMat.current.emissiveIntensity, isActive ? 0.22 : hovered ? 0.1 : 0.02, 8, dt);
      slabMat.current.opacity = damp(slabMat.current.opacity, dim ? 0.35 : 1, 8, dt);
    }
  });

  return (
    <group
      ref={group}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
    >
      <RoundedBox args={[W, H, D]} radius={0.03} smoothness={3}>
        <meshStandardMaterial ref={slabMat} color="#0f0d0a" metalness={0.85} roughness={0.28} emissive={accentColor} emissiveIntensity={0.02} transparent />
      </RoundedBox>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={edgeMat} color={accentColor} transparent opacity={0.6} />
      </lineSegments>
      {/* light strip along the front edge — the "futuristic" line lighting */}
      <mesh position={[0, H / 2 + 0.004, D / 2 - 0.06]}>
        <boxGeometry args={[W - 0.2, 0.008, 0.02]} />
        <meshBasicMaterial color={accentColor} toneMapped={false} />
      </mesh>
      <Equipment floor={index} accent={accent} />
    </group>
  );
}

function Building(props: Omit<Props, "running" | "quality">) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    const p = props.progress.current ?? 0;
    g.current.rotation.y = damp(g.current.rotation.y, -0.75 + p * 0.95 + state.pointer.x * 0.12, 6, dt);
  });
  return (
    <group ref={g} rotation={[0, -0.75, 0]}>
      {[0, 1, 2].map((i) => (
        <Floor key={i} index={i} {...props} />
      ))}
    </group>
  );
}

/** Pull the camera back on narrow (portrait) viewports so the whole exploded building fits. */
function CameraFit() {
  const { camera, size } = useThree();
  const base = useMemo(() => new THREE.Vector3(6.4, 4.8, 7.4), []);
  useFrame(() => {
    const aspect = size.width / size.height;
    const k = aspect < 1.2 ? Math.min(2.4, 1.25 / aspect) : 1;
    camera.position.copy(base).multiplyScalar(k);
    camera.lookAt(0, 0.1, 0);
  });
  return null;
}

export default function FloorsScene({ progress, active, onSelect, accent, running, quality }: Props) {
  const high = quality === "high";
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ position: [6.4, 4.8, 7.4], fov: 30 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.1, 0)}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => onSelect(-1)}
      aria-hidden
    >
      <ambientLight intensity={0.15} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffe9c0" position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={0.6} position={[6, 1, -3]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
      <CameraFit />
      <Building progress={progress} active={active} onSelect={onSelect} accent={accent} />
      {high && (
        <EffectComposer multisampling={4}>
          <Bloom intensity={0.7} luminanceThreshold={0.6} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
