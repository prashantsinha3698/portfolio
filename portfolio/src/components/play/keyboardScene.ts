import { CatmullRomCurve3, Color, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, TubeGeometry, Vector3 } from "three";
import { gsap } from "gsap";
import { cap, clamp, createStage, mix, pageFonts, smooth } from "./stage";

export interface KeySpec {
  id: string;
  row: number;
  label: string;
  /** Used most: gets a small light. */
  main: boolean;
}

export interface KeyboardScene {
  /** 0 is the whole keyboard, 1 to 5 are the rows, 6 is the whole keyboard again. Fractions are on the way. */
  turn(step: number): void;
  /** Lifts these keys and lets the camera see all of them. Null puts everything back. */
  find(ids: string[] | null): void;
  press(id: string | null): void;
  point(x: number, y: number): string | null;
  leave(): void;
  dispose(): void;
}

const ROWS = 5;
const WIDE = 10; // units, one unit is the smallest key
const KEY = 0.46;
const GAP = 0.09;
const LINE = 0.028;
const deg = Math.PI / 180;

export async function buildKeyboard(
  host: HTMLElement,
  specs: KeySpec[],
  tones: { c: string; ct: string }[],
  opts: { onLost: () => void; panel: () => { left: number; bottom: number } }
): Promise<KeyboardScene> {
  const fonts = await pageFonts(host);
  const stage = createStage(host, { fov: 24, reach: 8, onLost: opts.onLost });
  const { keep, scene, camera, poke } = stage;
  stage.sun.position.set(-5, 11, 6);

  /* ---------- The case and the cable ---------- */
  const board = new Group();
  scene.add(board);
  const caseW = WIDE + 0.7;
  const caseD = ROWS * 1.02 + 0.62;
  const shell = stage.paint("#fffdf8");
  const body = stage.drawn(keep(cap(caseW, caseD, 0.62, 0.32, 0.07)), keep(cap(caseW + LINE * 2, caseD + LINE * 2, 0.62 + LINE * 2, 0.34, 0.07).translate(0, -LINE, 0)), shell);
  body.position.y = -0.62;
  const well = new Mesh(keep(new PlaneGeometry(WIDE + 0.16, ROWS * 1.02 + 0.12)), stage.paint("#26232b"));
  well.rotation.x = -Math.PI / 2;
  well.position.y = 0.004;
  well.receiveShadow = true;
  const path = new CatmullRomCurve3([[3.6, -0.3, -2.7], [3.7, -0.4, -4], [2.4, -0.5, -4.7], [3.6, -0.5, -5.6], [6.4, -0.5, -5.4], [8.6, -0.5, -7.6], [11, -0.5, -8.6]].map(([x, y, z]) => new Vector3(x, y, z)));
  const cable = stage.drawn(keep(new TubeGeometry(path, 90, 0.11, 10)), keep(new TubeGeometry(path, 90, 0.11 + LINE, 10)), stage.paint("#ff6a45"));
  board.add(body, well, cable);
  stage.onTheme((dark) => { shell.color.set(dark ? "#3a3d44" : "#fffdf8"); });

  /* ---------- The keys ---------- */
  const shapes = new Map<string, [ExtrudeGeometry, ExtrudeGeometry]>();
  const keys = specs.map((spec) => {
    const mates = specs.filter((s) => s.row === spec.row);
    const n = mates.length;
    const w = WIDE / n - GAP;
    const d = 1 - GAP + 0.02;
    const name = `${n}`;
    if (!shapes.has(name)) shapes.set(name, [keep(cap(w, d, KEY, 0.13, 0.085)), keep(cap(w + LINE * 2, d + LINE * 2, KEY + LINE * 2, 0.14, 0.085).translate(0, -LINE, 0))]);
    const [shape, hull] = shapes.get(name)!;
    const tone = tones[spec.row];
    const color = stage.paint(tone.c);
    const mesh = stage.drawn(shape, hull, color);

    // The word on top.
    const top = { w: w - 0.18, d: d - 0.18 };
    const px = stage.small ? 230 : 250;
    const paper = document.createElement("canvas");
    paper.width = Math.round(top.w * px);
    paper.height = Math.round(top.d * px);
    const ctx = paper.getContext("2d")!;
    ctx.fillStyle = tone.ct;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const words = spec.label.split(/\s+/);
    let size = 0.27 * px;
    // A long word may be squeezed a little before the letters get smaller.
    const room = paper.width * 0.96;
    const wide = (text: string) => ctx.measureText(text).width * 0.8;
    let lines: string[] = [];
    for (; size > 14; size -= 2) {
      ctx.font = `400 ${size}px ${fonts.display}`;
      lines = [];
      let line = "";
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (line && wide(next) > room) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
      if (lines.every((l) => wide(l) <= room) && lines.length * size * 0.86 <= paper.height * 0.8) break;
    }
    lines.forEach((l, i) => ctx.fillText(l, paper.width / 2, paper.height / 2 + (i - (lines.length - 1) / 2) * size * 0.86, room));
    if (spec.main) {
      ctx.beginPath();
      ctx.arc(paper.width - 0.055 * px, 0.055 * px, 0.036 * px, 0, 7);
      ctx.fill();
    }
    const word = new Mesh(keep(new PlaneGeometry(top.w, top.d)), keep(new MeshStandardMaterial({ map: stage.picture(paper), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })));
    word.rotation.x = -Math.PI / 2;
    word.position.y = KEY + 0.004;
    word.receiveShadow = true;
    mesh.add(word);

    const col = mates.indexOf(spec);
    mesh.position.set(-WIDE / 2 + (col + 0.5) * (WIDE / n), 0, (spec.row - (ROWS - 1) / 2) * 1.02);
    mesh.traverse((o) => { o.userData.id = spec.id; });
    board.add(mesh);
    return { spec, mesh, color, base: new Color(tone.c), dull: new Color(tone.c).lerp(new Color("#6d6972"), 0.72), x: mesh.position.x, z: mesh.position.z, up: 0, dim: 0, now: { drop: 1, push: 0 } };
  });
  const meshes = keys.map((k) => k.mesh);

  // The keys snap in from the middle outwards.
  keys.forEach((k) => {
    gsap.to(k.now, { drop: 0, duration: 0.55, delay: 0.1 + Math.hypot(k.x, k.z * 1.4) * 0.07, ease: "back.out(2.2)", onUpdate: () => poke(3) });
  });

  /* ---------- Camera ---------- */
  let step = 0;
  let seen = { w: 1, h: 1, left: 0, bottom: 0 };
  let found: Set<string> | null = null;
  let whole = 0; // 1 while the search needs the whole keyboard in view
  let pressed: string | null = null;
  let finger: { x: number; z: number } | null = null;

  interface Pose { x: number; z: number; across: number; tilt: number; turn: number }
  const pose = (s: number, along: number): Pose => {
    const narrow = seen.w - seen.left < 700;
    if (s <= 0 || s > ROWS) return { x: 0, z: narrow ? 0.1 : 0.2, across: narrow ? 11.6 : 13, tilt: s <= 0 ? 47 : 62, turn: s <= 0 ? -16 : 0 };
    const across = narrow ? 3.7 : 7.4;
    const room = Math.max(0, WIDE / 2 - across / 2 + 0.35);
    return { x: mix(-room, room, along), z: (s - 1 - (ROWS - 1) / 2) * 1.02 + 0.15, across, tilt: 40, turn: s % 2 ? 11 : -11 };
  };
  const eye: Pose = { ...pose(0, 0), turn: -52, tilt: 24 };

  stage.onSize((w, h) => { seen = { w, h, ...opts.panel() }; });

  stage.onTick((dt) => {
    // Across a row for most of the step, over to the next one at the end of it.
    const i = clamp(Math.floor(step), 0, ROWS + 1);
    const f = step - i;
    const a = pose(i, smooth(f / 0.74));
    const b = pose(Math.min(ROWS + 1, i + 1), 0);
    const over = smooth((f - 0.74) / 0.26);
    whole += ((found ? 1 : 0) - whole) * (1 - Math.exp(-dt * 7));
    const all: Pose = { ...pose(ROWS + 1, 0), tilt: 54 };
    const follow = 1 - Math.exp(-dt * 6);
    let moved = Math.abs((found ? 1 : 0) - whole);
    for (const name of ["x", "z", "across", "tilt", "turn"] as const) {
      const to = mix(mix(a[name], b[name], over), all[name], whole);
      moved += Math.abs(to - eye[name]) * (name === "tilt" || name === "turn" ? 0.05 : 1);
      eye[name] += (to - eye[name]) * follow;
    }
    if (moved > 0.0015) poke(3);

    const freeW = seen.w - seen.left;
    const freeH = seen.h - seen.bottom;
    const far = seen.h / (2 * Math.tan((camera.fov / 2) * deg) * (freeW / eye.across));
    camera.position.set(
      eye.x + far * Math.cos(eye.tilt * deg) * Math.sin(eye.turn * deg),
      far * Math.sin(eye.tilt * deg),
      eye.z + far * Math.cos(eye.tilt * deg) * Math.cos(eye.turn * deg)
    );
    camera.lookAt(eye.x, 0, eye.z);
    camera.setViewOffset(seen.w, seen.h, -Math.round(seen.left / 2), Math.round((seen.h - freeH) / 2), seen.w, seen.h);
    camera.updateProjectionMatrix();

    const row = i >= 1 && i <= ROWS && f < 0.87 ? i - 1 : i + 1 <= ROWS && f >= 0.87 ? i : -1;
    for (const k of keys) {
      const lit = found ? found.has(k.spec.id) : row < 0 || k.spec.row === row;
      const isDown = pressed === k.spec.id;
      let up = found ? (lit ? 0.32 : -0.12) : row < 0 ? 0 : lit ? 0.1 : -0.1;
      if (finger && !found) up += 0.2 * Math.exp(-((k.x - finger.x) ** 2 + (k.z - finger.z) ** 2) / 0.9);
      const dim = lit || isDown ? 0 : 1;
      const quick = 1 - Math.exp(-dt * 11);
      if (Math.abs(up - k.up) + Math.abs(dim - k.dim) > 0.004) poke(3);
      k.up += (up - k.up) * quick;
      k.dim += (dim - k.dim) * quick;
      k.mesh.position.y = 0.05 + k.up - k.now.push * 0.26 - k.now.drop * 1.4;
      k.mesh.scale.setScalar(Math.max(0.001, 1 - k.now.drop));
      k.color.color.lerpColors(k.base, k.dull, k.dim * (found ? 0.9 : 0.62));
      k.color.emissive.copy(k.base).multiplyScalar(isDown ? 0.45 : 0);
    }
  });

  return {
    turn(to) { step = clamp(to, 0, ROWS + 1.999); poke(); },
    find(ids) { found = ids ? new Set(ids) : null; poke(); },
    press(id) {
      pressed = id;
      const k = keys.find((one) => one.spec.id === id);
      if (k) gsap.timeline({ onUpdate: () => poke(3) }).to(k.now, { push: 1, duration: 0.08, ease: "power2.out" }).to(k.now, { push: 0.25, duration: 0.5, ease: "elastic.out(1.1, 0.45)" });
      for (const other of keys) if (other !== k && other.now.push) gsap.to(other.now, { push: 0, duration: 0.25, overwrite: true, onUpdate: () => poke(3) });
      poke();
    },
    point(x, y) {
      const on = stage.hit(x, y, [...meshes, body]);
      finger = on ? { x: on.x, z: on.z } : null;
      poke();
      return on ? (on.object.userData.id as string | undefined) ?? null : null;
    },
    leave() { finger = null; poke(); },
    dispose() {
      keys.forEach((k) => gsap.killTweensOf(k.now));
      stage.dispose();
    },
  };
}
