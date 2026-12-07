"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GOLD, engravingTexture, plateProfile } from "./materials";

type Props = { active: boolean; quality: "high" | "low"; onReady?: () => void };

const damp = THREE.MathUtils.damp;

function Plate({ onReady }: { onReady?: () => void }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const shown = useRef(false);
  const lathe = useMemo(() => {
    // drop UVs and weld the lathe seam so normals are continuous all the way round
    const raw = new THREE.LatheGeometry(plateProfile(), 160);
    raw.deleteAttribute("uv");
    raw.deleteAttribute("normal");
    const g = mergeVertices(raw, 1e-4);
    g.computeVertexNormals();
    return g;
  }, []);
  const [engraving, setEngraving] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let tex: THREE.Texture | null = null;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-big-shoulders").trim() || "sans-serif";
    // the engraving needs the display font; the plate itself doesn't wait for it
    document.fonts.ready.then(() => {
      tex = engravingTexture("HEREDEU · GOLD GYM · ORADEA · EST. 2014 · ", family);
      setEngraving(tex);
    });
    return () => tex?.dispose();
  }, []);

  useFrame((state, dt) => {
    if (!group.current || !inner.current) return;
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    if (!shown.current) {
      shown.current = true;
      onReady?.();
    }
    const intro = Math.min(1, (t - start.current) / 0.8);
    const e = 1 - Math.pow(1 - intro, 4);
    const scroll = Math.min(1.5, window.scrollY / window.innerHeight);

    // Intro: plate turns from edge-on to face, while scrolling it keeps rolling away.
    const targetY = (1 - e) * 0.55 + state.pointer.x * 0.35 + scroll * 1.1 + Math.sin(t * 0.25) * 0.06;
    const targetX = -state.pointer.y * 0.25 + scroll * 0.35;
    inner.current.rotation.y = damp(inner.current.rotation.y, targetY, 7, dt);
    inner.current.rotation.x = damp(inner.current.rotation.x, targetX, 7, dt);
    inner.current.rotation.z += dt * (0.05 + scroll * 0.4);
    group.current.position.y = damp(group.current.position.y, -scroll * 1.6, 10, dt);
    group.current.scale.setScalar(damp(group.current.scale.x, 0.9 + e * 0.1 - scroll * 0.12, 8, dt));
  });

  return (
    <group ref={group} scale={0.9}>
      <group ref={inner} rotation={[0, 0.55, 0]}>
        <mesh geometry={lathe} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color={GOLD.color} metalness={1} roughness={GOLD.roughness} envMapIntensity={1.25} />
        </mesh>
        {engraving &&
          [1, -1].map((side) => (
            <mesh key={side} position={[0, 0, side * 0.0765]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
              <ringGeometry args={[0.42, 0.97, 128, 1]} />
              <meshStandardMaterial
                color={GOLD.colorDeep}
                metalness={1}
                roughness={0.55}
                alphaMap={engraving}
                transparent
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          ))}
      </group>
    </group>
  );
}

/** Chalk/gold dust drifting upward in the light; tiny, slow, there for depth only. */
function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    let seed = 1337;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < count; i++) {
      p[i * 3] = (rand() - 0.5) * 9;
      p[i * 3 + 1] = (rand() - 0.5) * 6;
      p[i * 3 + 2] = (rand() - 0.5) * 4 - 0.5;
    }
    return p;
  }, [count]);
  useFrame((_, dt) => {
    const a = ref.current?.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!a) return;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) + dt * (0.04 + (i % 7) * 0.008);
      if (y > 3) y = -3;
      a.setY(i, y);
    }
    a.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.012} color="#f1d892" transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/** Studio light rig; the sweeping strip is what produces the light-sweep reveal on the rim. */
function Studio({ live }: { live: boolean }) {
  const sweep = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!sweep.current) return;
    const t = state.clock.elapsedTime;
    // first pass is the reveal, then a slow pass every ~9s
    const phase = t < 1.4 ? t / 1.4 : ((t - 1.4) % 7) / 7;
    sweep.current.position.x = THREE.MathUtils.lerp(-9, 9, phase);
  });
  return (
    <Environment resolution={256} frames={live ? Infinity : 1}>
      <color attach="background" args={["#050403"]} />
      <Lightformer form="rect" intensity={2.2} color="#fff4dc" position={[0, 5, -2]} scale={[12, 1.2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={0.8} color="#ffe2a8" position={[-5, 0, 2]} scale={[1, 8, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[5, -1, 1]} scale={[1, 6, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" intensity={1.4} color="#fff0cc" position={[0, 0, 6]} scale={3} />
      <Lightformer ref={sweep} form="rect" intensity={6} color="#ffffff" position={[-9, 0, 4]} scale={[0.6, 10, 1]} />
    </Environment>
  );
}

function FrameGate({ active }: { active: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

export default function HeroScene({ active, quality, onReady }: Props) {
  const high = quality === "high";
  // post-processing compiles its own shaders; add it only after the plate is already on screen
  const [fx, setFx] = useState(false);
  const handleReady = useCallback(() => {
    onReady?.();
    setTimeout(() => setFx(true), 350);
  }, [onReady]);
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ position: [0, 0, 5.2], fov: 32 }}
      gl={{ antialias: !high, powerPreference: "high-performance", alpha: true }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      aria-hidden
    >
      <FrameGate active={active} />
      <Studio live={high} />
      <Plate onReady={handleReady} />
      <Dust count={high ? 700 : 220} />
      {high && fx && (
        <EffectComposer multisampling={4}>
          <Bloom intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.2} mipmapBlur />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new THREE.Vector2(0.0005, 0.0004)}
            radialModulation
            modulationOffset={0.5}
          />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
