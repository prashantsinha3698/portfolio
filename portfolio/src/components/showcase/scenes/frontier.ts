import {
  BoxGeometry, CatmullRomCurve3, Color, EdgesGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, Object3D, OctahedronGeometry, TubeGeometry, Vector3,
} from "three";
import data from "@/data/frontier.json";
import { seeded } from "../random";
import { between, INK, label, mix, openStage, PAPER, pop, type StageBuilder } from "./runtime";

const RISK: [number, number] = [0.08, 0.24];
const RETURN: [number, number] = [-0.09, 0.15];
const X = 2.5;
const Y = 1.55;
const place = (risk: number, ret: number, z = 0) =>
  new Vector3(mix(-X, X, (risk - RISK[0]) / (RISK[1] - RISK[0])), mix(-Y, Y, (ret - RETURN[0]) / (RETURN[1] - RETURN[0])), z);

/** Splits money at random between the five funds, never more than half in one, and works out risk and return. */
function randomSplit(random: () => number) {
  for (;;) {
    const raw = data.tickers.map(() => (-Math.log(1 - random())) ** 1.7);
    const sum = raw.reduce((a, b) => a + b, 0);
    const w = raw.map((x) => x / sum);
    if (Math.max(...w) > data.maxWeight) continue;
    const ret = w.reduce((s, x, i) => s + x * data.assets[i].ret, 0);
    const variance = w.reduce((s, x, i) => s + w.reduce((r, y, j) => r + x * y * data.covariance[i][j], 0), 0);
    return { ret, risk: Math.sqrt(variance) };
  }
}

/** A block of cubes, each one way to split the same money, falls into a chart of risk and return. */
export const buildFrontier =
  (words: { risk: string; ret: string; best: string }): StageBuilder =>
  (host) =>
    openStage(host, async ({ scene, camera, wide, distance }) => {
      const side = host.clientWidth < 700 ? 9 : 11;
      const count = side ** 3;
      const random = seeded(7);
      const world = new Group();
      scene.add(world);

      const cubes = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), count);
      cubes.frustumCulled = false;
      world.add(cubes);
      const low = new Color(0x1f7f8c);
      const high = new Color(0xfff3d6);
      const gap = 2.3 / side;
      const all = Array.from({ length: count }, (_, i) => {
        const split = randomSplit(random);
        const sharpe = (split.ret - data.riskFree) / split.risk;
        return {
          from: new Vector3((i % side) - (side - 1) / 2, (Math.floor(i / side) % side) - (side - 1) / 2, Math.floor(i / side ** 2) - (side - 1) / 2).multiplyScalar(gap),
          to: place(split.risk, split.ret, (random() - 0.5) * 0.7),
          delay: random() * 0.35,
          spin: (random() - 0.5) * 7,
          color: low.clone().lerp(high, Math.min(1, Math.max(0, (sharpe + 0.9) / 1.5)) ** 1.2),
        };
      });

      const rail = new MeshBasicMaterial({ color: PAPER });
      const floor = new Mesh(new BoxGeometry(2 * X + 0.5, 0.025, 0.025), rail);
      floor.position.set(0, -Y - 0.25, 0);
      const wall = new Mesh(new BoxGeometry(0.025, 2 * Y + 0.5, 0.025), rail);
      wall.position.set(-X - 0.25, 0, 0);
      const [riskWord, returnWord, bestWord] = await Promise.all([label(words.risk, PAPER, 0.26), label(words.ret, PAPER, 0.26), label(words.best, INK, 0.2)]);
      riskWord.position.set(X - 0.5, -Y - 0.45, 0);
      returnWord.position.set(-X + 0.1, Y + 0.42, 0);
      world.add(floor, wall, riskWord, returnWord);
      /** The left end of the chart: the upright line, or its word where that reaches further. */
      const chartLeft = Math.min(wall.position.x, returnWord.position.x - (returnWord.geometry.parameters.width as number) / 2) - 0.15;

      const path = new CatmullRomCurve3(data.frontier.map((p) => place(p.risk, p.ret, 0.42)));
      const curve = new Mesh(new TubeGeometry(path, 160, 0.035, 8), new MeshBasicMaterial({ color: 0xff7a5c }));
      const curveSize = curve.geometry.index!.count;
      world.add(curve);

      const best = new Group();
      const gem = new OctahedronGeometry(0.17);
      best.add(new Mesh(gem, new MeshLambertMaterial({ color: 0xf2c230 })), new LineSegments(new EdgesGeometry(gem), new LineBasicMaterial({ color: INK })));
      best.position.copy(place(data.best.risk, data.best.ret, 0.5));
      world.add(best);
      const tag = new Group();
      const width = (bestWord.geometry.parameters.width as number) + 0.16;
      tag.add(new Mesh(new BoxGeometry(width, 0.27, 0.02), new MeshBasicMaterial({ color: 0xf2c230 })));
      bestWord.position.z = 0.02;
      tag.add(bestWord);
      tag.position.copy(best.position).add(new Vector3(0, 0.4, 0.1));
      world.add(tag);

      const dummy = new Object3D();
      const color = new Color();
      const dim = new Color(0x14606b);
      const look = new Vector3();

      return (t) => {
        const quiet = between(t, 1.8, 2.3) * 0.72;
        all.forEach((c, i) => {
          const k = between(t, 0.55 + c.delay, 1.0 + c.delay);
          dummy.position.lerpVectors(c.from, c.to, k);
          dummy.position.y += Math.sin(k * Math.PI) * 0.7;
          dummy.rotation.set(k * c.spin * (1 - k), k * c.spin * (1 - k), 0);
          dummy.scale.setScalar(mix(gap * 0.86, 0.066, k));
          dummy.updateMatrix();
          cubes.setMatrixAt(i, dummy.matrix);
          cubes.setColorAt(i, color.copy(c.color).lerp(dim, quiet));
        });
        cubes.instanceMatrix.needsUpdate = true;
        cubes.instanceColor!.needsUpdate = true;

        const axes = between(t, 0.8, 1.2);
        floor.scale.x = wall.scale.y = Math.max(0.001, axes);
        floor.visible = wall.visible = axes > 0.01;
        riskWord.visible = returnWord.visible = axes > 0.9;

        curve.geometry.setDrawRange(0, Math.floor((curveSize * between(t, 1.85, 2.6)) / 3) * 3);
        const found = pop(t, 2.8, 3.15);
        best.scale.setScalar(Math.max(0.001, found));
        best.rotation.y = t * 3;
        best.visible = tag.visible = found > 0.02;
        tag.scale.setScalar(Math.max(0.001, found));

        world.rotation.y = mix(mix(-0.75, -0.3, between(t, 0, 0.7)), wide() ? -0.12 : 0, between(t, 0.7, 1.3));
        world.rotation.x = mix(0.42, 0, between(t, 0.5, 1.2));
        world.updateMatrixWorld();

        const d = mix(distance(3.5, 3.4), distance(5.7, 4.3), between(t, 0.5, 1.1));
        const close = between(t, 2.75, 3.3);
        const target = tag.getWorldPosition(new Vector3());
        look.set(0, 0, 0).lerp(target, close * 0.75);
        const away = mix(d, distance(3.4, 2.6), close);
        if (!wide()) {
          // A narrow screen shows less of the chart up close, so the camera stays far enough left to keep the axis in view.
          const halfWidth = Math.tan((camera.fov * Math.PI) / 360) * away * camera.aspect;
          look.x += Math.min(0, chartLeft + halfWidth - look.x) * close;
        }
        camera.position.set(look.x, look.y, away);
        camera.lookAt(look);
      };
    });
