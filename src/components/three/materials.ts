import * as THREE from "three";

/** Measured-ish PBR values for polished yellow gold (linear sRGB albedo ~ 1.0, 0.77, 0.34). */
export const GOLD = {
  color: new THREE.Color(1.0, 0.78, 0.38).convertSRGBToLinear(),
  colorDeep: new THREE.Color(0.62, 0.45, 0.18).convertSRGBToLinear(),
  metalness: 1,
  roughness: 0.22,
};

/** Cross-section of a competition plate, revolved with LatheGeometry. */
export function plateProfile() {
  const half: [number, number][] = [
    [0.13, -0.17],
    [0.29, -0.17],
    [0.33, -0.13],
    [0.42, -0.075],
    [0.97, -0.075],
    [1.03, -0.11],
    [1.07, -0.19],
    [1.16, -0.205],
    [1.2, -0.18],
    [1.215, -0.1],
    [1.215, 0],
  ];
  const top = half
    .slice(0, -1)
    .reverse()
    .map(([r, y]) => [r, -y] as [number, number]);
  const pts = [...half, ...top, [0.13, -0.17] as [number, number]];
  return pts.map(([r, y]) => new THREE.Vector2(r, y));
}

/** Engraved ring text drawn in polar coordinates; RingGeometry UVs are planar so it maps 1:1. */
export function engravingTexture(text: string, fontFamily: string, size = 1024) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#fff";
  ctx.translate(size / 2, size / 2);
  const radius = size * 0.405;
  const fontPx = size * 0.062;
  ctx.font = `800 ${fontPx}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...text];
  const total = chars.reduce((s, ch) => s + ctx.measureText(ch).width, 0);
  const spacing = fontPx * 0.18;
  const circumference = 2 * Math.PI * radius;
  const scale = circumference / (total + spacing * chars.length);
  let angle = -Math.PI / 2;
  for (const ch of chars) {
    const w = (ctx.measureText(ch).width + spacing) * scale;
    const a = angle + w / 2 / radius;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -radius);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    angle += w / radius;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
