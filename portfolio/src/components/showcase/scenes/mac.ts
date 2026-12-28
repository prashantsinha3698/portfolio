import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Vector3 } from "three";
import { between, block, INK, loadPicture, mix, openStage, picture, pop, type StageBuilder } from "./runtime";

const W = 3.2; // the screen
const H = 2;
const RIM = 0.09;
const OPEN = -0.24;

/** A Mac opens, and the camera visits the four places ScoreDeck puts a score. */
const build: StageBuilder = (host) =>
  openStage(host, async ({ scene, camera, wide, distance }) => {
    const [desktop, six, icon] = await Promise.all(
      ["/projects/scoredeck/desktop.webp", "/projects/scoredeck/notch-six.webp", "/projects/scoredeck/icon.png"].map(loadPicture)
    );
    const mac = new Group();
    scene.add(mac);

    const base = block(W + 2 * RIM, 0.13, 2.3, 0xe8e1d7);
    mac.add(base);
    const shadow = new Mesh(new BoxGeometry(W + 2 * RIM, 0.01, 2.3), new MeshBasicMaterial({ color: 0x2a1a63 }));
    shadow.position.set(0.24, -0.08, 0.24);
    mac.add(shadow);
    const well = new Mesh(new BoxGeometry(3, 0.01, 1.08), new MeshBasicMaterial({ color: INK }));
    well.position.set(0, 0.066, -0.42);
    mac.add(well);
    const keys = new InstancedMesh(new BoxGeometry(0.178, 0.03, 0.168), new MeshLambertMaterial({ color: 0x3b3744 }), 14 * 5);
    for (let i = 0; i < 70; i++) keys.setMatrixAt(i, new Matrix4().makeTranslation(((i % 14) - 6.5) * 0.21, 0.08, -0.84 + Math.floor(i / 14) * 0.21));
    mac.add(keys);
    const pad = block(1.15, 0.012, 0.66, 0xf5f0e8);
    pad.position.set(0, 0.067, 0.68);
    mac.add(pad);

    const lid = new Group();
    lid.position.set(0, 0.075, -1.12);
    mac.add(lid);
    const shell = block(W + 2 * RIM, H + 2 * RIM, 0.07, INK, 0x4a4652);
    shell.position.set(0, H / 2 + RIM, -0.036);
    lid.add(shell);
    const back = block(W + 2 * RIM, H + 2 * RIM, 0.02, 0xe8e1d7);
    back.position.set(0, H / 2 + RIM, -0.08);
    lid.add(back);
    const badge = picture(0.56, 0.56, icon, true);
    badge.position.set(0, H / 2 + RIM, -0.092);
    badge.rotation.set(0, Math.PI, Math.PI);
    lid.add(badge);
    const screen = picture(W, H, desktop);
    screen.position.set(0, H / 2 + RIM, 0.002);
    lid.add(screen);

    // The notch card grows sideways out of the camera housing, as it does in the app.
    const card = picture(0.8625, 0.125, six, true);
    card.geometry.translate(0, -0.0625, 0);
    card.position.set(0, H + RIM, 0.006);
    lid.add(card);

    const at = (u: number, v: number) => lid.localToWorld(new Vector3((u - 0.5) * W, RIM + (1 - v) * H, 0));
    // Where to look (as a part of the screen), how much of it to show, and from how far to the side.
    const stops = [
      { u: 0.86, v: 0.085, w: 1.05, h: 0.5, side: -0.2 },
      { u: 0.5, v: 0.1, w: 1.25, h: 0.6, side: 0.12 },
      { u: 0.17, v: 0.69, w: 0.95, h: 0.95, side: 0.2 },
      { u: 0.61, v: 0.47, w: 2.45, h: 1.7, side: 0 },
    ];
    const look = new Vector3();

    return (t) => {
      lid.rotation.x = mix(Math.PI / 2 - 0.02, OPEN, between(t, 0.12, 0.72));
      mac.rotation.y = mix(wide() ? -0.5 : -0.35, 0, between(t, 0.1, 0.95));
      mac.updateMatrixWorld(true);

      const far = distance(3.9, 2.7);
      camera.position.set(0, mix(0.74, 0.34, between(t, 0.1, 0.8)) * far, mix(0.86, 0.98, between(t, 0.1, 0.8)) * far);
      look.set(0, mix(0.1, 0.92, between(t, 0.1, 0.7)), -0.35);
      const facing = new Vector3(0, 0, 1).applyQuaternion(lid.quaternion);
      stops.forEach((s, i) => {
        const k = between(t, i + 0.78, i + 1.22);
        if (!k) return;
        const target = at(s.u, s.v);
        const eye = facing.clone().add(new Vector3(s.side, 0, 0)).normalize().multiplyScalar(distance(s.w, s.h)).add(target);
        camera.position.lerp(eye, k);
        look.lerp(target, k);
      });
      camera.lookAt(look);

      const grow = pop(t, 2.0, 2.3) - between(t, 2.86, 3.02);
      card.visible = grow > 0.02;
      card.scale.set(mix(0.493, 1, grow), mix(0.64, 1, grow), 1);
    };
  });

export default build;
