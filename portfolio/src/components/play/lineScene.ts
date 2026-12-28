import {
  AmbientLight, BoxGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry,
  RepeatWrapping, ShadowMaterial, SphereGeometry, type Material,
} from "three";
import { clamp, createStage, mix, pageFonts, smooth } from "./stage";

/**
 * A production line. One parcel rides past eight machines, and each machine does its job while the parcel
 * waits in front of it. Everything follows one number, how far the page is scrolled, so it runs backwards too.
 */
export interface LineScene {
  /** 0 is the start, 1 to 4 the first role, 5 the promotion, 6 to 9 the second role, 10 the truck. */
  ride(to: number): void;
  look(x: number, y: number): void;
  /** A tap on the parcel makes it jump. */
  tap(x: number, y: number): boolean;
  over(x: number, y: number): boolean;
  dispose(): void;
}

export interface LineWords {
  /** The sign on each of the 11 stops; the first and the last have none. */
  signs: string[];
  promoted: [string, string];
  screen: string;
  sandbox: string;
  production: string;
}

export const STOPS = 11;
const GAP = 5.6; // between two machines
const TOP = 0.86; // the belt
const LINE = 0.024;
const RED = "#c0391e", GOLD = "#ecb937", GREEN = "#2e6b5b", VIOLET = "#5a3fc4", SKY = "#8cc3d4", PAPER = "#fbf3df", DARK = "#2a2730", CARTON = "#d9a35f", STEEL = "#b9b2a4";
const COLOURS = [GOLD, RED, VIOLET, GREEN, SKY, GOLD, GREEN, RED, VIOLET, RED, GOLD];

/** The parcel waits at every machine and hurries between them. */
const wait = (at: number) => {
  const i = Math.floor(at);
  return i + smooth((at - i - 0.32) / 0.36);
};

export async function buildLine(
  host: HTMLElement,
  words: LineWords,
  opts: { onLost: () => void; panel: () => { left: number; bottom: number }; onNight: (much: number) => void }
): Promise<LineScene> {
  const fonts = await pageFonts(host);
  const stage = createStage(host, { fov: 24, reach: 6, onLost: opts.onLost });
  const { scene, camera, keep, small } = stage;
  const ambient = scene.children.find((c): c is AmbientLight => c instanceof AmbientLight)!;
  const daylight = { sun: stage.sun.intensity, sky: ambient.intensity };

  /* ---------- Parts ---------- */
  const paints = new Map<string, Material>();
  const paint = (color: string) => {
    if (!paints.has(color)) paints.set(color, stage.paint(color));
    return paints.get(color)!;
  };
  const at = <T extends Object3D>(thing: T, x = 0, y = 0, z = 0) => { thing.position.set(x, y, z); return thing; };
  const block = (w: number, h: number, d: number, color: string | Material | Material[]) =>
    stage.drawn(keep(new BoxGeometry(w, h, d)), keep(new BoxGeometry(w + LINE * 2, h + LINE * 2, d + LINE * 2)), typeof color === "string" ? paint(color) : color);
  /** A round part. `facing` turns its flat side to the viewer. */
  const round = (r: number, h: number, color: string | Material | Material[], facing = false, sides = 28) => {
    const shape = keep(new CylinderGeometry(r, r, h, sides));
    const hull = keep(new CylinderGeometry(r + LINE, r + LINE, h + LINE * 2, sides));
    if (facing) { shape.rotateX(Math.PI / 2); hull.rotateX(Math.PI / 2); }
    return stage.drawn(shape, hull, typeof color === "string" ? paint(color) : color);
  };
  const print = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, px = small ? 130 : 190) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * px);
    canvas.height = Math.round(h * px);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(px, px);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    draw(ctx, w, h);
    return stage.picture(canvas);
  };
  const write = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, room: number, color: string, font = `400 SIZEpx ${fonts.display}`) => {
    ctx.font = font.replace("SIZE", String(size));
    const need = ctx.measureText(text).width;
    if (need > room) ctx.font = font.replace("SIZE", String((size * room) / need));
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };
  const mono = `700 SIZEpx ${fonts.mono}`;
  /** A printed board: the picture is on the side that faces the viewer. */
  const board = (w: number, h: number, draw: Parameters<typeof print>[2], back = DARK, deep = 0.1) => {
    const front = keep(new MeshBasicMaterial({ map: print(w, h, draw) }));
    const p = paint(back);
    return block(w, h, deep, [p, p, p, p, front, p]);
  };
  const card = (w: number, h: number, draw: Parameters<typeof print>[2]) => {
    const m = new Mesh(keep(new PlaneGeometry(w, h)), keep(new MeshBasicMaterial({ map: print(w, h, draw), transparent: true, side: DoubleSide })));
    return m;
  };
  /** A printed round face, for in front of a dial or a clock. */
  const disc = (r: number, draw: Parameters<typeof print>[2]) => new Mesh(keep(new CircleGeometry(r, 44)), keep(new MeshBasicMaterial({ map: print(r * 2, r * 2, draw) })));
  const lamp = (r = 0.15) => {
    const m = keep(new MeshBasicMaterial({ color: RED }));
    const shape = keep(new SphereGeometry(r, 18, 12));
    return { mesh: stage.drawn(shape, keep(new SphereGeometry(r + LINE, 18, 12)), m), set: (on: boolean, off = RED) => { m.color.set(on ? "#37c26d" : off); } };
  };

  /* ---------- Floor and belt ---------- */
  const floor = new Mesh(keep(new PlaneGeometry(GAP * STOPS + 60, 26)), keep(new ShadowMaterial({ opacity: 0.2 })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((GAP * (STOPS - 1)) / 2, 0, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  const from = -GAP * 1.6;
  const until = GAP * (STOPS - 1) + 0.7;
  const long = until - from;
  const slats = print(0.6, 0.6, (c, w, h) => {
    c.fillStyle = "#3b3742"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#4b4654"; c.fillRect(0.05, 0, 0.42, h);
  });
  slats.wrapS = slats.wrapT = RepeatWrapping;
  slats.repeat.set(long / 0.6, 1);
  const rail = print(0.9, 0.3, (c, w, h) => {
    c.fillStyle = GOLD; c.fillRect(0, 0, w, h);
    c.fillStyle = "#17151a"; c.beginPath(); c.arc(0.45, 0.15, 0.09, 0, 7); c.fill();
    c.fillStyle = PAPER; c.beginPath(); c.arc(0.45, 0.15, 0.045, 0, 7); c.fill();
  });
  rail.wrapS = RepeatWrapping;
  rail.repeat.set(long / 0.9, 1);
  const side = paint(GOLD);
  const belt = at(block(long, 0.3, 1.5, [side, side, keep(new MeshBasicMaterial({ map: slats })), side, keep(new MeshBasicMaterial({ map: rail })), side]), (from + until) / 2, TOP - 0.15, 0);
  scene.add(belt);
  const legs = Math.floor(long / 2.8);
  const leg = new InstancedMesh(keep(new BoxGeometry(0.16, TOP - 0.3, 0.16)), keep(new MeshBasicMaterial({ color: "#17151a" })), legs * 2);
  const spot = new Object3D();
  for (let i = 0; i < legs; i++) for (const s of [0, 1]) {
    spot.position.set(from + 1.4 + i * 2.8, (TOP - 0.3) / 2, s ? 0.55 : -0.55);
    spot.updateMatrix();
    leg.setMatrixAt(i * 2 + s, spot.matrix);
  }
  leg.castShadow = true;
  leg.frustumCulled = false;
  scene.add(leg);

  /* ---------- The parcel ---------- */
  const parcel = new Group();
  const PW = 1.06, PH = 0.86;
  const box = block(PW, PH, 0.9, CARTON);
  const tape = new Mesh(keep(new BoxGeometry(0.2, PH + 0.012, 0.912)), paint("#f2dcae"));
  tape.position.x = 0.0;
  parcel.add(box, tape);
  const stamps = [1, 2, 3, 4, 6, 7, 8, 9].map((stop, i) => {
    const s = card(0.27, 0.27, (c) => {
      c.fillStyle = "#17151a"; c.beginPath(); c.arc(0.135, 0.135, 0.132, 0, 7); c.fill();
      c.fillStyle = COLOURS[stop]; c.beginPath(); c.arc(0.135, 0.135, 0.115, 0, 7); c.fill();
      write(c, String(i + 1), 0.135, 0.143, 0.2, 0.2, COLOURS[stop] === GOLD || COLOURS[stop] === SKY ? "#17151a" : PAPER);
    });
    s.position.set([-0.38, -0.14, 0.14, 0.38][i % 4], i < 4 ? 0.19 : -0.17, 0.46);
    s.rotation.z = ((i * 37) % 9 - 4) * 0.05;
    parcel.add(s);
    return { s, stop };
  });
  // The bow it gets with the promotion.
  const bow = new Group();
  const band = new Mesh(keep(new BoxGeometry(PW + 0.03, 0.13, 0.93)), paint(RED));
  band.position.y = -PH / 2 + 0.43;
  const loops = [-1, 1].map((d) => {
    const loop = round(0.15, 0.12, RED, true, 18);
    loop.scale.set(1.25, 0.8, 1);
    loop.position.set(d * 0.18, PH / 2 + 0.13, 0.05);
    loop.rotation.z = d * 0.35;
    return loop;
  });
  bow.add(at(block(0.12, 0.13, 0.14, "#9c2c16"), 0, PH / 2 + 0.11, 0.05), ...loops);
  parcel.add(bow);
  scene.add(parcel);

  /* ---------- Machines. Each one gets `k`, how much of its job is done (0 to 1), and `u`, how far away the parcel is. ---------- */
  const stops = Array.from({ length: STOPS }, (_, i) => {
    const g = at(new Group(), i * GAP, 0, 0);
    scene.add(g);
    return g;
  });
  type Work = (k: number, u: number, time: number) => void;
  const work: Work[] = [];
  const sign = (i: number, y: number, z = -1.5) => {
    const text = words.signs[i];
    if (!text) return;
    const w = Math.min(3, 0.75 + text.length * 0.155);
    const n = i < 5 ? i : i - 1;
    stops[i].add(at(board(w, 0.44, (c, W, H) => {
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      c.fillStyle = COLOURS[i]; c.fillRect(0, 0, 0.44, H);
      write(c, String(n), 0.22, 0.235, 0.32, 0.4, COLOURS[i] === GOLD || COLOURS[i] === SKY ? "#17151a" : PAPER);
      write(c, text, 0.44 + (W - 0.44) / 2, 0.235, 0.27, W - 0.62, "#17151a");
    }), 0, y, z));
  };

  // 0: a chute the parcel comes down.
  {
    const chute = block(1.3, 0.1, 1.2, STEEL);
    chute.position.set(-1.15, 2.05, 0);
    chute.rotation.z = -0.62;
    stops[0].add(chute, at(block(1.1, 1.2, 1.3, RED), -2.15, 2.9, 0), at(block(0.14, 2.3, 0.14, DARK), -2.45, 1.15, -0.5), at(block(0.14, 2.3, 0.14, DARK), -2.45, 1.15, 0.5));
    work.push(() => {});
  }
  // 1: rules and approvals. A stamp comes down, then the lamp turns green.
  {
    const g = stops[1];
    const head = new Group();
    head.add(at(round(0.1, 1.0, STEEL), 0, 0.55, 0), block(0.86, 0.2, 0.7, DARK));
    const light = lamp();
    const rules = [0, 1, 2].map((i) => {
      const tick = lamp(0.09);
      tick.mesh.position.set(-0.55, 2.12 - i * 0.36, -1.0);
      g.add(tick.mesh, at(block(0.7, 0.1, 0.04, PAPER), 0.05, 2.12 - i * 0.36, -1.02));
      return tick;
    });
    g.add(at(block(1.7, 3.1, 0.7, RED), 0, 1.55, -1.42), at(block(0.9, 0.46, 1.75, RED), 0, 2.95, -0.55), head, at(light.mesh, 0, 3.32, 0.1));
    sign(1, 3.62, -1.42);
    work.push((k) => {
      const down = smooth((k - 0.3) / 0.18) - smooth((k - 0.56) / 0.2);
      head.position.set(0, mix(2.45, TOP + PH + 0.1, down), 0);
      rules.forEach((r, i) => r.set(k > 0.06 + i * 0.09, "#d8cdb4"));
      light.set(k > 0.46);
    });
  }
  // 2: a page with open balances. The bars fill in and a printed sheet comes out.
  {
    const g = stops[2];
    g.add(
      at(board(2.9, 1.85, (c, W, H) => {
        c.fillStyle = "#1b1530"; c.fillRect(0, 0, W, H);
        c.fillStyle = VIOLET; c.fillRect(0, 0, W, 0.34);
        write(c, words.screen, W / 2, 0.18, 0.21, W - 0.4, PAPER);
        c.fillStyle = "#4a4168";
        for (let i = 0; i < 4; i++) c.fillRect(0.2, 0.56 + i * 0.32, 0.55, 0.12);
      }), 0, 2.72, -1.4),
      at(block(0.24, 1.8, 0.24, DARK), 0, 0.9, -1.5),
      at(block(1.3, 0.5, 0.6, PAPER), 0, 1.35, -1.12)
    );
    const bars = [1.5, 0.8, 1.15, 0.5].map((w, i) => {
      const b = new Mesh(keep(new BoxGeometry(1, 0.17, 0.05)), paint([GOLD, "#ff8a6b", SKY, GOLD][i]));
      b.position.set(0, 3.03 - i * 0.32, -1.32);
      g.add(b);
      return { b, w };
    });
    const page = at(block(0.9, 0.03, 0.7, "#ffffff"), 0, 1.36, -0.9);
    g.add(page);
    sign(2, 3.95, -1.4);
    work.push((k) => {
      bars.forEach(({ b, w }, i) => {
        const v = Math.max(0.001, smooth((k - 0.05 - i * 0.1) / 0.3) * w);
        b.scale.x = v;
        b.position.x = -0.58 + v / 2;
      });
      page.position.z = -1.05 + smooth((k - 0.4) / 0.3) * 0.42;
      page.visible = k > 0.4;
    });
  }
  // 3: support. Tickets go from one tray to the other, and the needle stops at 98.
  {
    const g = stops[3];
    const face = disc(1.05, (c) => {
      c.fillStyle = PAPER; c.fillRect(0, 0, 2.1, 2.1);
      c.lineWidth = 0.17; c.lineCap = "butt";
      const arc = (a: number, b: number, col: string) => { c.strokeStyle = col; c.beginPath(); c.arc(1.05, 1.05, 0.79, Math.PI * (0.8 + a * 1.4), Math.PI * (0.8 + b * 1.4)); c.stroke(); };
      arc(0, 0.6, "#e4d8bd"); arc(0.6, 0.9, GOLD); arc(0.9, 1, GREEN);
      write(c, "98%", 1.05, 1.62, 0.42, 1, GREEN);
      write(c, "SLA", 1.05, 1.91, 0.15, 1, "#5f584c", mono);
    });
    const dial = at(round(1.05, 0.22, GREEN, true, 40), 0, 2.72, -1.4);
    dial.add(at(face, 0, 0, 0.112));
    const needle = new Group();
    needle.add(at(block(0.07, 0.72, 0.05, RED), 0, 0.3, 0), round(0.11, 0.08, DARK, true, 16));
    needle.position.set(0, 2.72, -1.22);
    g.add(dial, needle, at(block(0.24, 1.7, 0.24, DARK), 0, 0.85, -1.5));
    for (const x of [-1.7, 1.7]) g.add(at(block(0.86, 0.12, 0.76, x < 0 ? RED : GREEN), x, 1.62, -1.15), at(block(0.14, 1.56, 0.14, DARK), x, 0.78, -1.3));
    const tickets = Array.from({ length: 7 }, (_, i) => {
      const t = block(0.62, 0.05, 0.44, i % 3 ? PAPER : GOLD);
      g.add(t);
      return t;
    });
    sign(3, 4.12, -1.4);
    work.push((k) => {
      tickets.forEach((t, i) => {
        const v = smooth((k - 0.04 - (6 - i) * 0.07) / 0.24);
        t.position.set(mix(-1.7, 1.7, v), mix(1.73 + i * 0.065, 1.73 + (6 - i) * 0.065, v) + Math.sin(v * Math.PI) * 0.72, -1.15 + Math.sin(v * Math.PI) * 0.62);
        t.rotation.set(0, ((i * 5) % 7 - 3) * 0.05, -v * Math.PI * 2);
      });
      needle.rotation.z = mix(126, -121, smooth(k / 0.68) * 0.98) * (Math.PI / 180);
    });
  }
  // 4: tests, then the door to production opens.
  {
    const g = stops[4];
    const lights = [0, 1, 2].map((i) => {
      const l = lamp(0.17);
      l.mesh.position.set(-0.5 + i * 0.5, 2.55, -1.2);
      g.add(l.mesh);
      return l;
    });
    const plate = (text: string, color: string, x: number) =>
      g.add(at(board(1.75, 0.42, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); write(c, text, W / 2, 0.225, 0.24, W - 0.24, color === GOLD ? "#17151a" : PAPER); }), x, 1.75, -1.3));
    plate(words.sandbox, GOLD, -0.95);
    plate(words.production, GREEN, 2.45);
    g.add(at(block(1.9, 0.62, 0.3, DARK), 0, 2.55, -1.42), at(block(0.2, 2.3, 0.2, DARK), 0, 1.15, -1.5), at(block(0.2, 1.55, 0.2, DARK), 2.45, 0.78, -1.45));
    const door = block(0.12, 1.42, 1.36, [paint(RED), paint(RED), paint(RED), paint(RED), paint(RED), paint(RED)]);
    g.add(door, at(block(0.24, 3.3, 0.24, STEEL), 1.35, 1.65, -0.86), at(block(0.24, 3.3, 0.24, STEEL), 1.35, 1.65, 0.86), at(block(0.3, 0.26, 2.0, STEEL), 1.35, 3.36, 0));
    sign(4, 3.3, -1.42);
    work.push((k) => {
      lights.forEach((l, i) => l.set(k > 0.14 + i * 0.17, "#6a6472"));
      door.position.set(1.35, TOP + 0.73 + smooth((k - 0.52) / 0.2) * 1.5, 0);
    });
  }
  // 5: the promotion.
  const confetti = new InstancedMesh(keep(new BoxGeometry(0.09, 0.09, 0.02)), keep(new MeshBasicMaterial({ color: "#ffffff" })), 70);
  {
    const g = stops[5];
    g.add(
      at(board(3.5, 1.7, (c, W, H) => {
        c.fillStyle = RED; c.fillRect(0, 0, W, H);
        c.strokeStyle = GOLD; c.lineWidth = 0.05; c.strokeRect(0.1, 0.1, W - 0.2, H - 0.2);
        write(c, words.promoted[0], W / 2, 0.63, 0.78, W - 0.6, GOLD);
        write(c, words.promoted[1], W / 2, 1.23, 0.36, W - 0.6, PAPER);
      }, RED), 0, 2.95, -1.4),
      at(block(0.2, 2.2, 0.2, DARK), -1.4, 1.1, -1.5), at(block(0.2, 2.2, 0.2, DARK), 1.4, 1.1, -1.5)
    );
    const flags = [-1.55, -0.52, 0.52, 1.55].map((x, i) => at(block(0.5, 0.36, 0.03, [GOLD, SKY, GREEN, GOLD][i]), x, 4.15, -1.4));
    flags.forEach((f, i) => g.add(f, at(block(0.05, 0.55, 0.05, DARK), f.position.x - 0.27, 4.05, -1.4)) && (f.userData.i = i));
    confetti.frustumCulled = false;
    const tint = new Color();
    for (let i = 0; i < confetti.count; i++) confetti.setColorAt(i, tint.set([RED, GOLD, GREEN, SKY, VIOLET][i % 5]));
    g.add(confetti);
    work.push((k, _u, time) => {
      flags.forEach((f, i) => { f.rotation.y = Math.sin(time * 3 + i) * 0.25; });
      const v = clamp((k - 0.15) / 0.55);
      confetti.visible = v > 0 && v < 1;
      for (let i = 0; i < confetti.count; i++) {
        const a = i * 2.4, out = 0.6 + ((i * 53) % 100) / 60;
        spot.position.set(Math.cos(a) * out * v * 1.9, TOP + 0.9 + v * (2.4 + ((i * 29) % 10) / 6) - v * v * 3.4, 0.3 + Math.sin(a) * out * v * 0.9);
        spot.rotation.set(v * (i % 7) * 2, v * (i % 5) * 3, a);
        spot.updateMatrix();
        confetti.setMatrixAt(i, spot.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
      const b = smooth((k - 0.25) / 0.3);
      bow.userData.on = b;
    });
  }
  // 6: an order leaves Salesforce as XML and starts the factory.
  {
    const g = stops[6];
    const wire = at(block(3.3, 0.04, 0.04, DARK), 0, 3.12, -1.3);
    const sheet = board(0.8, 0.96, (c, W, H) => {
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      write(c, "XML", W / 2, 0.24, 0.26, W, GREEN);
      c.fillStyle = "#17151a";
      [[0.12, 0.42], [0.22, 0.4], [0.22, 0.3], [0.12, 0.36]].forEach(([x, w], i) => c.fillRect(x, 0.44 + i * 0.115, w, 0.045));
    }, PAPER, 0.04);
    const roll = round(0.42, 0.3, [paint(PAPER), paint("#ffffff"), paint(PAPER)], true);
    roll.add(at(round(0.13, 0.34, RED, true, 16), 0, 0, 0));
    const spoke = at(block(0.05, 0.24, 0.02, STEEL), 0, 0.27, 0.16);
    roll.add(spoke);
    const strip = block(0.9, 0.03, 0.26, PAPER);
    const smoke = [0, 1, 2].map(() => { const s = round(0.16, 0.1, "#ffffff", true, 16); g.add(s); return s; });
    g.add(
      wire, sheet,
      at(board(1.3, 1.1, (c, W, H) => { c.fillStyle = SKY; c.fillRect(0, 0, W, H); write(c, "Salesforce", W / 2, 0.5, 0.25, W - 0.16, "#17151a"); c.fillStyle = "#17151a"; c.fillRect(0.3, 0.74, W - 0.6, 0.06); }, SKY, 0.5), -1.75, 2.75, -1.45),
      at(block(0.2, 2.2, 0.2, DARK), -1.75, 1.1, -1.5),
      at(block(1.75, 1.75, 1.0, GREEN), 1.85, 1.95, -1.45), at(block(0.34, 1.1, 0.34, RED), 2.45, 3.35, -1.5),
      at(block(1.75, 1.1, 1.0, "#24564a"), 1.85, 0.54, -1.45),
      at(roll, 1.5, 1.95, -0.78), strip
    );
    for (const x of [1.3, 1.85, 2.4]) g.add(at(block(0.32, 0.26, 0.03, GOLD), x, 2.52, -0.94));
    sign(6, 3.92, -1.45);
    work.push((k, _u, time) => {
      const go = smooth((k - 0.05) / 0.42);
      sheet.position.set(mix(-1.05, 1.0, go), 2.62 + Math.sin(go * Math.PI * 6) * 0.03, -1.24);
      sheet.rotation.z = Math.sin(go * Math.PI * 4) * 0.12;
      sheet.visible = go < 0.985;
      const run = clamp((k - 0.46) / 0.5);
      roll.rotation.z = -run * 9;
      strip.scale.x = Math.max(0.001, run);
      strip.position.set(1.2 - run * 0.45, 1.62, -0.72);
      smoke.forEach((s, i) => {
        const v = run > 0 && run < 1 ? (time * 0.5 + i / 3) % 1 : 0;
        s.visible = v > 0;
        s.position.set(2.45 + v * 0.5, 4.0 + v * 0.9, -1.5);
        s.scale.setScalar(0.5 + v * 1.1);
      });
    });
  }
  // 7: a roll-up. Many small sums, taken in batches, become one.
  {
    const g = stops[7];
    g.add(at(block(3.7, 1.5, 0.8, DARK), 0, 0.75, -1.5), at(block(1.25, 0.16, 0.9, RED), 0, 1.6, -1.4));
    const bits = Array.from({ length: 27 }, (_, i) => {
      const b = block(0.27, 0.27, 0.27, [RED, GOLD, SKY][Math.floor(i / 9)]);
      g.add(b);
      return b;
    });
    sign(7, 3.95, -1.5);
    work.push((k) => {
      bits.forEach((b, i) => {
        const batch = Math.floor(i / 9), in9 = i % 9;
        const v = smooth((k - 0.05 - batch * 0.17 - in9 * 0.01) / 0.22);
        const x0 = -1.62 + (i % 9) * 0.405, y0 = 3.42 - batch * 0.4;
        b.position.set(mix(x0, ((in9 % 3) - 1) * 0.285, v), mix(y0, 1.83 + batch * 0.285, v) + Math.sin(v * Math.PI) * 0.25, mix(-1.5, -1.4 + (Math.floor(in9 / 3) - 1) * 0.285, v));
        b.rotation.y = v * Math.PI;
      });
    });
  }
  // 8: the night job. A torch goes along the records and finds the two nobody owns.
  {
    const g = stops[8];
    g.add(at(block(3.7, 0.16, 0.7, "#8a6b43"), 0, 1.62, -1.4), at(block(3.7, 0.16, 0.7, "#8a6b43"), 0, 2.72, -1.4), at(block(0.16, 3.0, 0.6, "#8a6b43"), -1.9, 1.5, -1.4), at(block(0.16, 3.0, 0.6, "#8a6b43"), 1.9, 1.5, -1.4));
    const files = Array.from({ length: 14 }, (_, i) => {
      const lost = i === 4 || i === 10;
      const f = block(0.36, 0.7, 0.42, lost ? RED : [SKY, PAPER, GOLD][i % 3]);
      g.add(f);
      return { f, lost, x: -1.56 + (i % 7) * 0.52, y: i < 7 ? 3.17 : 2.07 };
    });
    const beam = new Mesh(keep(new ConeGeometry(0.62, 1.5, 28, 1, true)), keep(new MeshBasicMaterial({ color: "#ffe89a", transparent: true, opacity: 0.42, depthWrite: false, side: DoubleSide })));
    beam.rotation.x = Math.PI / 2;
    const torch = round(0.13, 0.42, DARK, true, 16);
    const moon = round(0.42, 0.06, "#fff1bf", true, 32);
    g.add(beam, torch, at(moon, 2.35, 4.15, -2));
    sign(8, 3.98, -1.4);
    work.push((k, u) => {
      const v = clamp((k - 0.04) / 0.7);
      const row = v < 0.5 ? 0 : 1;
      const x = mix(-1.7, 1.7, (v * 2) % 1.0001);
      const y = row ? 2.07 : 3.17;
      beam.position.set(x, y, -0.45);
      torch.position.set(x, y, 0.4);
      beam.visible = torch.visible = Math.abs(u) < 0.5;
      files.forEach(({ f, lost, x: fx, y: fy }, i) => {
        const seen = i < 7 ? (row === 1 || x > fx) : row === 1 && x > fx;
        const out = lost && seen && k > 0.06 ? smooth((k - (i < 7 ? 0.28 : 0.57)) / 0.1) : 0;
        f.position.set(fx, fy + out * 0.12, -1.4 + out * 0.42);
        f.rotation.z = out * 0.12;
      });
    });
  }
  // 9: the incident. An alarm, a sum that rounds the wrong way, and a day on the clock.
  {
    const g = stops[9];
    const glow = keep(new MeshBasicMaterial({ color: RED }));
    const siren = stage.drawn(keep(new CylinderGeometry(0.24, 0.28, 0.42, 24)), keep(new CylinderGeometry(0.24 + LINE, 0.28 + LINE, 0.42 + LINE * 2, 24)), glow);
    const show = (text: string, good: boolean) => board(2.5, 0.86, (c, W, H) => {
      c.fillStyle = "#15131a"; c.fillRect(0, 0, W, H);
      write(c, text, W / 2 - 0.2, 0.46, 0.5, W - 0.8, good ? "#5fe08f" : "#ff8a6b");
      write(c, good ? "OK" : "!", W - 0.36, 0.46, 0.36, 0.5, good ? "#5fe08f" : "#ff8a6b");
    });
    const wrong = at(show("€ 10.005", false), -0.55, 2.4, -1.35);
    const right = at(show("€ 10.01", true), -0.55, 2.4, -1.35);
    const face = disc(0.65, (c) => {
      c.fillStyle = PAPER; c.fillRect(0, 0, 1.3, 1.3);
      c.fillStyle = "#17151a";
      for (let i = 0; i < 12; i++) { c.save(); c.translate(0.65, 0.65); c.rotate((i * Math.PI) / 6); c.fillRect(-0.02, -0.57, 0.04, i % 3 ? 0.08 : 0.15); c.restore(); }
      write(c, "24 h", 0.65, 0.92, 0.2, 1, RED);
    });
    const dial = at(round(0.65, 0.16, VIOLET, true, 36), 1.6, 2.45, -1.35);
    dial.add(at(face, 0, 0, 0.082));
    const hand = at(new Group(), 1.6, 2.45, -1.23);
    hand.add(at(block(0.05, 0.42, 0.03, "#17151a"), 0, 0.18, 0), round(0.06, 0.05, RED, true, 12));
    g.add(
      wrong, right, dial, hand,
      at(block(0.2, 2.0, 0.2, DARK), -0.55, 1.0, -1.5), at(block(0.2, 1.8, 0.2, DARK), 1.6, 0.9, -1.5),
      at(siren, -0.55, 3.1, -1.35)
    );
    sign(9, 3.72, -1.42);
    work.push((k, u, time) => {
      const fixed = k > 0.56;
      const near = Math.abs(u) < 0.6;
      glow.color.set(fixed ? "#37c26d" : Math.sin(time * 9) > 0 && near ? "#ff5a3c" : "#7c2210");
      wrong.visible = !fixed;
      right.visible = fixed;
      hand.rotation.z = -smooth((k - 0.05) / 0.55) * Math.PI * 4;
    });
  }
  // 10: the truck.
  const truck = new Group();
  {
    const g = stops[10];
    const wheel = (x: number) => { const w = round(0.36, 0.26, DARK, true); w.add(at(round(0.14, 0.3, STEEL, true, 14), 0, 0, 0)); return at(w, x, 0.36, 0.72); };
    const wheels = [wheel(1.55), wheel(2.9), wheel(4.35)];
    truck.add(
      at(block(3.0, 0.14, 1.6, DARK), 2.3, 0.72, 0),
      at(block(3.0, 0.5, 0.08, GOLD), 2.3, 1.06, -0.78),
      at(board(3.0, 0.5, (c, W, H) => { c.fillStyle = GOLD; c.fillRect(0, 0, W, H); write(c, words.signs[10], W / 2, 0.27, 0.34, W - 0.5, "#17151a"); }, GOLD, 0.08), 2.3, 1.06, 0.78),
      at(block(0.08, 1.5, 1.6, GOLD), 3.78, 1.54, 0),
      at(block(1.15, 1.6, 1.5, RED), 4.45, 1.45, 0), at(block(0.5, 0.6, 1.54, SKY), 4.72, 1.85, 0),
      ...wheels
    );
    g.add(truck);
    work.push((k) => {
      const off = smooth((k - 0.62) / 0.38);
      truck.position.x = off * 1.6;
      wheels.forEach((w) => { w.rotation.z = -off * 4.4; });
    });
  }

  /* ---------- Running ---------- */
  let to = 0;
  let now = 0;
  let jump = 0;
  let night = 0;
  let clock = 0;
  const eye = { x: 0, y: 0 };
  const eyeTo = { x: 0, y: 0 };
  let far = 14;

  stage.onSize((w, h) => {
    const p = opts.panel();
    const left = p.left / w;
    const bottom = p.bottom / h;
    const wide = w >= 900;
    const tan = Math.tan((camera.fov / 2) * (Math.PI / 180));
    far = Math.max((wide ? 6.1 : 5.0) / ((1 - left) * (w / h)), 5.1 / (1 - bottom)) / (2 * tan);
    camera.setViewOffset(w, h, Math.round(-p.left / 2), Math.round(p.bottom / 2), w, h);
  });
  stage.onTheme((dark) => { (floor.material as ShadowMaterial).opacity = dark ? 0.5 : 0.2; });

  stage.onTick((dt) => {
    clock += dt;
    const follow = 1 - Math.exp(-dt * 8);
    now += (to - now) * follow;
    eye.x += (eyeTo.x - eye.x) * follow;
    eye.y += (eyeTo.y - eye.y) * follow;
    jump = Math.max(0, jump - dt * 1.7);
    const moving = Math.abs(to - now) + Math.abs(eyeTo.x - eye.x) + Math.abs(eyeTo.y - eye.y) > 0.0006 || jump > 0;
    if (moving) stage.poke(3);

    const on = wait(now);
    const near = Math.round(clamp(now, 0, STOPS - 1));
    // Three machines have something that moves by itself: flags, smoke and the alarm.
    if ((near === 5 || near === 6 || near === 9) && document.visibilityState === "visible") stage.poke(2);

    const drop = smooth(now / 0.3);
    const x = on * GAP;
    const inTruck = smooth((now - (STOPS - 2) - 0.68) / 0.3);
    parcel.position.set(
      now < 0.3 ? mix(-1.7, 0, drop) : x + (now > STOPS - 2 + 0.6 ? inTruck * 2.2 + truck.position.x : 0),
      TOP + PH / 2 + (now < 0.3 ? (1 - drop) * 1.72 * (1 - drop * 0.4) : 0) + Math.sin(jump * Math.PI) * 0.75,
      0
    );
    parcel.rotation.z = now < 0.3 ? (1 - drop) * -0.55 : 0;
    parcel.rotation.y = Math.sin(jump * Math.PI) * 0.7;
    slats.offset.x = -(x / 0.6);

    stops.forEach((g, i) => {
      const u = now - i;
      // Machines stand up as the parcel gets near and fold down behind it, like a pop-up book.
      const up = smooth((u + 1.5) / 0.4) * (1 - smooth((u - 0.52) / 0.3));
      g.visible = up > 0.01;
      g.scale.y = Math.max(0.01, up);
      if (g.visible) work[i](i === STOPS - 1 ? clamp((u + 0.32) / 0.32) : clamp((u + 0.33) / 0.45), u, clock);
    });
    for (const { s, stop } of stamps) {
      const v = clamp((now - stop - 0.02) / 0.1);
      s.visible = v > 0;
      s.scale.setScalar(mix(2.1, 1, smooth(v)));
    }
    const b = now < 4.5 ? 0 : now > 5.5 ? 1 : (bow.userData.on ?? 0);
    bow.visible = b > 0.01;
    bow.scale.setScalar(Math.max(0.01, b));

    const dusk = smooth(1 - Math.abs(now - 8) / 0.55);
    if (Math.abs(dusk - night) > 0.002) {
      night = dusk;
      stage.sun.intensity = daylight.sun * (1 - night * 0.82);
      ambient.intensity = daylight.sky * (1 - night * 0.5);
      opts.onNight(night);
    }

    const last = smooth((now - (STOPS - 2) - 0.3) / 0.7);
    const cx = x + last * 2.4 + truck.position.x;
    camera.position.set(cx - 2.1 + eye.x * 0.9, 3.7 - eye.y * 0.5, far * (1 + last * 0.16));
    camera.lookAt(cx, 2.12, -0.4);
    stage.sun.position.set(cx - 3.4, 8, 6.5);
    stage.sun.target.position.set(cx, 0.6, 0);
  });

  return {
    ride: (v) => { to = clamp(v, 0, STOPS - 1); stage.poke(); },
    look: (x, y) => { eyeTo.x = x; eyeTo.y = y; stage.poke(); },
    over: (x, y) => !!stage.hit(x, y, [parcel]),
    tap: (x, y) => {
      if (!stage.hit(x, y, [parcel])) return false;
      if (jump <= 0) jump = 1;
      stage.poke();
      return true;
    },
    dispose: stage.dispose,
  };
}
