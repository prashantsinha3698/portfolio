import {
  AmbientLight, BackSide, BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, Raycaster, Scene, Shape, SRGBColorSpace, Vector2, WebGLRenderer, type Material, type Object3D,
} from "three";
import { gsap } from "gsap";

/**
 * What every drawn 3D scene on this site has in common: flat colours, a black outline, one sun,
 * and a picture that is only painted while something moves.
 */
export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  sun: DirectionalLight;
  canvas: HTMLCanvasElement;
  small: boolean;
  /** Remembers a thing that has to be freed when the scene goes away. */
  keep<T extends { dispose(): void }>(thing: T): T;
  paint(color: string): MeshStandardMaterial;
  picture(source: HTMLCanvasElement): CanvasTexture;
  /** A mesh with a drawn outline: `hull` is the same shape, a little bigger. */
  drawn(shape: BufferGeometry, hull: BufferGeometry, material: Material | Material[]): Mesh;
  /** Something moved: keep painting for this many frames. */
  poke(frames?: number): void;
  onTick(run: (seconds: number) => void): void;
  onSize(run: (width: number, height: number) => void): void;
  onTheme(run: (dark: boolean) => void): void;
  hit(x: number, y: number, among: Object3D[]): { object: Object3D; x: number; z: number } | null;
  dispose(): void;
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function roundRect(w: number, d: number, r: number) {
  const s = new Shape();
  const x = w / 2;
  const y = d / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A block standing on y = 0 whose top is a little smaller than its foot, like a keycap. */
export function cap(w: number, d: number, h: number, r: number, inset: number) {
  const g = new ExtrudeGeometry(roundRect(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 5 });
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < h * 0.5) continue;
    p.setX(i, p.getX(i) * (1 - (inset * 2) / w));
    p.setZ(i, p.getZ(i) * (1 - (inset * 2) / d));
  }
  g.computeVertexNormals();
  return g;
}

/** The real names of the page's fonts: a canvas can't read CSS variables. */
export async function pageFonts(host: HTMLElement) {
  const read = (value: string) => {
    const el = document.createElement("i");
    el.style.fontFamily = value;
    host.append(el);
    const found = getComputedStyle(el).fontFamily;
    el.remove();
    return found;
  };
  const fonts = { display: read("var(--font-display)"), mono: read("var(--font-mono)") };
  await Promise.all([document.fonts.load(`40px ${fonts.display}`), document.fonts.load(`700 40px ${fonts.mono}`)]).catch(() => {});
  return fonts;
}

export function createStage(host: HTMLElement, { fov = 26, reach = 8, onLost }: { fov?: number; reach?: number; onLost: () => void }): Stage {
  const small = host.clientWidth < 760;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); });

  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 200);
  scene.add(new AmbientLight(0xffffff, 1.9));
  const sun = new DirectionalLight(0xfff4e2, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: reach * 6 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(thing: T) => { trash.push(thing); return thing; };
  const ink = keep(new MeshBasicMaterial({ color: "#17151a", side: BackSide }));

  let wake = 30;
  const poke = (n = 30) => { wake = Math.max(wake, n); };
  const ticks: ((s: number) => void)[] = [];
  const sizes: ((w: number, h: number) => void)[] = [];
  const themes: ((dark: boolean) => void)[] = [];

  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
  const recolor = () => {
    ink.color = new Color(isDark() ? "#08080a" : "#17151a");
    themes.forEach((run) => run(isDark()));
    poke();
  };
  const watchTheme = new MutationObserver(recolor);
  watchTheme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  const measure = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    sizes.forEach((run) => run(w, h));
    camera.updateProjectionMatrix();
    poke();
  };
  const watchSize = new ResizeObserver(measure);
  watchSize.observe(host);

  const tick = (_: number, ms: number) => {
    const dt = Math.min(0.05, ms / 1000);
    ticks.forEach((run) => run(dt));
    if (wake <= 0) return;
    wake--;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  const ray = new Raycaster();
  const point = new Vector2();

  return {
    scene, camera, sun, canvas, small, keep, poke,
    paint: (color) => keep(new MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 })),
    picture: (source) => {
      const t = keep(new CanvasTexture(source));
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return t;
    },
    drawn: (shape, hull, material) => {
      const mesh = new Mesh(shape, material);
      mesh.castShadow = mesh.receiveShadow = true;
      const outline = new Mesh(hull, ink);
      outline.raycast = () => {};
      mesh.add(outline);
      return mesh;
    },
    onTick: (run) => { ticks.push(run); },
    onSize: (run) => { sizes.push(run); measure(); },
    onTheme: (run) => { themes.push(run); recolor(); },
    hit: (x, y, among) => {
      const r = canvas.getBoundingClientRect();
      point.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(point, camera);
      const first = ray.intersectObjects(among, true)[0];
      return first ? { object: first.object, x: first.point.x, z: first.point.z } : null;
    },
    dispose: () => {
      gsap.ticker.remove(tick);
      watchTheme.disconnect();
      watchSize.disconnect();
      trash.forEach((t) => t.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
