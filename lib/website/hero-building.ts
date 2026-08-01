/**
 * Procedural blueprint industrial building for Home hero WebGL.
 * Construction stages animate once; OrbitControls wired by the overlay.
 */

import type {
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

type ThreeModule = typeof import("three");

const LINE = 0xb7d4e2;
const FILL = 0x1e3f5a;
const FILL_DEEP = 0x152a3d;
const WINDOW_TINT = 0x6a9bb0;

export type HeroBuildingHandles = {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  root: Group;
  stages: ConstructionStageGroups;
  geometries: BufferGeometry[];
  materials: Material[];
};

export type ConstructionStageGroups = {
  foundation: Group;
  frame: Group;
  floors: Group;
  walls: Group;
  roof: Group;
  scaffolding: Group;
};

type StageKey = keyof ConstructionStageGroups;

/** Stage windows as fractions of total construction (ease applied per stage). */
const STAGE_WINDOWS: { key: StageKey; start: number; end: number }[] = [
  { key: "foundation", start: 0, end: 0.14 },
  { key: "frame", start: 0.12, end: 0.38 },
  { key: "floors", start: 0.34, end: 0.52 },
  { key: "walls", start: 0.48, end: 0.78 },
  { key: "roof", start: 0.74, end: 0.92 },
  { key: "scaffolding", start: 0.18, end: 0.96 },
];

const CONSTRUCTION_MS = 5200;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function stageProgress(globalT: number, start: number, end: number): number {
  if (globalT <= start) return 0;
  if (globalT >= end) return 1;
  return easeOutCubic((globalT - start) / (end - start));
}

function trackGeo(geometries: BufferGeometry[], g: BufferGeometry) {
  geometries.push(g);
  return g;
}

function trackMat<T extends Material>(materials: Material[], m: T): T {
  materials.push(m);
  return m;
}

function addBoxMesh(
  THREE: ThreeModule,
  parent: Object3D,
  geometries: BufferGeometry[],
  materials: Material[],
  opts: {
    w: number;
    h: number;
    d: number;
    x: number;
    y: number;
    z: number;
    color?: number;
    opacity?: number;
    edges?: boolean;
  },
) {
  const geo = trackGeo(
    geometries,
    new THREE.BoxGeometry(opts.w, opts.h, opts.d),
  );
  const mat = trackMat(
    materials,
    new THREE.MeshBasicMaterial({
      color: opts.color ?? FILL,
      transparent: true,
      opacity: opts.opacity ?? 0.32,
      depthWrite: false,
    }),
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(opts.x, opts.y, opts.z);
  parent.add(mesh);

  if (opts.edges !== false) {
    const edges = trackGeo(geometries, new THREE.EdgesGeometry(geo));
    const lineMat = trackMat(
      materials,
      new THREE.LineBasicMaterial({
        color: LINE,
        transparent: true,
        opacity: 0.55,
      }),
    );
    const lines = new THREE.LineSegments(edges, lineMat);
    lines.position.copy(mesh.position);
    parent.add(lines);
  }

  return mesh;
}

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

function addLineSegments(
  THREE: ThreeModule,
  parent: Object3D,
  geometries: BufferGeometry[],
  materials: Material[],
  positions: number[],
  opacity = 0.5,
) {
  const geo = trackGeo(geometries, new THREE.BufferGeometry());
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const mat = trackMat(
    materials,
    new THREE.LineBasicMaterial({
      color: LINE,
      transparent: true,
      opacity,
    }),
  );
  const lines = new THREE.LineSegments(geo, mat);
  parent.add(lines);
  return lines;
}

function setGroupReveal(group: Group, progress: number, rise = 0.35) {
  const p = Math.min(1, Math.max(0, progress));
  group.visible = p > 0.001;
  group.scale.y = Math.max(0.001, p);
  group.position.y = (1 - p) * -rise;
  group.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh && mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats) {
        const mat = m as MeshBasicMaterial;
        if ("opacity" in mat && mat.userData.baseOpacity != null) {
          mat.opacity = mat.userData.baseOpacity * p;
        }
      }
    }
    const line = obj as LineSegments;
    if (line.isLineSegments && line.material) {
      const mats = Array.isArray(line.material)
        ? line.material
        : [line.material];
      for (const m of mats) {
        const mat = m as LineBasicMaterial;
        if ("opacity" in mat && mat.userData.baseOpacity != null) {
          mat.opacity = mat.userData.baseOpacity * p;
        }
      }
    }
  });
}

function stampBaseOpacities(root: Object3D) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh && mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats) {
        const mat = m as MeshBasicMaterial;
        if ("opacity" in mat) mat.userData.baseOpacity = mat.opacity;
      }
    }
    const line = obj as LineSegments;
    if (line.isLineSegments && line.material) {
      const mats = Array.isArray(line.material)
        ? line.material
        : [line.material];
      for (const m of mats) {
        const mat = m as LineBasicMaterial;
        if ("opacity" in mat) mat.userData.baseOpacity = mat.opacity;
      }
    }
  });
}

function buildFoundation(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  // Shared pad under hall + office wing
  addBoxMesh(THREE, group, geometries, materials, {
    w: 3.9,
    h: 0.1,
    d: 2.35,
    x: 0.15,
    y: 0.05,
    z: 0,
    color: FILL_DEEP,
    opacity: 0.4,
  });
  // Footing strips
  addBoxMesh(THREE, group, geometries, materials, {
    w: 3.7,
    h: 0.06,
    d: 0.14,
    x: 0.15,
    y: 0.13,
    z: -1.05,
    opacity: 0.35,
  });
  addBoxMesh(THREE, group, geometries, materials, {
    w: 3.7,
    h: 0.06,
    d: 0.14,
    x: 0.15,
    y: 0.13,
    z: 1.05,
    opacity: 0.35,
  });
}

function buildFrame(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  const positions: number[] = [];
  const colH = 1.15;
  const hallXs = [-1.55, -0.55, 0.45];
  const hallZs = [-0.85, 0.85];
  for (const x of hallXs) {
    for (const z of hallZs) {
      pushLine(positions, x, 0.15, z, x, 0.15 + colH, z);
    }
  }
  // Hall roof beams + mid
  for (const z of hallZs) {
    pushLine(positions, -1.55, 0.15 + colH, z, 0.45, 0.15 + colH, z);
    pushLine(positions, -1.55, 0.15 + colH * 0.55, z, 0.45, 0.15 + colH * 0.55, z);
  }
  for (const x of hallXs) {
    pushLine(positions, x, 0.15 + colH, -0.85, x, 0.15 + colH, 0.85);
  }

  // Office wing — 4 levels
  const oxs = [1.0, 1.85];
  const ozs = [-0.7, 0.7];
  const floors = [0.15, 0.7, 1.25, 1.8, 2.35];
  for (const x of oxs) {
    for (const z of ozs) {
      pushLine(positions, x, floors[0], z, x, floors[floors.length - 1], z);
    }
  }
  for (const y of floors) {
    for (const z of ozs) {
      pushLine(positions, oxs[0], y, z, oxs[1], y, z);
    }
    for (const x of oxs) {
      pushLine(positions, x, y, ozs[0], x, y, ozs[1]);
    }
  }

  addLineSegments(THREE, group, geometries, materials, positions, 0.62);
}

function buildFloors(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  // Hall mezzanine / slab edge
  addBoxMesh(THREE, group, geometries, materials, {
    w: 2.15,
    h: 0.07,
    d: 1.85,
    x: -0.55,
    y: 1.28,
    z: 0,
    opacity: 0.28,
  });
  // Office floor plates
  const ys = [0.68, 1.23, 1.78, 2.33];
  for (const y of ys) {
    addBoxMesh(THREE, group, geometries, materials, {
      w: 1.05,
      h: 0.06,
      d: 1.55,
      x: 1.42,
      y,
      z: 0,
      opacity: 0.3,
    });
  }
}

function buildWalls(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  // Hall long walls (solid bands with window punches as inset boxes)
  addBoxMesh(THREE, group, geometries, materials, {
    w: 2.0,
    h: 1.05,
    d: 0.06,
    x: -0.55,
    y: 0.7,
    z: -0.92,
    opacity: 0.26,
  });
  addBoxMesh(THREE, group, geometries, materials, {
    w: 2.0,
    h: 1.05,
    d: 0.06,
    x: -0.55,
    y: 0.7,
    z: 0.92,
    opacity: 0.26,
  });
  // Hall end wall
  addBoxMesh(THREE, group, geometries, materials, {
    w: 0.06,
    h: 1.05,
    d: 1.75,
    x: -1.62,
    y: 0.7,
    z: 0,
    opacity: 0.26,
  });
  // Large hall windows (tint recesses)
  for (const x of [-1.15, -0.55, 0.05]) {
    addBoxMesh(THREE, group, geometries, materials, {
      w: 0.38,
      h: 0.42,
      d: 0.04,
      x,
      y: 0.72,
      z: -0.95,
      color: WINDOW_TINT,
      opacity: 0.22,
      edges: true,
    });
  }

  // Office cladding + window grid
  const levels = [0.42, 0.97, 1.52, 2.07];
  for (const y of levels) {
    addBoxMesh(THREE, group, geometries, materials, {
      w: 0.95,
      h: 0.42,
      d: 0.05,
      x: 1.42,
      y,
      z: -0.78,
      opacity: 0.24,
    });
    addBoxMesh(THREE, group, geometries, materials, {
      w: 0.95,
      h: 0.42,
      d: 0.05,
      x: 1.42,
      y,
      z: 0.78,
      opacity: 0.24,
    });
    for (const x of [1.15, 1.55]) {
      addBoxMesh(THREE, group, geometries, materials, {
        w: 0.28,
        h: 0.28,
        d: 0.03,
        x,
        y,
        z: -0.81,
        color: WINDOW_TINT,
        opacity: 0.2,
      });
      addBoxMesh(THREE, group, geometries, materials, {
        w: 0.28,
        h: 0.28,
        d: 0.03,
        x,
        y,
        z: 0.81,
        color: WINDOW_TINT,
        opacity: 0.2,
      });
    }
  }
  // Office end wall
  addBoxMesh(THREE, group, geometries, materials, {
    w: 0.05,
    h: 2.15,
    d: 1.5,
    x: 1.95,
    y: 1.25,
    z: 0,
    opacity: 0.24,
  });
}

function buildRoof(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  // Hall low-pitch roof (two slabs)
  addBoxMesh(THREE, group, geometries, materials, {
    w: 2.2,
    h: 0.05,
    d: 1.0,
    x: -0.55,
    y: 1.38,
    z: -0.42,
    opacity: 0.34,
  });
  addBoxMesh(THREE, group, geometries, materials, {
    w: 2.2,
    h: 0.05,
    d: 1.0,
    x: -0.55,
    y: 1.38,
    z: 0.42,
    opacity: 0.34,
  });
  // Office parapet roof
  addBoxMesh(THREE, group, geometries, materials, {
    w: 1.15,
    h: 0.08,
    d: 1.65,
    x: 1.42,
    y: 2.42,
    z: 0,
    color: FILL_DEEP,
    opacity: 0.36,
  });
  // Parapet lips
  addBoxMesh(THREE, group, geometries, materials, {
    w: 1.2,
    h: 0.12,
    d: 0.06,
    x: 1.42,
    y: 2.5,
    z: -0.82,
    opacity: 0.3,
  });
  addBoxMesh(THREE, group, geometries, materials, {
    w: 1.2,
    h: 0.12,
    d: 0.06,
    x: 1.42,
    y: 2.5,
    z: 0.82,
    opacity: 0.3,
  });
}

function buildScaffolding(
  THREE: ThreeModule,
  group: Group,
  geometries: BufferGeometry[],
  materials: Material[],
) {
  const positions: number[] = [];
  const xs = [0.95, 1.9];
  const zs = [-0.95, 0.95];
  for (const x of xs) {
    for (const z of zs) {
      pushLine(positions, x, 0.15, z, x, 2.45, z);
    }
  }
  for (let y = 0.5; y <= 2.3; y += 0.45) {
    for (const z of zs) {
      pushLine(positions, xs[0], y, z, xs[1], y, z);
    }
    for (const x of xs) {
      pushLine(positions, x, y, zs[0], x, y, zs[1]);
    }
  }
  // Diagonal braces
  pushLine(positions, xs[0], 0.15, zs[0], xs[1], 1.2, zs[0]);
  pushLine(positions, xs[0], 1.2, zs[1], xs[1], 2.3, zs[1]);

  addLineSegments(THREE, group, geometries, materials, positions, 0.35);
}

/**
 * Apply construction progress 0..1 across stage groups.
 * Scaffolding peaks mid-build then fades to 0 at the end.
 */
export function applyConstructionProgress(
  stages: ConstructionStageGroups,
  t: number,
) {
  const clamped = Math.min(1, Math.max(0, t));

  for (const { key, start, end } of STAGE_WINDOWS) {
    if (key === "scaffolding") {
      const appear = stageProgress(clamped, 0.18, 0.42);
      let p = appear;
      if (clamped > 0.72) {
        p = appear * (1 - stageProgress(clamped, 0.72, 0.96));
      }
      if (clamped >= 0.97) p = 0;
      setGroupReveal(stages.scaffolding, p, 0.15);
      continue;
    }
    const p = stageProgress(clamped, start, end);
    setGroupReveal(stages[key], p, key === "foundation" ? 0.2 : 0.4);
  }
}

export function createHeroBuildingScene(
  THREE: ThreeModule,
  canvas: HTMLCanvasElement,
): HeroBuildingHandles {
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(4.6, 3.1, 5.4);
  camera.lookAt(0.2, 1.0, 0);

  const root = new THREE.Group();
  root.position.y = -0.35;
  root.rotation.y = -0.35;

  const stages: ConstructionStageGroups = {
    foundation: new THREE.Group(),
    frame: new THREE.Group(),
    floors: new THREE.Group(),
    walls: new THREE.Group(),
    roof: new THREE.Group(),
    scaffolding: new THREE.Group(),
  };

  buildFoundation(THREE, stages.foundation, geometries, materials);
  buildFrame(THREE, stages.frame, geometries, materials);
  buildFloors(THREE, stages.floors, geometries, materials);
  buildWalls(THREE, stages.walls, geometries, materials);
  buildRoof(THREE, stages.roof, geometries, materials);
  buildScaffolding(THREE, stages.scaffolding, geometries, materials);

  for (const g of Object.values(stages)) {
    root.add(g);
  }
  stampBaseOpacities(root);
  applyConstructionProgress(stages, 0);

  scene.add(root);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);

  return { scene, camera, renderer, root, stages, geometries, materials };
}

export function disposeHeroBuilding(handles: HeroBuildingHandles) {
  for (const g of handles.geometries) g.dispose();
  for (const m of handles.materials) m.dispose();
  handles.renderer.dispose();
  handles.renderer.forceContextLoss();
}

export { CONSTRUCTION_MS };
