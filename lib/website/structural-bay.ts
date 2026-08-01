/**
 * Sparse structural bay wireframe — demoted.
 * Kept for reference / possible mid-tier reuse; Home hero overlay now uses
 * `hero-building.ts`. Not imported by production UI.
 */

import type {
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

type ThreeModule = typeof import("three");

type BayHandles = {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  bay: LineSegments;
  geometry: BufferGeometry;
  material: LineBasicMaterial;
};

function pushLine(
  positions: number[],
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
) {
  positions.push(ax, ay, az, bx, by, bz);
}

/** Sparse structural bay: columns, beams, slab edge, dimension ticks. */
export function buildStructuralBayGeometry(THREE: ThreeModule): BufferGeometry {
  const positions: number[] = [];
  const w = 1.35;
  const d = 1.05;
  const h = 1.55;
  const slab = 0.08;

  const corners: [number, number][] = [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ];

  for (const [x, z] of corners) {
    pushLine(positions, x, 0, z, x, h, z);
  }

  // Floor plate
  pushLine(positions, -w, 0, -d, w, 0, -d);
  pushLine(positions, w, 0, -d, w, 0, d);
  pushLine(positions, w, 0, d, -w, 0, d);
  pushLine(positions, -w, 0, d, -w, 0, -d);

  // Top beam ring
  pushLine(positions, -w, h, -d, w, h, -d);
  pushLine(positions, w, h, -d, w, h, d);
  pushLine(positions, w, h, d, -w, h, d);
  pushLine(positions, -w, h, d, -w, h, -d);

  // Mid-height beams
  const mid = h * 0.52;
  pushLine(positions, -w, mid, -d, w, mid, -d);
  pushLine(positions, -w, mid, d, w, mid, d);
  pushLine(positions, -w, mid, -d, -w, mid, d);
  pushLine(positions, w, mid, -d, w, mid, d);

  // Cross beams on roof
  pushLine(positions, -w, h, 0, w, h, 0);
  pushLine(positions, 0, h, -d, 0, h, d);

  // Slab edge (slightly oversized)
  const sw = w + 0.12;
  const sd = d + 0.12;
  const sy = h + slab;
  pushLine(positions, -sw, sy, -sd, sw, sy, -sd);
  pushLine(positions, sw, sy, -sd, sw, sy, sd);
  pushLine(positions, sw, sy, sd, -sw, sy, sd);
  pushLine(positions, -sw, sy, sd, -sw, sy, -sd);
  // Slab risers at corners
  pushLine(positions, -w, h, -d, -sw, sy, -sd);
  pushLine(positions, w, h, -d, sw, sy, -sd);
  pushLine(positions, w, h, d, sw, sy, sd);
  pushLine(positions, -w, h, d, -sw, sy, sd);

  // Dimension ticks (floor front edge)
  const tick = 0.09;
  pushLine(positions, -w, 0, -d - 0.22, w, 0, -d - 0.22);
  pushLine(positions, -w, 0, -d - 0.22, -w, 0, -d - 0.22 + tick);
  pushLine(positions, w, 0, -d - 0.22, w, 0, -d - 0.22 + tick);
  // Height tick on left column
  pushLine(positions, -w - 0.22, 0, -d, -w - 0.22, h, -d);
  pushLine(positions, -w - 0.22, 0, -d, -w - 0.22 + tick, 0, -d);
  pushLine(positions, -w - 0.22, h, -d, -w - 0.22 + tick, h, -d);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  return geometry;
}

export function createStructuralBayScene(
  THREE: ThreeModule,
  canvas: HTMLCanvasElement,
): BayHandles {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(3.4, 2.6, 4.2);
  camera.lookAt(0, 0.7, 0);

  const geometry = buildStructuralBayGeometry(THREE);
  const material = new THREE.LineBasicMaterial({
    color: 0xb7d4e2,
    transparent: true,
    opacity: 0.55,
  });
  const bay = new THREE.LineSegments(geometry, material);
  bay.position.y = -0.15;
  scene.add(bay);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);

  return { scene, camera, renderer, bay, geometry, material };
}

export function disposeStructuralBay(handles: BayHandles) {
  handles.geometry.dispose();
  handles.material.dispose();
  handles.renderer.dispose();
  handles.renderer.forceContextLoss();
}
