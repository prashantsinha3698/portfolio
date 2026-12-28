import { Group, Mesh, MeshLambertMaterial, BoxGeometry, Vector3 } from "three";
import { between, block, mix, openStage, PAPER, pop, type StageBuilder } from "./runtime";

const W = 3.3;
const D = 2.3;
const T = 0.36;
const LIFT = 1.75;
const ONYX = 0x1d1b22;
const RED = 0xff5e3d;
const YELLOW = 0xf2c230;
const GREEN = 0x3d8b77;

/** What sits on each layer, from market data at the top to the order book at the bottom. */
const parts: ((plate: Group) => void)[] = [
  // Market data: candles
  (p) =>
    [0.3, 0.52, 0.4, 0.66, 0.5, 0.78, 0.62, 0.92].forEach((h, i) => {
      const c = block(0.2, h * 0.8, 0.2, i % 3 === 2 ? RED : PAPER);
      c.position.set(-1.22 + i * 0.35, (h * 0.8) / 2, 0.3 - (i % 2) * 0.12);
      p.add(c);
    }),
  // Indicators: finished candles kept in memory, and the one still open
  (p) => {
    for (let i = 0; i < 24; i++) {
      const open = i === 23;
      const c = block(0.3, open ? 0.34 : 0.16, 0.3, open ? RED : i % 5 === 1 ? 0xbdb4a6 : PAPER);
      c.position.set(-1.1 + (i % 6) * 0.44, open ? 0.17 : 0.08, -0.66 + Math.floor(i / 6) * 0.44);
      p.add(c);
    }
  },
  // Strategies: plug-ins, one of them switched on
  (p) =>
    [GREEN, RED, PAPER, PAPER].forEach((color, i) => {
      const h = i === 1 ? 0.5 : 0.3;
      const socket = block(0.62, 0.05, 1.3, 0x35313d, 0x6a6474);
      socket.position.set(-1.14 + i * 0.76, 0.025, 0);
      const c = block(0.48, h, 1.1, color);
      c.position.set(-1.14 + i * 0.76, h / 2 + 0.05, 0);
      p.add(socket, c);
    }),
  // Risk check: a gate
  (p) => {
    for (const x of [-0.85, 0.85]) {
      const post = block(0.26, 0.6, 0.26, PAPER);
      post.position.set(x, 0.3, 0);
      p.add(post);
    }
    const beam = block(1.96, 0.2, 0.3, RED);
    beam.position.set(0, 0.7, 0);
    p.add(beam);
  },
  // Orders and records: a ledger with one new line
  (p) => {
    for (let i = 0; i < 4; i++) {
      const sheet = block(1.9, 0.07, 1.4, i === 3 ? PAPER : 0xd8cfc1);
      sheet.position.set(-0.3 + i * 0.05, 0.035 + i * 0.09, 0);
      p.add(sheet);
    }
    for (let i = 0; i < 4; i++) {
      const line = new Mesh(new BoxGeometry(i === 3 ? 1.1 : 1.4, 0.012, 0.07), new MeshLambertMaterial({ color: i === 3 ? RED : ONYX }));
      line.position.set(i === 3 ? -0.3 : -0.15, 0.345, -0.4 + i * 0.26);
      p.add(line);
    }
  },
];

/** Where the signal lands: the newest candle, the open one, the strategy in use, under the gate, the new line. */
const REST = [new Vector3(1.23, 0.736, 0.18), new Vector3(1.1, 0.34, 0.66), new Vector3(-0.38, 0.55, 0), new Vector3(0, 0.05, 0), new Vector3(0.55, 0.345, 0.38)];

/** A block of onyx whose layers lift off one at a time, while a signal drops through them. */
const build: StageBuilder = (host) =>
  openStage(host, ({ scene, camera, wide, distance }) => {
    const stack = new Group();
    scene.add(stack);

    const plates = parts.map((add) => {
      const plate = new Group();
      const slab = block(W, T, D, ONYX, 0x8d8678);
      slab.position.y = -T / 2;
      const top = new Group();
      add(top);
      plate.add(slab, top);
      stack.add(plate);
      return { plate, top };
    });
    const cover = block(W, T, D, ONYX, 0x8d8678);
    stack.add(cover);
    const shadow = new Mesh(new BoxGeometry(W, 0.01, D), new MeshLambertMaterial({ color: 0x8f2a14 }));
    shadow.position.set(0.26, -5 * T - 0.01, 0.26);
    stack.add(shadow);
    const signal = block(0.26, 0.26, 0.26, YELLOW);
    stack.add(signal);

    const look = new Vector3();
    return (t) => {
      // `open` counts the layers uncovered so far: 1 means the lid is off and market data is showing.
      let height = 0;
      plates.forEach(({ plate, top }, i) => {
        // Everything above the layer being shown has lifted away.
        let lift = 0;
        for (let k = i + 1; k < plates.length; k++) lift += between(t, k + 0.72, k + 1.2) * LIFT;
        plate.position.set(0, -i * T + lift, 0);
        const shown = pop(t, i + 0.86, i + 1.24);
        top.scale.setScalar(Math.max(0.001, shown));
        top.visible = shown > 0.01;
        height = mix(height, -i * T, between(t, i + 0.72, i + 1.2));
      });
      let coverLift = 0;
      for (let k = 0; k < plates.length; k++) coverLift += between(t, k + 0.72, k + 1.2) * LIFT;
      cover.position.y = T / 2 + coverLift;

      stack.rotation.y = mix(-0.62, wide() ? 0.42 : 0.3, t / (plates.length + 1));

      // The signal waits above the block, then lands on each layer as it opens.
      const landed = between(t, 0.8, 1.25);
      signal.visible = landed > 0.01;
      signal.position.set(REST[0].x, 2.2, REST[0].z);
      REST.forEach((spot, i) => {
        look.copy(spot);
        look.y += 0.13 - i * T;
        signal.position.lerp(look, between(t, i + 0.95, i + 1.3));
      });
      signal.rotation.y = t * 2.4;

      const d = distance(4.7, 3.3);
      look.set(0, mix(-2.1 * T, height + mix(0, 0.45, between(t, 1, 5)), between(t, 0.6, 1.2)), 0);
      camera.position.set(0, look.y + d * 0.5, d * 0.87);
      camera.lookAt(look);
    };
  });

export default build;
