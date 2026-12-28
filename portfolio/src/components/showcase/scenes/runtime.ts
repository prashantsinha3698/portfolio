import {
  BoxGeometry, CanvasTexture, Color, DirectionalLight, EdgesGeometry, Group, HemisphereLight, LineBasicMaterial, LineSegments,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Texture, TextureLoader, WebGLRenderer,
  type Material,
} from "three";

export interface StageView {
  /** Draws the scene as it looks `t` steps into the scroll. */
  frame(t: number): void;
  dispose(): void;
}
export type StageBuilder = (host: HTMLElement) => Promise<StageView>;

export interface StageTools {
  scene: Scene;
  camera: PerspectiveCamera;
  /** Wide enough for the caption to sit beside the subject. Otherwise the caption is below it. */
  wide: () => boolean;
  /** How far away the camera must be for something of this size to fill its part of the screen. */
  distance: (width: number, height: number) => number;
}

const FOV = 30;
const TAN = 2 * Math.tan((FOV * Math.PI) / 360);

/** A canvas that draws only when the scroll position or its size changes, so a page left open costs nothing. */
export async function openStage(host: HTMLElement, setup: (tools: StageTools) => Promise<(t: number) => void> | ((t: number) => void)): Promise<StageView> {
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  scene.add(new HemisphereLight(0xffffff, 0xb9b0a4, 2.1));
  const sun = new DirectionalLight(0xffffff, 1.7);
  sun.position.set(-3, 6, 5);
  scene.add(sun);

  /** The part of the screen between the site's header and the caption, as fractions of the height. */
  let free = { middle: 0.37, height: 0.5 };
  const wide = () => camera.aspect > 1.05 && (host.clientWidth > 900 || camera.aspect > 1.5);
  const distance = (w: number, h: number) => Math.max(w / ((wide() ? 0.56 : 0.9) * camera.aspect), h / (wide() ? 0.8 : free.height)) / TAN;

  let update: (t: number) => void;
  try {
    update = await setup({ scene, camera, wide, distance });
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }

  let t = 0;
  let queued = 0;
  const draw = () => {
    queued = 0;
    update(t);
    renderer.render(scene, camera);
  };
  const redraw = () => {
    queued ||= requestAnimationFrame(draw);
  };
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Moves the subject out from under the caption.
    if (wide()) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else {
      const top = document.querySelector("header")?.offsetHeight ?? 0;
      const bottom = host.parentElement?.querySelector<HTMLElement>(".pin-caption")?.offsetTop ?? h * 0.65;
      free = { middle: (top + bottom) / 2 / h, height: (0.86 * (bottom - top)) / h };
      camera.setViewOffset(w, h, 0, h * (0.5 - free.middle), w, h);
    }
    camera.updateProjectionMatrix();
    draw();
  };
  const observer = new ResizeObserver(resize);
  canvas.style.cssText = "width:100%;height:100%";
  host.append(canvas);
  observer.observe(host);
  resize();
  canvas.dataset.ready = "true";
  // If the graphics chip drops the canvas, the still picture behind it takes over.
  canvas.addEventListener("webglcontextlost", () => delete canvas.dataset.ready);

  return {
    frame(next) {
      t = next;
      redraw();
    },
    dispose() {
      cancelAnimationFrame(queued);
      observer.disconnect();
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const material of ([] as Material[]).concat(m.material ?? [])) {
          (material as MeshBasicMaterial).map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before `from`, 1 after `to`, and an eased move in between. */
export const between = (t: number, from: number, to: number) => {
  const x = clamp01((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};
/** Like `between`, but goes a little past the end and comes back. */
export const pop = (t: number, from: number, to: number) => {
  const x = clamp01((t - from) / (to - from)) - 1;
  return x === -1 ? 0 : 1 + 2.7 * x * x * x + 1.7 * x * x;
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const INK = 0x17151a;
export const PAPER = 0xf5f0e8;

/** A block with drawn outlines, the look of the whole site in three dimensions. */
export function block(w: number, h: number, d: number, color: number, line: number | null = INK) {
  const group = new Group();
  const geometry = new BoxGeometry(w, h, d);
  group.add(new Mesh(geometry, new MeshLambertMaterial({ color })));
  if (line !== null) group.add(new LineSegments(new EdgesGeometry(geometry), new LineBasicMaterial({ color: line })));
  return group;
}

export function picture(w: number, h: number, map: Texture, transparent = false) {
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent, toneMapped: false }));
}

export async function loadPicture(src: string) {
  const texture = await new TextureLoader().loadAsync(src);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A short label in the site's display type. */
export async function label(text: string, color: number, height: number) {
  const family = getComputedStyle(document.body).getPropertyValue("--font-display") || "sans-serif";
  const font = `400 96px ${family}`;
  await document.fonts.load(font).catch(() => []);
  const canvas = document.createElement("canvas");
  let g = canvas.getContext("2d")!;
  g.font = font;
  canvas.width = Math.ceil(g.measureText(text).width) + 8;
  canvas.height = 112;
  g = canvas.getContext("2d")!;
  g.font = font;
  g.textBaseline = "middle";
  g.fillStyle = `#${new Color(color).getHexString()}`;
  g.fillText(text, 4, 58);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return picture((height * canvas.width) / canvas.height, height, texture, true);
}
