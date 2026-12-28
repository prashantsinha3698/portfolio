import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Vector2, Vector3, type Material } from "three";
import { Body, Box, Cylinder, Quaternion, SAPBroadphase, Vec3, World, type Shape } from "cannon-es";
import { cap, clamp, createStage, pageFonts } from "./stage";

export interface DeskScene {
  /** The things of the chapters up to this one lie on the desk. -1 is an empty desk. `all` steps back to see everything. */
  show(active: number, all: boolean): void;
  dispose(): void;
}

interface Thing {
  group: Group;
  body: Body;
  spot: [x: number, z: number, turn: number];
  state: "away" | "waiting" | "here" | "leaving";
  timer: number;
}

const LINE = 0.032;
const INK = "#17151a";
const DESK = { w: 12, d: 7.4 };
const FALL = 7;

export async function buildDesk(host: HTMLElement, { onLost, onPick }: { onLost: () => void; onPick: (i: number) => void }): Promise<DeskScene> {
  const fonts = await pageFonts(host);
  const stage = createStage(host, { fov: 26, reach: 9, onLost });
  const { keep, scene, camera, poke, paint } = stage;
  stage.sun.position.set(-5, 12, 6);

  /* ---------- Drawing helpers ---------- */
  const at = <T extends Mesh | Group>(mesh: T, x: number, y: number, z: number) => { mesh.position.set(x, y, z); return mesh; };
  const block = (w: number, h: number, d: number, material: Material | Material[]) =>
    stage.drawn(keep(new BoxGeometry(w, h, d)), keep(new BoxGeometry(w + LINE * 2, h + LINE * 2, d + LINE * 2)), material);
  const slab = (w: number, h: number, d: number, r: number, material: Material | Material[]) =>
    stage.drawn(keep(cap(w, d, h, r, 0).translate(0, -h / 2, 0)), keep(cap(w + LINE * 2, d + LINE * 2, h + LINE * 2, r + LINE, 0).translate(0, -h / 2 - LINE, 0)), material);
  const tube = (top: number, foot: number, h: number, material: Material | Material[]) =>
    stage.drawn(keep(new CylinderGeometry(top, foot, h, 36)), keep(new CylinderGeometry(top + LINE, foot + LINE, h + LINE * 2, 36)), material);
  const print = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.textAlign = "center";
    g.textBaseline = "middle";
    draw(g, w, h);
    return keep(new MeshStandardMaterial({ map: stage.picture(c), roughness: 0.8 }));
  };
  const fill = (g: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = INK, font = fonts.display) => {
    g.fillStyle = color;
    g.font = `${font === fonts.mono ? 700 : 400} ${size}px ${font}`;
    g.fillText(text, x, y);
  };
  const join = (...parts: (Mesh | Group)[]) => { const g = new Group(); g.add(...parts); return g; };
  const boxShape = (w: number, h: number, d: number) => new Box(new Vec3(w / 2, h / 2, d / 2));

  /* ---------- The desk ---------- */
  const wood = print(1024, 640, (g, w, h) => {
    fill(g, "#ffffff", 0, 0, w, h);
    g.strokeStyle = "rgb(60 30 10 / 0.13)";
    g.lineWidth = 3;
    for (let y = 18; y < h; y += 27) {
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.008 + y) * 5);
      g.stroke();
    }
    fill(g, "rgb(60 30 10 / 0.3)", 0, h / 2 - 2, w, 4);
  });
  const edge = paint("#fff");
  const top = at(block(DESK.w, 0.42, DESK.d, [edge, edge, wood, edge, edge, edge]), 0, -0.21, 0);
  scene.add(top);
  for (const x of [-1, 1]) for (const z of [-1, 1]) scene.add(at(block(0.42, 5, 0.42, edge), x * (DESK.w / 2 - 0.5), -2.95, z * (DESK.d / 2 - 0.5)));
  const drawer = at(block(4.4, 0.75, 0.1, edge), 0, -0.86, DESK.d / 2 - 0.35);
  drawer.add(at(block(0.9, 0.13, 0.12, paint(INK)), 0, 0, 0.1));
  scene.add(drawer);
  stage.onTheme((dark) => {
    wood.color.set(dark ? "#8a5a3c" : "#e2a66f");
    edge.color.set(dark ? "#6f452c" : "#c98850");
  });

  /* ---------- One thing for every chapter ---------- */
  const black = paint(INK);
  const paper = paint("#f6ecd8");
  const steel = paint("#cfd4d9");
  const gold = paint("#ecb937");

  const circuit = () => {
    const chip = print(256, 256, (g) => {
      fill(g, "#25222b", 0, 0, 256, 256);
      write(g, "B.E.", 128, 96, 92, "#fff8ea");
      write(g, "2019", 128, 178, 70, "#ffd34d");
    });
    const board = print(512, 400, (g) => {
      fill(g, "#2e6b5b", 0, 0, 512, 400);
      g.strokeStyle = "#ffd34d";
      g.lineWidth = 9;
      for (const [x, y, u, v] of [[0, 70, 150, 130], [0, 200, 150, 200], [0, 330, 150, 270], [512, 70, 360, 130], [512, 200, 360, 200], [512, 330, 360, 270]]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo((x + u) / 2, y);
        g.lineTo(u, v);
        g.stroke();
      }
    });
    const green = paint("#2e6b5b");
    const g = join(
      at(block(2, 0.12, 1.56, [green, green, board, green, green, green]), 0, -0.13, 0),
      at(block(0.86, 0.24, 0.86, [black, black, chip, black, black, black]), 0.02, 0.05, 0),
      at(tube(0.11, 0.11, 0.3, paint("#8cc3d4")), 0.76, 0.08, -0.52),
      at(tube(0.11, 0.11, 0.3, paint("#ff6a45")), 0.76, 0.08, 0.52),
      ...[-0.45, 0, 0.45].map((z) => at(block(0.2, 0.08, 0.16, gold), -0.88, -0.05, z))
    );
    return { group: g, mass: 1.2, shapes: [[boxShape(2, 0.38, 1.56), new Vec3()]] as [Shape, Vec3][] };
  };

  const parcel = () => {
    const tape = print(400, 300, (g) => {
      fill(g, "#d6a470", 0, 0, 400, 300);
      fill(g, "#efd3a4", 0, 118, 400, 64);
      fill(g, "rgb(60 30 10 / 0.35)", 0, 149, 400, 3);
    });
    const front = print(480, 300, (g) => {
      fill(g, "#d6a470", 0, 0, 480, 300);
      fill(g, INK, 86, 62, 308, 176);
      fill(g, "#fffaf0", 92, 68, 296, 164);
      write(g, "TULIPWELL", 240, 114, 60);
      for (let x = 116, i = 0; x < 360; i++) { const w = [4, 9, 3, 6, 12, 5][i % 6]; fill(g, INK, x, 156, w, 52); x += w + [5, 4, 8][i % 3]; }
    });
    const side = paint("#d6a470");
    return { group: join(block(1.9, 1.2, 1.45, [side, side, tape, side, front, side])), mass: 1.4, shapes: [[boxShape(1.9, 1.2, 1.45), new Vec3()]] as [Shape, Vec3][] };
  };

  const shirt = () => {
    const cloth = paint("#ecb937");
    const body = slab(1.75, 0.34, 2.1, 0.16, cloth);
    const face = print(420, 504, (g) => {
      fill(g, "#ecb937", 0, 0, 420, 504);
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(210, 34, 92, 52, 0, 0, 7);
      g.fill();
      g.fillStyle = "#c98d12";
      g.beginPath();
      g.ellipse(210, 22, 76, 40, 0, 0, 7);
      g.fill();
      write(g, "OLDTOWN", 210, 236, 96, "#c0391e");
      write(g, "FUNK", 210, 330, 128, INK);
    });
    const art = new Mesh(keep(new PlaneGeometry(1.5, 1.85)), face);
    art.rotation.x = -Math.PI / 2;
    art.receiveShadow = true;
    return { group: join(body, at(art, 0, 0.176, 0)), mass: 0.8, shapes: [[boxShape(1.75, 0.34, 2.1), new Vec3()]] as [Shape, Vec3][] };
  };

  const laptop = () => {
    const keys = print(520, 340, (g) => {
      fill(g, "#cfd4d9", 0, 0, 520, 340);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) fill(g, INK, 30 + c * 42.4, 22 + r * 42, 36, 34);
      fill(g, "#aeb5bc", 180, 210, 160, 104);
    });
    const code = print(640, 400, (g) => {
      fill(g, "#1f1c26", 0, 0, 640, 400);
      g.textAlign = "left";
      const line = (text: string, x: number, row: number, color: string) => write(g, text, x, 62 + row * 56, 31, color, fonts.mono);
      line("trigger Orders on Opportunity", 28, 0, "#ff8a6b");
      line("  (after update) {", 28, 1, "#fff8ea");
      line("  if (isWon()) {", 28, 2, "#ffd34d");
      line("    Queue.add(job);", 28, 3, "#8dffbf");
      line("  }", 28, 4, "#ffd34d");
      line("}", 28, 5, "#fff8ea");
    });
    const lid = block(2.75, 1.75, 0.1, [steel, steel, steel, steel, code, steel]);
    const tilt = -0.28;
    const hinge = new Group();
    hinge.position.set(0, 0.07, -0.86);
    hinge.rotation.x = tilt;
    hinge.add(at(lid, 0, 0.88, 0));
    const turned = new Quaternion();
    turned.setFromAxisAngle(new Vec3(1, 0, 0), tilt);
    return {
      group: join(block(2.75, 0.15, 1.8, [steel, steel, keys, steel, steel, steel]), hinge),
      mass: 2.4,
      shapes: [[boxShape(2.75, 0.15, 1.8), new Vec3()], [boxShape(2.75, 1.75, 0.1), new Vec3(0, 0.07 + Math.cos(tilt) * 0.88, -0.86 + Math.sin(tilt) * 0.88), turned]] as [Shape, Vec3, Quaternion?][],
    };
  };

  const labels = () => {
    const round = print(1536, 220, (g) => {
      fill(g, "#fffaf0", 0, 0, 1536, 220);
      for (let i = 0; i < 6; i++) {
        const x = i * 256;
        fill(g, "#c98d12", x, 0, 5, 220);
        write(g, "<xml/>", x + 128, 66, 62, i % 2 ? "#5b45b0" : "#c0391e");
        for (let k = 0, u = x + 40; u < x + 216; k++) { const w = [4, 9, 3, 7][k % 4]; fill(g, INK, u, 116, w, 74); u += w + [5, 7][k % 2]; }
      }
    });
    const end = print(256, 256, (g) => {
      fill(g, "#fffaf0", 0, 0, 256, 256);
      g.strokeStyle = "rgb(60 30 10 / 0.28)";
      g.lineWidth = 2;
      for (let r = 62; r < 128; r += 9) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
      g.fillStyle = "#b98046";
      g.beginPath(); g.arc(128, 128, 56, 0, 7); g.fill();
      g.fillStyle = INK;
      g.beginPath(); g.arc(128, 128, 42, 0, 7); g.fill();
    });
    return { group: join(tube(0.86, 0.86, 0.8, [round, end, end])), mass: 1.1, shapes: [[new Cylinder(0.86, 0.86, 0.8, 14), new Vec3()]] as [Shape, Vec3][] };
  };

  const books = () => {
    const book = (w: number, h: number, d: number, color: string, title: string, ink: string) => {
      const cover = paint(color);
      const spine = print(640, Math.round((640 * h) / w), (g, cw, ch) => {
        fill(g, color, 0, 0, cw, ch);
        fill(g, ink, 26, 0, 8, ch);
        fill(g, ink, cw - 34, 0, 8, ch);
        write(g, title, cw / 2, ch / 2 + 3, ch * 0.72, ink);
      });
      return block(w, h, d, [paper, paper, cover, cover, spine, paper]);
    };
    const low = at(book(2.25, 0.42, 1.5, "#2e6b5b", "GOVERNANCE", "#fff8ea"), 0, -0.4, 0);
    const middle = at(book(2.1, 0.36, 1.42, "#c0391e", "ECONOMY", "#fff8ea"), 0.03, 0, 0);
    const high = at(book(2.15, 0.44, 1.4, "#5b45b0", "MODERN HISTORY", "#ffd34d"), -0.04, 0.41, 0);
    middle.rotation.y = 0.09;
    high.rotation.y = -0.07;
    return { group: join(low, middle, high), mass: 2, shapes: [[boxShape(2.2, 1.24, 1.45), new Vec3(0, 0.01, 0)]] as [Shape, Vec3][] };
  };

  const bottle = () => {
    const line = (grow: number) => [[0, -1.02 - grow], [0.4 + grow, -1.02 - grow], [0.43 + grow, -0.95], [0.43 + grow, -0.2], [0.39 + grow, -0.12], [0.43 + grow, -0.04], [0.43 + grow, 0.36], [0.33 + grow, 0.62], [0.17 + grow, 0.8], [0.17 + grow, 0.98 + grow], [0, 0.98 + grow]].map(([x, y]) => new Vector2(x, y));
    const plastic = stage.drawn(keep(new LatheGeometry(line(0), 30)), keep(new LatheGeometry(line(LINE), 30)), paint("#a9dcea"));
    const wrap = print(768, 150, (g) => {
      fill(g, "#fffaf0", 0, 0, 768, 150);
      for (let i = 0; i < 3; i++) write(g, "PET", 128 + i * 256, 80, 118, "#c0391e");
    });
    return {
      // The weight sits low, as if there were still some water in it.
      group: join(at(join(plastic, at(tube(0.45, 0.45, 0.46, [wrap, black, black]), 0, -0.56, 0), at(tube(0.2, 0.2, 0.2, paint("#ff6a45")), 0, 1.05, 0)), 0, 0.6, 0)),
      mass: 0.5,
      shapes: [[new Cylinder(0.43, 0.43, 1.6, 12), new Vec3(0, 0.38, 0)], [new Cylinder(0.2, 0.2, 0.55, 8), new Vec3(0, 1.46, 0)]] as [Shape, Vec3][],
    };
  };

  const cup = () => {
    const sleeve = print(768, 200, (g) => {
      fill(g, "#a8663a", 0, 0, 768, 200);
      for (let i = 0; i < 3; i++) {
        const x = 128 + i * 256;
        g.fillStyle = "#4a2a17";
        g.beginPath(); g.ellipse(x, 100, 42, 60, 0.5, 0, 7); g.fill();
        g.strokeStyle = "#a8663a";
        g.lineWidth = 9;
        g.beginPath(); g.moveTo(x + 24, 52); g.quadraticCurveTo(x - 24, 96, x + 4, 104); g.quadraticCurveTo(x + 24, 118, x - 24, 148); g.stroke();
      }
    });
    return {
      group: join(tube(0.52, 0.38, 1.2, paint("#fffaf0")), at(tube(0.505, 0.445, 0.52, [sleeve, black, black]), 0, 0.02, 0), at(tube(0.56, 0.56, 0.12, black), 0, 0.64, 0), at(tube(0.44, 0.5, 0.12, black), 0, 0.75, 0)),
      mass: 0.6,
      shapes: [[new Cylinder(0.53, 0.42, 1.4, 12), new Vec3(0, 0.1, 0)]] as [Shape, Vec3][],
    };
  };

  const candles = () => {
    const plate = print(720, 90, (g) => { fill(g, INK, 0, 0, 720, 90); write(g, "ONYXFLOW", 360, 49, 74, "#8dffbf"); });
    const up = paint("#2f9e6e");
    const down = paint("#d8452a");
    const sticks = [[0.5, 0.35, up], [0.62, 0.62, up], [0.5, 0.74, down], [0.78, 0.66, up], [0.4, 0.98, down]] as const;
    const parts = sticks.flatMap(([h, y, m], i) => {
      const x = -0.92 + i * 0.46;
      return [at(tube(0.03, 0.03, h + 0.5 + (i === 0 ? 0 : 0.1), black), x, y, 0), at(block(0.27, h, 0.27, m), x, y, 0), at(tube(0.03, 0.03, y, black), x, y / 2, 0)];
    });
    const g = join(at(block(2.5, 0.24, 0.8, [black, black, black, black, plate, black]), 0, 0, 0), ...parts);
    return { group: g, mass: 1.6, shapes: [[boxShape(2.5, 0.24, 0.8), new Vec3()], [boxShape(2.2, 1.2, 0.28), new Vec3(0, 0.72, 0)]] as [Shape, Vec3][] };
  };

  // ScoreDeck: a little flip scoreboard.
  const scoreboard = () => {
    const violet = paint("#5a3fc4");
    const front = print(560, 380, (g, w, h) => {
      fill(g, "#5a3fc4", 0, 0, w, h);
      write(g, "SCOREDECK", w / 2, 50, 58, "#fffaf0");
      for (const [x, t] of [[40, "2"], [300, "1"]] as const) {
        fill(g, INK, x, 96, 220, 250);
        fill(g, "#fffdf8", x + 8, 104, 204, 234);
        write(g, t, x + 110, 232, 250);
        fill(g, "#cfc6b4", x + 8, 217, 204, 7);
      }
      fill(g, "#ecb937", 271, 180, 18, 18);
      fill(g, "#ecb937", 271, 242, 18, 18);
    });
    const board = block(1.72, 1.17, 0.42, [violet, violet, violet, violet, front, violet]);
    return {
      group: join(at(board, 0, 0.1, 0), at(block(1.95, 0.18, 0.8, black), 0, -0.58, 0)),
      mass: 1.4,
      shapes: [[boxShape(1.72, 1.17, 0.42), new Vec3(0, 0.1, 0)], [boxShape(1.95, 0.18, 0.8), new Vec3(0, -0.58, 0)]] as [Shape, Vec3][],
    };
  };

  /* ---------- The laws of nature ---------- */
  const world = new World({ gravity: new Vec3(0, -26, 0), allowSleep: true });
  world.broadphase = new SAPBroadphase(world);
  world.defaultContactMaterial.friction = 0.45;
  world.defaultContactMaterial.restitution = 0.1;
  const table = new Body({ mass: 0, shape: boxShape(DESK.w, 1, DESK.d) });
  table.position.y = -0.5;
  world.addBody(table);

  const made: [{ group: Group; mass: number; shapes: [Shape, Vec3, Quaternion?][] }, Thing["spot"]][] = [
    [circuit(), [-1.75, 1.95, 0.22]],
    [parcel(), [-4, -1.75, 0.26]],
    [shirt(), [-4.35, 1.5, -0.16]],
    [laptop(), [0.1, -1.35, 0.06]],
    [labels(), [0.75, 1.75, 0.4]],
    [books(), [3.9, -1.9, -0.2]],
    [bottle(), [4.95, 0.35, -1.05]],
    [cup(), [2.55, 0.35, 0.8]],
    [candles(), [3.55, 2.45, -0.14]],
    [scoreboard(), [-2.1, -0.15, 0.12]],
  ];
  const things: Thing[] = made.map(([{ group, mass, shapes }, spot], i) => {
    const body = new Body({ mass, angularDamping: 0.5, linearDamping: 0.04, sleepSpeedLimit: 0.25, sleepTimeLimit: 0.35 });
    shapes.forEach(([shape, offset, turn]) => body.addShape(shape, offset, turn));
    group.userData.i = i;
    group.visible = false;
    scene.add(group);
    return { group, body, spot, state: "away", timer: 0 };
  });

  const drop = (t: Thing) => {
    const [x, z, turn] = t.spot;
    t.body.position.set(x, FALL, z);
    t.body.quaternion.setFromEuler(Math.random() * 0.08 - 0.04, turn, Math.random() * 0.08 - 0.04);
    t.body.velocity.set(0, -2, 0);
    t.body.angularVelocity.set(0, Math.random() * 0.6 - 0.3, 0);
    t.body.wakeUp();
    if (!world.bodies.includes(t.body)) world.addBody(t.body);
    t.state = "here";
    t.group.visible = true;
  };

  /* ---------- Taking things in the hand ---------- */
  const { canvas } = stage;
  canvas.style.touchAction = "pan-y";
  const air = new Mesh(keep(new PlaneGeometry(90, 90)), keep(new MeshBasicMaterial()));
  air.rotation.x = -Math.PI / 2;
  air.position.y = 1.9;
  air.visible = false; // Only there to find out where the hand is.
  air.updateMatrixWorld();
  let held: Thing | null = null;
  let hand = new Vec3();
  let from = { x: 0, y: 0, moved: false };

  const under = (e: PointerEvent) => {
    let found = stage.hit(e.clientX, e.clientY, things.filter((t) => t.state === "here").map((t) => t.group))?.object ?? null;
    while (found && found.userData.i === undefined) found = found.parent;
    return found ? things[found.userData.i as number] : null;
  };
  const reachTo = (e: PointerEvent) => {
    const spot = stage.hit(e.clientX, e.clientY, [air]);
    if (spot) hand = new Vec3(clamp(spot.x, -9, 9), 1.9, clamp(spot.z, -6, 6));
  };
  const down = (e: PointerEvent) => {
    held = under(e);
    if (!held) return;
    from = { x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!held) {
      if (e.pointerType === "mouse") canvas.style.cursor = under(e) ? "grab" : "";
      return;
    }
    if (!from.moved && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 7) return;
    from.moved = true;
    canvas.style.cursor = "grabbing";
    reachTo(e);
  };
  const up = () => {
    const t = held;
    held = null;
    canvas.style.cursor = "";
    if (!t) return;
    t.body.wakeUp();
    if (from.moved) return;
    t.body.velocity.set(0, 9, 0);
    t.body.angularVelocity.set(Math.random() * 3 - 1.5, Math.random() * 8 - 4, Math.random() * 3 - 1.5);
    onPick(things.indexOf(t));
  };
  const drops = () => { held = null; canvas.style.cursor = ""; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", drops);

  /* ---------- The camera ---------- */
  let size = { w: 1, h: 1 };
  let active = -1;
  let whole = true;
  const look = new Vector3(0, 0.2, 0);
  const goal = new Vector3();
  let far = 0;
  const view = () => {
    const spot = active >= 0 && !whole ? things[active].spot : null;
    const near = stage.small ? 0.86 : 0.5;
    goal.set(spot ? spot[0] * near : 0, spot ? 0.5 : 0.1, spot ? spot[1] * near : 0.2);
    const half = whole ? 6.7 : stage.small ? 3.1 : 4.7;
    const wide = Math.tan((camera.fov * Math.PI) / 360);
    return Math.max(half / (wide * (size.w / size.h)), (whole ? 4.6 : 3) / wide);
  };
  const aim = (k: number) => {
    const dist = view();
    const before = far;
    far += (dist - far) * k;
    const shift = look.distanceTo(goal);
    look.lerp(goal, k);
    camera.position.set(look.x, look.y + far * 0.62, look.z + far * 0.785);
    camera.lookAt(look);
    return Math.abs(far - before) > 0.002 || shift > 0.004;
  };
  stage.onSize((w, h) => { size = { w, h }; aim(1); });

  /* ---------- Every frame ---------- */
  stage.onTick((dt) => {
    let busy = aim(1 - Math.exp(-dt * 3.4));
    if (held && from.moved) {
      const { body } = held;
      body.wakeUp();
      body.velocity.set((hand.x - body.position.x) * 12, (hand.y - body.position.y) * 12, (hand.z - body.position.z) * 12);
      const speed = body.velocity.length();
      if (speed > 20) body.velocity.scale(20 / speed, body.velocity);
      body.angularVelocity.scale(0.9, body.angularVelocity);
    }
    let awake = false;
    for (const t of things) {
      if (t.state === "waiting" && (t.timer -= dt) <= 0) drop(t);
      if (t.state === "waiting") busy = true;
      if (t.state === "here" && t.body.sleepState !== Body.SLEEPING) awake = true;
      if (t.state === "leaving") {
        busy = true;
        t.timer += dt;
        t.group.position.y += t.timer * 38 * dt;
        t.group.rotation.y += dt * 2;
        if (t.group.position.y > 9) { t.state = "away"; t.group.visible = false; }
      }
    }
    if (awake) {
      world.step(1 / 60, dt, 3);
      for (const t of things) {
        if (t.state !== "here") continue;
        // Whatever is thrown off the desk comes back from above.
        if (t.body.position.y < -8 && held !== t) drop(t);
        const asleep = t.body.sleepState === Body.SLEEPING;
        const p = asleep ? t.body.position : t.body.interpolatedPosition;
        const q = asleep ? t.body.quaternion : t.body.interpolatedQuaternion;
        t.group.position.set(p.x, p.y, p.z);
        t.group.quaternion.set(q.x, q.y, q.z, q.w);
      }
    }
    if (busy || awake) poke(3);
  });

  return {
    show: (next, all) => {
      if (next === active && all === whole) return;
      active = next;
      whole = all || next < 0;
      let queue = 0;
      things.forEach((t, i) => {
        if (i <= next && (t.state === "away" || t.state === "leaving")) {
          t.state = "waiting";
          t.timer = queue++ * 0.14;
          t.group.visible = false;
        } else if (i > next && t.state === "waiting") {
          t.state = "away";
        } else if (i > next && t.state === "here") {
          if (held === t) held = null;
          world.removeBody(t.body);
          t.state = "leaving";
          t.timer = 0.12;
        }
      });
      // Taking one thing away may leave another one hanging in the air.
      things.forEach((t) => { if (t.state === "here") t.body.wakeUp(); });
      poke();
    },
    dispose: () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", drops);
      stage.dispose();
    },
  };
}
