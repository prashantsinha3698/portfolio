import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Plane, Raycaster, Vector2, Vector3 } from "three";
import { clamp, createStage, mix, pageFonts, smooth } from "./stage";

/**
 * One heap of small cubes that can be several pictures. Scrolling turns one picture into the next,
 * the pointer pushes cubes aside, and a click blows the heap apart for a moment.
 */
export interface VoxelScene {
  /** Halfway between two whole numbers the cubes are on their way from one picture to the next. */
  show(at: number): void;
  point(x: number, y: number): void;
  leave(): void;
  /** How many cubes there are. */
  count: number;
  burst(): void;
  dispose(): void;
}

/** Draws a picture on a square of `n` by `n` dots. */
export type Drawing = (ctx: CanvasRenderingContext2D, n: number, fonts: { display: string; mono: string }) => void | Promise<void>;

const N = 48;
const SIZE = 4.6 / N;

interface Cube { x: number; y: number; z: number; s: number; r: number; g: number; b: number }

export async function buildVoxels(
  host: HTMLElement,
  drawings: Drawing[],
  opts: { onLost: () => void; panel: () => { left: number; bottom: number } }
): Promise<VoxelScene> {
  const fonts = await pageFonts(host);
  const tint = new Color();

  /* ---------- Reading the pictures ---------- */
  const read = async (draw: Drawing, round: number): Promise<Cube[]> => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    await draw(ctx, N, fonts);
    const { data } = ctx.getImageData(0, 0, N, N);
    const cubes: Cube[] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (data[i + 3] < 140) continue;
      tint.setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, "srgb");
      const px = (x + 0.5) / N - 0.5, py = 0.5 - (y + 0.5) / N;
      // A little belly, so a picture is a thing and not a sheet.
      const z = Math.sqrt(Math.max(0, 0.3 - px * px * 1.1 - py * py * 0.6)) * round;
      cubes.push({ x: px * N * SIZE, y: py * N * SIZE, z, s: 1, r: tint.r, g: tint.g, b: tint.b });
    }
    return cubes;
  };
  const pictures = await Promise.all(drawings.map((d, i) => read(d, i === 0 ? 1.5 : 0.35)));
  const count = Math.max(...pictures.map((p) => p.length));

  // Every cube gets a place in every picture. Spare ones wait, very small, inside the picture.
  const seed = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const places = pictures.map((cubes, p) => {
    const order = cubes.map((c, i) => ({ c, k: seed(i + p * 991) })).sort((a, b) => a.k - b.k).map((o) => o.c);
    return Array.from({ length: count }, (_, i): Cube => order[i] ?? { ...order[i % order.length], z: 0, s: 0.01 });
  });
  const wild = Array.from({ length: count }, (_, i) => {
    const a = seed(i) * Math.PI * 2, b = seed(i + 5000) * 2 - 1, r = 0.75 + seed(i + 9000) * 1.6;
    return { x: Math.cos(a) * r, y: b * r, z: Math.sin(a) * r, late: seed(i + 14000) };
  });

  /* ---------- The scene ---------- */
  const stage = createStage(host, { fov: 26, reach: 4, onLost: opts.onLost });
  const { scene, camera, keep } = stage;
  const cube = keep(new BoxGeometry(SIZE * 0.94, SIZE * 0.94, SIZE * 0.94));
  const heap = new InstancedMesh(cube, keep(new MeshStandardMaterial({ roughness: 0.75, metalness: 0 })), count);
  heap.castShadow = heap.receiveShadow = true;
  heap.frustumCulled = false;
  scene.add(heap);
  const shade = new Object3D();
  for (let i = 0; i < count; i++) heap.setColorAt(i, tint.set("#fff"));
  // The outline: the same cubes again, a little bigger, inside out and black.
  const edge = keep(new BoxGeometry(SIZE * 1.3, SIZE * 1.3, SIZE * 1.3));
  const outline = new InstancedMesh(edge, keep(new MeshBasicMaterial({ color: "#17151a", side: 1 })), count);
  outline.frustumCulled = false;
  outline.instanceMatrix = heap.instanceMatrix;
  scene.add(outline);
  stage.sun.position.set(-3, 5, 7);

  let to = 0, now = 0;
  let boom = 0;
  let lively = 0; // how much the pointer pushes
  let turnTo = 0, turn = 0, nod = 0, nodTo = 0;
  const finger = new Vector3(0, 0, 0);
  const wanted = new Vector3(0, 0, 0);
  let on = false;
  let unrest = true;
  let rest = 0;

  stage.onSize((w, h) => {
    const p = opts.panel();
    const left = p.left / w, bottom = p.bottom / h;
    const tan = Math.tan((camera.fov / 2) * (Math.PI / 180));
    const need = 5.5;
    camera.position.set(0, 0, Math.max(need / ((1 - left) * (w / h)), need / (1 - bottom)) / (2 * tan) + 0.8);
    camera.setViewOffset(w, h, Math.round(-p.left / 2), Math.round(p.bottom / 2), w, h);
  });

  const last = pictures.length - 1;
  stage.onTick((dt) => {
    const follow = 1 - Math.exp(-dt * 7);
    now += (to - now) * follow;
    turn += (turnTo - turn) * follow;
    nod += (nodTo - nod) * follow;
    // A pointer that rests lets go again, so it never sits in front of the picture.
    rest = Math.max(0, rest - dt);
    if (on && rest <= 0) on = false;
    lively += ((on ? 1 : 0) - lively) * follow;
    finger.lerp(wanted, 1 - Math.exp(-dt * 12));
    boom = Math.max(0, boom - dt * 0.75);
    const moving = Math.abs(to - now) + Math.abs(turnTo - turn) + Math.abs(nodTo - nod) + Math.abs((on ? 1 : 0) - lively) > 0.001 || on || boom > 0 || finger.distanceToSquared(wanted) > 1e-5;
    // One more round after everything stopped, so the cubes end exactly in their places.
    if (!moving && !unrest) return;
    unrest = moving;
    stage.poke(2);

    const i0 = Math.min(last, Math.floor(now)), i1 = Math.min(last, i0 + 1);
    const k = now - i0;
    const A = places[i0], B = places[i1];
    const blow = Math.sin(clamp(boom) * Math.PI) ** 0.8;
    const spin = smooth(k) * Math.PI * 2 + turn;
    const cos = Math.cos(-spin), sin = Math.sin(-spin);
    // The pointer in the heap's own directions.
    const fx = finger.x * cos + finger.z * sin, fz = -finger.x * sin + finger.z * cos;
    for (let i = 0; i < count; i++) {
      const a = A[i], b = B[i], w = wild[i];
      const v = smooth((k - w.late * 0.42) / 0.58);
      const out = Math.sin(v * Math.PI) * 0.85 + blow * 1.7;
      let x = mix(a.x, b.x, v) + w.x * out;
      let y = mix(a.y, b.y, v) + w.y * out;
      let z = mix(a.z, b.z, v) + w.z * out;
      if (lively > 0.01) {
        const dx = x - fx, dy = y - finger.y, dz = (z - fz) * 0.25;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 0.62) {
          const push = (1 - d2 / 0.62) ** 2 * lively * 0.75;
          const d = Math.sqrt(d2) + 0.12;
          x += (dx / d) * push * 0.5;
          y += (dy / d) * push * 0.5;
          z += push;
        }
      }
      shade.position.set(x, y, z);
      shade.rotation.set(out * w.x * 1.6, out * w.y * 1.6, out * w.z * 1.2);
      shade.scale.setScalar(Math.max(0.001, mix(a.s, b.s, v)));
      shade.updateMatrix();
      heap.setMatrixAt(i, shade.matrix);
      heap.setColorAt(i, tint.setRGB(mix(a.r, b.r, v), mix(a.g, b.g, v), mix(a.b, b.b, v)));
    }
    heap.instanceMatrix.needsUpdate = true;
    if (heap.instanceColor) heap.instanceColor.needsUpdate = true;
    heap.rotation.set(nod, spin, 0);
    outline.rotation.copy(heap.rotation);
  });

  const ray = new Raycaster();
  const spot = new Vector2();
  const face = new Plane(new Vector3(0, 0, 1), -0.7);
  // The first picture puts itself together.
  now = 0;
  boom = 0.5;

  return {
    count,
    show: (at) => { to = clamp(at, 0, last); stage.poke(); },
    point: (x, y) => {
      const r = stage.canvas.getBoundingClientRect();
      spot.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(spot, camera);
      if (ray.ray.intersectPlane(face, wanted)) {
        on = Math.abs(wanted.x) < 3.1 && Math.abs(wanted.y) < 3.1;
        rest = 0.7;
        turnTo = clamp(wanted.x / 3, -1, 1) * 0.3;
        nodTo = clamp(-wanted.y / 3, -1, 1) * 0.16;
      }
      stage.poke();
    },
    leave: () => { on = false; turnTo = nodTo = 0; stage.poke(); },
    burst: () => { if (boom <= 0) boom = 1; stage.poke(); },
    dispose: stage.dispose,
  };
}
