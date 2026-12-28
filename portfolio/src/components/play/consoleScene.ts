import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShadowMaterial, SphereGeometry, TubeGeometry, Vector3, type Material, type Object3D } from "three";
import { cap, clamp, createStage, pageFonts, smooth } from "./stage";

/**
 * A television, a games console and three cartridges. Scrolling plugs one cartridge in after the other,
 * and the television shows what is on it.
 */
export interface ConsoleScene {
  /** 0 is the television switched off, 1 to 3 the cartridges. */
  play(at: number): void;
  look(x: number, y: number): void;
  /** What is under the pointer: a cartridge (0 to 2), the television, or nothing. */
  at(x: number, y: number): number | "tv" | null;
  hover(cartridge: number | null): void;
  /** One picture further on the television. */
  next(): void;
  dispose(): void;
}

type Ctx = CanvasRenderingContext2D;
export interface Fonts { display: string; mono: string }
export interface Cartridge {
  colour: string;
  /** The label, 220 by 200. */
  label(c: Ctx, fonts: Fonts, icon: HTMLImageElement | null): void;
  icon?: string;
  /** Pictures for the screen: an address, or something to draw on 960 by 600. */
  screens: (string | ((c: Ctx, w: number, h: number, fonts: Fonts) => void))[];
}

const LINE = 0.026;
const SW = 960, SH = 600;
const load = (src: string) => new Promise<HTMLImageElement | null>((done) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = src;
});

export async function buildConsole(host: HTMLElement, list: Cartridge[], opts: { onLost: () => void; idle: string; panel: () => { left: number; bottom: number } }): Promise<ConsoleScene> {
  const fonts = await pageFonts(host);
  const stage = createStage(host, { fov: 26, reach: 5.5, onLost: opts.onLost });
  const { scene, camera, keep, small } = stage;
  stage.sun.position.set(-4, 9, 8);
  stage.sun.target.position.set(0, 1.5, 0);

  /* ---------- Parts ---------- */
  const at = <T extends Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
  const paints = new Map<string, Material>();
  const paint = (c: string) => { if (!paints.has(c)) paints.set(c, stage.paint(c)); return paints.get(c)!; };
  const block = (w: number, h: number, d: number, m: string | Material | Material[]) =>
    stage.drawn(keep(new BoxGeometry(w, h, d)), keep(new BoxGeometry(w + LINE * 2, h + LINE * 2, d + LINE * 2)), typeof m === "string" ? paint(m) : m);
  /** A box with round corners, seen from the front. */
  const soft = (w: number, h: number, d: number, r: number, m: string) => {
    const mesh = stage.drawn(keep(cap(w, h, d, r, 0)), keep(cap(w + LINE * 2, h + LINE * 2, d + LINE * 2, r + LINE, 0).translate(0, -LINE, 0)), paint(m));
    mesh.rotation.x = Math.PI / 2;
    const g = new Group();
    g.add(mesh);
    mesh.position.z = -d / 2;
    return g;
  };
  const rod = (r: number, h: number, m: string, facing = false) => {
    const a = keep(new CylinderGeometry(r, r, h, 22)), b = keep(new CylinderGeometry(r + LINE, r + LINE, h + LINE * 2, 22));
    if (facing) { a.rotateX(Math.PI / 2); b.rotateX(Math.PI / 2); }
    return stage.drawn(a, b, paint(m));
  };
  const print = (w: number, h: number, draw: (c: Ctx) => void) => {
    const k = document.createElement("canvas");
    k.width = w; k.height = h;
    const c = k.getContext("2d")!;
    c.textAlign = "center";
    c.textBaseline = "middle";
    draw(c);
    return stage.picture(k);
  };

  /* ---------- The furniture ---------- */
  const floor = new Mesh(keep(new PlaneGeometry(60, 30)), keep(new ShadowMaterial({ opacity: 0.2 })));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const TABLE = 0.86;
  scene.add(at(block(6.1, 0.2, 3.7, "#d79a5b"), 0, TABLE - 0.1, 0.35), at(block(5.6, 0.62, 3.2, "#b87c42"), 0, 0.42, 0.35));
  for (const x of [-1.42, 1.42]) scene.add(at(block(2.6, 0.44, 0.08, "#d79a5b"), x, 0.43, 1.97), at(rod(0.06, 0.14, "#17151a", true), x, 0.5, 2.05));

  /* ---------- The television ---------- */
  const RAISED = 2.12;
  const tv = new Group();
  tv.position.set(0, TABLE + RAISED, -0.55);
  const W = 3.42, H = W / 1.6;
  const picture = document.createElement("canvas");
  picture.width = SW; picture.height = SH;
  const pen = picture.getContext("2d")!;
  const image = stage.picture(picture);
  const glass = new Mesh(keep(new PlaneGeometry(W, H, 24, 16)), keep(new MeshBasicMaterial({ map: image })));
  // Old screens bulge.
  const p = glass.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.17 * (1 - (p.getX(i) / (W / 2)) ** 2) * (1 - (p.getY(i) / (H / 2)) ** 2));
  glass.position.set(-0.36, 0.03, 0.83);
  tv.add(
    soft(4.6, 2.86, 1.5, 0.28, "#c0391e"), at(soft(W + 0.3, H + 0.3, 0.12, 0.2, "#17151a"), -0.36, 0.03, 0.77), glass,
    at(soft(0.6, H + 0.1, 0.1, 0.12, "#f3e3bd"), 1.88, 0.03, 0.76)
  );
  const knobs = [0.72, 0.18].map((y) => { const k = rod(0.17, 0.16, "#17151a", true); k.add(at(block(0.05, 0.22, 0.06, "#fbf3df"), 0, 0.03, 0.08)); tv.add(at(k, 1.88, y, 0.88)); return k; });
  for (let i = 0; i < 4; i++) tv.add(at(block(0.36, 0.035, 0.03, "#17151a"), 1.88, -0.42 - i * 0.13, 0.82));
  for (const x of [-1.5, 1.5]) tv.add(at(block(0.5, 0.68, 0.9, "#17151a"), x, -1.78, 0));
  for (const s of [-1, 1]) {
    const mast = new Group();
    mast.add(at(rod(0.03, 1.5, "#b9b2a4"), 0, 0.75, 0), at(stage.drawn(keep(new SphereGeometry(0.075, 14, 10)), keep(new SphereGeometry(0.075 + LINE, 14, 10)), paint("#ecb937")), 0, 1.52, 0));
    mast.position.set(s * 0.12, 1.42, -0.5);
    mast.rotation.z = -s * 0.62;
    tv.add(mast);
  }
  scene.add(tv);

  /* ---------- The console ---------- */
  const console_ = new Group();
  console_.position.set(-0.3, TABLE, 1.42);
  const led = keep(new MeshBasicMaterial({ color: "#5d2a20" }));
  console_.add(
    at(block(2.5, 0.34, 1.35, "#fbf3df"), 0, 0.2, 0), at(block(2.54, 0.09, 1.39, "#c0391e"), 0, 0.045, 0),
    at(block(1.12, 0.03, 0.34, "#17151a"), 0, 0.38, -0.12), at(new Mesh(keep(new BoxGeometry(0.1, 0.06, 0.03)), led), 1.02, 0.24, 0.69),
    at(block(0.32, 0.09, 0.04, "#c0391e"), -0.98, 0.23, 0.69), at(block(0.32, 0.09, 0.04, "#8b8478"), -0.56, 0.23, 0.69)
  );
  scene.add(console_);
  // The controller and its cable.
  const pad = new Group();
  pad.add(
    at(block(1.05, 0.13, 0.5, "#fbf3df"), 0, 0.08, 0), at(block(0.26, 0.05, 0.09, "#17151a"), -0.32, 0.17, 0), at(block(0.09, 0.05, 0.26, "#17151a"), -0.32, 0.17, 0),
    at(rod(0.075, 0.06, "#c0391e"), 0.2, 0.17, 0.05), at(rod(0.075, 0.06, "#c0391e"), 0.4, 0.17, -0.03)
  );
  pad.position.set(1.95, TABLE, 1.62);
  pad.rotation.y = -0.32;
  scene.add(pad);
  const cable = new CatmullRomCurve3([new Vector3(0.95, TABLE + 0.12, 1.95), new Vector3(1.2, TABLE + 0.03, 2.08), new Vector3(1.5, TABLE + 0.03, 1.1), new Vector3(1.95, TABLE + 0.06, 1.34)]);
  scene.add(new Mesh(keep(new TubeGeometry(cable, 40, 0.026, 8)), paint("#17151a")));

  /* ---------- The cartridges ---------- */
  const icons = await Promise.all(list.map((c) => (c.icon ? load(c.icon) : null)));
  const cartridges = list.map((c, i) => {
    const g = new Group();
    const label = print(220, 200, (x) => c.label(x, fonts, icons[i]));
    const body = block(0.98, 1.08, 0.2, c.colour);
    const front = new Mesh(keep(new PlaneGeometry(0.8, 0.727)), keep(new MeshBasicMaterial({ map: label })));
    front.position.set(0, 0.07, 0.106);
    g.add(body, front, at(block(0.62, 0.12, 0.14, "#17151a"), 0, -0.58, 0));
    for (const x of [-0.41, 0.41]) g.add(at(block(0.05, 0.3, 0.02, "#17151a"), x, 0.32, 0.1));
    g.traverse((o) => { o.userData.i = i; });
    scene.add(g);
    return { g, lift: 0, liftTo: 0, home: new Vector3(-1.32 + i * 1.32, TABLE + RAISED + 1.43 + 0.64, -0.32) };
  });
  // Pushed in as far as its label allows, so it does not hide the screen.
  const slot = new Vector3(-0.3, TABLE + 0.6, 1.3);

  /* ---------- What is on the screen ---------- */
  const shots = new Map<string, HTMLImageElement | HTMLCanvasElement>();
  const wantedShots = new Set<string>();
  const get = (i: number, n: number) => {
    const key = `${i}/${n}`;
    const what = list[i].screens[n];
    if (typeof what === "function") {
      if (!shots.has(key)) {
        const k = document.createElement("canvas");
        k.width = SW; k.height = SH;
        const c = k.getContext("2d")!;
        c.textAlign = "center"; c.textBaseline = "middle";
        what(c, SW, SH, fonts);
        shots.set(key, k);
      }
    } else if (!wantedShots.has(key)) {
      wantedShots.add(key);
      load(what).then((img) => { if (img) { shots.set(key, img); shown = ""; stage.poke(); } });
    }
    return shots.get(key);
  };
  const grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  {
    const c = grain.getContext("2d")!;
    const d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
  }
  const lines = print(8, 6, (c) => { c.fillStyle = "rgb(0 0 0 / 0.16)"; c.fillRect(0, 0, 8, 2); }).image as HTMLCanvasElement;

  let shown = "";
  const screen = (i: number, n: number, snow: number) => {
    const key = `${i}/${n}/${snow.toFixed(2)}`;
    if (key === shown && snow < 0.02) return;
    shown = key;
    pen.globalAlpha = 1;
    pen.fillStyle = "#0b0b10";
    pen.fillRect(0, 0, SW, SH);
    if (i < 0) {
      pen.textAlign = "center"; pen.textBaseline = "middle";
      pen.fillStyle = "#8dffbf";
      pen.font = `400 58px ${fonts.display}`;
      pen.fillText(opts.idle, SW / 2, SH / 2 - 6);
      pen.fillRect(SW / 2 - 70, SH / 2 + 54, 140, 8);
    } else {
      const img = get(i, n);
      if (img) {
        const s = Math.max(SW / img.width, SH / img.height);
        pen.drawImage(img, (SW - img.width * s) / 2, Math.min(0, (SH - img.height * s) / 2), img.width * s, img.height * s);
      } else snow = Math.max(snow, 0.6);
    }
    if (snow > 0.02) {
      pen.globalAlpha = Math.min(1, snow);
      const ox = Math.random() * 256, oy = Math.random() * 256;
      pen.imageSmoothingEnabled = false;
      for (let x = -1; x < 3; x++) for (let y = -1; y < 2; y++) pen.drawImage(grain, x * 512 + ox, y * 512 + oy, 512, 512);
      pen.imageSmoothingEnabled = true;
      pen.globalAlpha = 1;
    }
    pen.fillStyle = pen.createPattern(lines, "repeat")!;
    pen.fillRect(0, 0, SW, SH);
    const dim = pen.createRadialGradient(SW / 2, SH / 2, SH * 0.5, SW / 2, SH / 2, SW * 0.66);
    dim.addColorStop(0, "rgb(0 0 0 / 0)");
    dim.addColorStop(1, "rgb(0 0 0 / 0.42)");
    pen.fillStyle = dim;
    pen.fillRect(0, 0, SW, SH);
    image.needsUpdate = true;
    stage.poke(3);
  };

  /* ---------- Running ---------- */
  let to = 0, now = 0;
  let extra = 0, zap = 0;
  const eye = { x: 0, y: 0 }, eyeTo = { x: 0, y: 0 };
  let far = 12;
  stage.onSize((w, h) => {
    const s = opts.panel();
    const left = s.left / w, bottom = s.bottom / h;
    const tan = Math.tan((camera.fov / 2) * (Math.PI / 180));
    far = Math.max((small ? 5.5 : 7.0) / ((1 - left) * (w / h)), 6.75 / (1 - bottom)) / (2 * tan);
    camera.setViewOffset(w, h, Math.round(-s.left / 2), Math.round(s.bottom / 2), w, h);
  });
  stage.onTheme((dark) => { (floor.material as ShadowMaterial).opacity = dark ? 0.5 : 0.2; });

  const spot = new Vector3();
  let lastProject = -1;
  stage.onTick((dt) => {
    const follow = 1 - Math.exp(-dt * 7);
    now += (to - now) * follow;
    eye.x += (eyeTo.x - eye.x) * follow;
    eye.y += (eyeTo.y - eye.y) * follow;
    zap = Math.max(0, zap - dt * 2.6);
    let busy = Math.abs(to - now) + Math.abs(eyeTo.x - eye.x) + Math.abs(eyeTo.y - eye.y) > 0.0006;

    let project = -1, sub = 0, snow = 0;
    cartridges.forEach((c, i) => {
      const u = now - (i + 1);
      // One is back in its place before the next one leaves.
      const inside = smooth((u + 0.48) / 0.3) * (i === cartridges.length - 1 ? 1 : 1 - smooth((u - 0.28) / 0.25));
      c.lift += (c.liftTo - c.lift) * follow;
      if (Math.abs(c.liftTo - c.lift) > 0.002) busy = true;
      // Up and forward first, then down into the slot.
      const along = smooth(inside / 0.72), down = smooth((inside - 0.66) / 0.34);
      spot.lerpVectors(c.home, slot, along);
      spot.y += Math.sin(along * Math.PI) * 0.5 + (1 - down) * along * 0.95 + c.lift * (1 - along) * 0.16;
      spot.z += Math.sin(along * Math.PI) * 1.1;
      c.g.position.copy(spot);
      c.g.rotation.set(Math.sin(along * Math.PI) * -0.35, Math.sin(along * Math.PI) * (i - 1) * -0.5 + c.lift * 0.18 * (1 - along), (1 - along) * [0.05, -0.03, 0.04][i]);
      if (down > 0.98) { project = i; sub = u; snow = 1 - smooth((u + 0.21) / 0.09); }
    });
    if (project !== lastProject) { lastProject = project; extra = 0; }
    let n = 0;
    if (project >= 0) {
      const many = list[project].screens.length;
      // The first picture stays while the page rests on this project, the others follow.
      const k = 1 + clamp((sub - 0.05) / 0.23, 0, 0.999) * (many - 1);
      n = sub < 0.05 ? 0 : Math.floor(k);
      if (n > 0) snow = Math.max(snow, 1 - smooth((k - n) / 0.24));
      n = (n + extra) % many;
      if (n + 1 < many) get(project, n + 1);
    }
    snow = Math.max(snow, zap);
    led.color.set(project >= 0 ? "#37c26d" : "#5d2a20");
    knobs[0].rotation.z = -n * 0.9 - Math.max(0, project) * 0.6;
    screen(project, n, snow > 0.02 && document.visibilityState === "visible" ? snow : 0);
    if (busy || zap > 0) stage.poke(3);
    if (!busy && zap <= 0) return;
    camera.position.set(eye.x * 1.3 - (small ? 0.2 : 1.1), 3.95 - eye.y * 0.6, far);
    camera.lookAt(0, 2.9, 0);
  });
  camera.position.set(-1.1, 3.95, far);
  camera.lookAt(0, 2.9, 0);
  // The first picture of each project is fetched ahead, so the television never waits.
  setTimeout(() => list.forEach((_, i) => get(i, 0)), 300);

  return {
    play: (v) => { to = clamp(v, 0, list.length + 0.28); stage.poke(); },
    look: (x, y) => { eyeTo.x = x; eyeTo.y = y; stage.poke(); },
    at: (x, y) => {
      const found = stage.hit(x, y, [...cartridges.map((c) => c.g), tv]);
      if (!found) return null;
      const i = found.object.userData.i;
      return typeof i === "number" ? i : "tv";
    },
    hover: (i) => { cartridges.forEach((c, n) => { c.liftTo = n === i ? 1 : 0; }); stage.poke(); },
    next: () => { if (lastProject >= 0) { extra++; zap = 1; stage.poke(); } },
    dispose: stage.dispose,
  };
}
