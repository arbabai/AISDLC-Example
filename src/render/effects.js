// Short-lived shot effects driven by simulation events (FR-14): tracer lines and impact
// sparks. Objects are pooled so firing never allocates new geometry mid-match.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from "three";
import { EYE_HEIGHT } from "../game/constants.js";

const TRACER_POOL = 24;
const SPARK_POOL = 16;
const TRACER_LIFE = { player: 0.08, bot: 0.14 };
const COLORS = { player: 0x7df9ff, bot: 0xff8a3d };
const MUZZLE_HEIGHT = { player: EYE_HEIGHT - 0.22, bot: 1.05 };

export function createEffects(scene) {
  const tracers = Array.from({ length: TRACER_POOL }, () => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(6), 3));
    const material = new LineBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
    const line = new Line(geometry, material);
    line.visible = false;
    line.frustumCulled = false;
    scene.add(line);
    return { line, life: 0, maxLife: 1 };
  });

  const sparkGeometry = new SphereGeometry(0.07, 8, 6);
  const sparks = Array.from({ length: SPARK_POOL }, () => {
    const mesh = new Mesh(
      sparkGeometry,
      new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    );
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, life: 0 };
  });

  let nextTracer = 0;
  let nextSpark = 0;

  function addTracer(e) {
    const t = tracers[nextTracer];
    nextTracer = (nextTracer + 1) % TRACER_POOL;
    const pos = t.line.geometry.attributes.position;
    // Player tracers start at the weapon model: a little forward and to the right of the eye,
    // otherwise the line would run straight along the view and be invisible.
    let sx = e.from.x;
    let sz = e.from.z;
    if (e.by === "player") {
      const len = Math.hypot(e.to.x - e.from.x, e.to.z - e.from.z) || 1;
      const fx = (e.to.x - e.from.x) / len;
      const fz = (e.to.z - e.from.z) / len;
      sx += fx * 0.7 - fz * 0.26;
      sz += fz * 0.7 + fx * 0.26;
    }
    pos.setXYZ(0, sx, MUZZLE_HEIGHT[e.by], sz);
    pos.setXYZ(1, e.to.x, e.hit ? 1.1 : MUZZLE_HEIGHT[e.by] - 0.05, e.to.z);
    pos.needsUpdate = true;
    t.line.geometry.computeBoundingSphere();
    t.line.material.color.setHex(COLORS[e.by]);
    t.maxLife = TRACER_LIFE[e.by];
    t.life = t.maxLife;
    t.line.visible = true;
  }

  function addSpark(e) {
    const s = sparks[nextSpark];
    nextSpark = (nextSpark + 1) % SPARK_POOL;
    s.mesh.position.set(e.to.x, e.hit ? 1.1 : MUZZLE_HEIGHT[e.by] - 0.05, e.to.z);
    s.mesh.material.color.setHex(e.hit ? 0xffffff : COLORS[e.by]);
    s.life = 0.15;
    s.mesh.visible = true;
  }

  return {
    onEvent(e) {
      if (e.type !== "shot") return;
      addTracer(e);
      addSpark(e);
    },

    update(dt) {
      for (const t of tracers) {
        if (!t.line.visible) continue;
        t.life -= dt;
        if (t.life <= 0) t.line.visible = false;
        else t.line.material.opacity = t.life / t.maxLife;
      }
      for (const s of sparks) {
        if (!s.mesh.visible) continue;
        s.life -= dt;
        if (s.life <= 0) {
          s.mesh.visible = false;
          continue;
        }
        const k = s.life / 0.15;
        s.mesh.material.opacity = k;
        s.mesh.scale.setScalar(1 + (1 - k) * 2.5);
      }
    },
  };
}
