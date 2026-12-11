// The 3D view (FR-2). It only reads the match state; it never changes game rules (ADR-0002).
// The visual style is neon on dark (NFR-8): emissive edges, a grid floor, one shadow-casting
// light, and a glowing orange bot that stands out from the blue scenery.

import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Fog,
  GridHelper,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { BOT, EYE_HEIGHT } from "../game/constants.js";
import { normalizeAngle } from "../game/geometry.js";
import { createFlashLimiter } from "../ui/flash-limit.js";

const COLORS = {
  background: 0x070b18,
  floor: 0x151f3d,
  wall: 0x2a3866,
  cover: [0x34488a, 0x3b3f8f],
  edgeWall: 0xff4fd8,
  edgeCover: 0x38e1ff,
  bot: 0xff7a1a,
  pickup: 0x4dff9a,
};

/** True if the browser can create a WebGL context (FR-18). */
export function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function buildArena(scene, arena) {
  const size = arena.halfSize * 2;
  const floor = new Mesh(
    new PlaneGeometry(size, size),
    new MeshStandardMaterial({ color: COLORS.floor, roughness: 0.85, metalness: 0.15 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new GridHelper(size, size / 2, 0x3a8cff, 0x2a4a8f);
  grid.position.y = 0.01;
  grid.material.transparent = true;
  grid.material.opacity = 0.6;
  grid.material.toneMapped = false;
  scene.add(grid);

  arena.boxes.forEach((box, i) => {
    const sx = box.maxX - box.minX;
    const sz = box.maxZ - box.minZ;
    const isWall = box.kind === "wall";
    const geometry = new BoxGeometry(sx, box.height, sz);
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({
        color: isWall ? COLORS.wall : COLORS.cover[i % 2],
        emissive: isWall ? 0x0c0f24 : 0x0a1430,
        roughness: 0.55,
        metalness: 0.2,
      }),
    );
    mesh.position.set((box.minX + box.maxX) / 2, box.height / 2, (box.minZ + box.maxZ) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const edges = new LineSegments(
      new EdgesGeometry(geometry),
      new LineBasicMaterial({ color: isWall ? COLORS.edgeWall : COLORS.edgeCover, toneMapped: false }),
    );
    mesh.add(edges);
    scene.add(mesh);

    // A glowing strip along the foot of every block gives the arena its neon outline.
    const strip = new Mesh(
      new BoxGeometry(sx + 0.04, 0.08, sz + 0.04),
      new MeshBasicMaterial({ color: isWall ? COLORS.edgeWall : COLORS.edgeCover, toneMapped: false }),
    );
    strip.position.set(mesh.position.x, 0.04, mesh.position.z);
    scene.add(strip);
  });
}

function buildBot() {
  const group = new Group();
  const bodyMaterial = new MeshStandardMaterial({
    color: COLORS.bot,
    emissive: 0x5a1d00,
    roughness: 0.35,
    metalness: 0.4,
  });
  // Sized from BOT.height so the drawn bot is never taller than the cover test assumes (AC-32):
  // 0.05 m clearance below, 0.05 m of hover bob above, capsule radius 0.5 m.
  const BODY_RADIUS = 0.5;
  const BODY_LENGTH = BOT.height - 2 * BODY_RADIUS - 0.1;
  const body = new Mesh(new CapsuleGeometry(BODY_RADIUS, BODY_LENGTH, 6, 16), bodyMaterial);
  body.position.y = 0.05 + BODY_RADIUS + BODY_LENGTH / 2;
  body.castShadow = true;
  group.add(body);

  // The visor faces the bot's forward direction (-Z), so players can see where it looks.
  const visor = new Mesh(
    new BoxGeometry(0.62, 0.16, 0.2),
    new MeshBasicMaterial({ color: 0xfff1a8, toneMapped: false }),
  );
  visor.position.set(0, 1.42, -0.42);
  group.add(visor);

  const gun = new Mesh(
    new BoxGeometry(0.14, 0.14, 0.75),
    new MeshStandardMaterial({ color: 0x2a2f3d, metalness: 0.6, roughness: 0.4 }),
  );
  gun.position.set(0.48, 1.05, -0.35);
  group.add(gun);

  const ring = new Mesh(
    new TorusGeometry(0.7, 0.05, 8, 40),
    new MeshBasicMaterial({ color: 0xff9a3c, toneMapped: false }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.12;
  group.add(ring);

  const glow = new PointLight(0xff7a1a, 6, 6, 2);
  glow.position.y = 1.2;
  group.add(glow);

  // Muzzle flash at the tip of the bot's gun (FR-14: a flash when anyone fires).
  const flash = new Mesh(
    new OctahedronGeometry(0.16),
    new MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.95, toneMapped: false }),
  );
  flash.position.set(0.48, 1.05, -0.8);
  flash.visible = false;
  group.add(flash);

  return { group, body, bodyMaterial, ring, flash };
}

function buildPickup() {
  const group = new Group();
  const crystal = new Mesh(
    new OctahedronGeometry(0.38),
    new MeshStandardMaterial({ color: COLORS.pickup, emissive: 0x0f7a3d, roughness: 0.25, metalness: 0.2 }),
  );
  crystal.position.y = 0.9;
  group.add(crystal);
  const base = new Mesh(
    new TorusGeometry(0.6, 0.04, 8, 32),
    new MeshBasicMaterial({ color: COLORS.pickup, toneMapped: false }),
  );
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.06;
  group.add(base);
  return { group, crystal };
}

function buildWeapon() {
  const group = new Group();
  const dark = new MeshStandardMaterial({ color: 0x55607e, emissive: 0x0d1222, metalness: 0.5, roughness: 0.4 });
  const body = new Mesh(new BoxGeometry(0.11, 0.13, 0.55), dark);
  group.add(body);
  const barrel = new Mesh(new CylinderGeometry(0.025, 0.025, 0.3, 10), dark);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, -0.4);
  group.add(barrel);
  const accent = new Mesh(
    new BoxGeometry(0.03, 0.02, 0.4),
    new MeshBasicMaterial({ color: COLORS.edgeCover, toneMapped: false }),
  );
  accent.position.set(0, 0.075, -0.02);
  group.add(accent);
  const flash = new Mesh(
    new OctahedronGeometry(0.09),
    new MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.95, toneMapped: false }),
  );
  flash.position.set(0, 0.02, -0.6);
  flash.visible = false;
  group.add(flash);
  const flashLight = new PointLight(0xffc46b, 0, 7, 2);
  flashLight.position.copy(flash.position);
  group.add(flashLight);
  group.scale.setScalar(0.45);
  group.position.set(0.2, -0.17, -0.36);
  return { group, flash, flashLight, rest: group.position.clone() };
}

const lerp = (a, b, t) => a + (b - a) * t;
const lerpAngle = (a, b, t) => a + normalizeAngle(b - a) * t;

/**
 * Creates the renderer and scene. Throws if WebGL cannot be initialised; the caller
 * shows the "3D not available" message (FR-18).
 */
export function createView(container, arena) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(COLORS.background);
  scene.fog = new Fog(COLORS.background, 22, 62);

  const camera = new PerspectiveCamera(75, 1, 0.05, 120);
  camera.rotation.order = "YXZ";
  scene.add(camera);

  scene.add(new HemisphereLight(0xa8c4ff, 0x2a1640, 2.2));
  const sun = new DirectionalLight(0xdfe9ff, 2.4);
  sun.position.set(14, 26, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  buildArena(scene, arena);
  const bot = buildBot();
  scene.add(bot.group);
  const pickups = arena.pickupSpots.map(() => {
    const p = buildPickup();
    scene.add(p.group);
    return p;
  });
  const weapon = buildWeapon();
  camera.add(weapon.group);

  let botFlash = 0;
  let botMuzzle = 0;
  let muzzle = 0;
  let recoil = 0;
  let bobPhase = 0;
  // Flashing effects are limited to 3 per second each (NFR-5); recoil and tracers still
  // show every shot, so feedback stays continuous without strobing.
  const limit = {
    muzzle: createFlashLimiter(),
    botMuzzle: createFlashLimiter(),
    botHit: createFlashLimiter(),
  };

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  return {
    renderer,
    scene,
    camera,

    /** React to simulation events with visual feedback (FR-14). `time` is the match time in seconds. */
    onEvent(e, time) {
      if (e.type === "shot" && e.by === "player") {
        recoil = 1;
        if (limit.muzzle.allow(time)) muzzle = 0.06;
      } else if (e.type === "shot" && e.by === "bot") {
        if (limit.botMuzzle.allow(time)) botMuzzle = 0.07;
      } else if (e.type === "hit" && e.target === "bot") {
        if (limit.botHit.allow(time)) botFlash = 0.12;
      }
    },

    /** Advances the walking bob by the distance moved in one simulation step (not per frame). */
    addStride(distance) {
      bobPhase += distance * 2.2;
    },

    setShadows(enabled) {
      renderer.shadowMap.enabled = enabled;
      sun.castShadow = enabled;
      scene.traverse((o) => {
        if (o.material) o.material.needsUpdate = true;
      });
    },

    /**
     * Draws a frame. `prev` is the pose before the last simulation step and `alpha` how far
     * real time has moved towards the next step, so motion stays smooth on any refresh rate.
     */
    render(match, prev, alpha, dt, time) {
      const { player, bot: b } = match;
      const px = lerp(prev.px, player.x, alpha);
      const pz = lerp(prev.pz, player.z, alpha);
      camera.position.set(px, EYE_HEIGHT + Math.sin(bobPhase) * 0.035, pz);
      camera.rotation.y = lerpAngle(prev.pyaw, player.yaw, alpha);

      bot.group.position.set(lerp(prev.bx, b.x, alpha), 0, lerp(prev.bz, b.z, alpha));
      bot.group.rotation.y = lerpAngle(prev.byaw, b.yaw, alpha);
      const defeated = match.phase === "won";
      bot.group.rotation.z = defeated ? Math.min(Math.PI / 2, (bot.group.rotation.z || 0) + dt * 4) : 0;
      bot.body.position.y = 0.05 + 0.5 + (BOT.height - 1.1) / 2 + (defeated ? 0 : Math.sin(time * 3) * 0.05);
      bot.ring.rotation.z = time * 2;
      botFlash = Math.max(0, botFlash - dt);
      bot.bodyMaterial.emissive.setHex(botFlash > 0 ? 0xffffff : 0x5a1d00);
      bot.bodyMaterial.emissiveIntensity = botFlash > 0 ? 0.9 : 1;
      botMuzzle = Math.max(0, botMuzzle - dt);
      bot.flash.visible = botMuzzle > 0;
      bot.flash.rotation.z = time * 40;

      match.pickups.forEach((p, i) => {
        const view = pickups[i];
        view.group.visible = p.active;
        view.group.position.set(p.x, 0, p.z);
        view.crystal.rotation.y = time * 1.8;
        view.crystal.position.y = 0.9 + Math.sin(time * 2.5 + i) * 0.12;
      });

      muzzle = Math.max(0, muzzle - dt);
      weapon.flash.visible = muzzle > 0;
      weapon.flash.rotation.z = time * 40;
      weapon.flashLight.intensity = muzzle > 0 ? 8 : 0;
      recoil = Math.max(0, recoil - dt * 9);
      weapon.group.position.set(
        weapon.rest.x,
        weapon.rest.y + Math.abs(Math.sin(bobPhase)) * 0.012,
        weapon.rest.z + recoil * 0.07,
      );
      weapon.group.rotation.x = recoil * 0.12;

      renderer.render(scene, camera);
    },
  };
}
