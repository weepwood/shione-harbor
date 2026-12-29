import { tour } from './tour.js';
import { accents } from './finishing.js';
import { weather } from './weather.js';
import { creatures, lead, kitten } from './life.js';
import { props } from './objects.js';
import { village } from './village.js';
import { fleet, ships } from './boats.js';
import { T, V, PI, scene, town, actors, bake, smooth, min, max } from './art.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { camera, renderer, draw, resize, prepareMirrors } from './render.js';
import { land } from './quay.js';
import { water } from './sea.js';
land();
water();
fleet();
village();
props();
creatures();
weather();
accents();
bake(town);
prepareMirrors();
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.085;
controls.minDistance = 0.54;
controls.maxDistance = 85;
controls.maxPolarAngle = PI * 0.61;
controls.zoomToCursor = true;
controls.target.set(0, 1, 0);
function home() {
  const K = Math.max(1, 1.406 / camera.aspect);
  camera.position.set(24 * K, 18.7 * K, 34 * K);
  controls.target.set(-0.965, -1.747, 0);
  controls.update();
}
resize();
home();
let preview = false,
  playTime = 0,
  exportTime = 0,
  flight = null,
  time = 0,
  last = performance.now(),
  active = false,
  fps = 30,
  saved = null;
// An optional close-up links straight into normal orbit mode. Keep the user's
// viewing angle and distance while the cat walks, without driving the export camera.
let trackCat = false;
const minTarget = V(-12, -2.65, -12),
  maxTarget = V(12, 9, 12);
const anchor = V(),
  followDelta = V();
function closeup(id) {
  if (active) return;
  const views = {
    cat: [13.38, [-6.162, 1.591, 12.109], [-6.3, 1.407, 10.36]],
    gull: [5.47, [-2.434, 2.64, 6.171], [-5.05, 2.067, 4.97]],
    fish: [33.92, [4.83, -1.137, 13.28], [3.72, -1.239, 10.39]],
  };
  if (!Object.hasOwn(views, id)) return;
  const [start, eye, aim] = views[id];
  time = start;
  last = performance.now();
  flight = null;
  trackCat = id === 'cat';
  anchor.set(-6.346, 1.201, 10.217);
  camera.position.set(...eye);
  controls.target.set(...aim);
  controls.update();
}
closeup(new URLSearchParams(location.search).get('animal'));
function render(t) {
  for (const f of actors) f(t, active);
  if (!active && trackCat) {
    const q = t % 60;
    const rise =
      smooth(16.136, 17.393, q) * (1 - smooth(22.83, 23.784, q)) * (1 - 0.57 * smooth(21.347, 22.033, q));
    followDelta.set(kitten.x, 1.201 + 0.147 * rise, kitten.z + 0.334 * rise);
    followDelta.sub(anchor);
    anchor.add(followDelta);
    controls.target.add(followDelta);
    camera.position.add(followDelta);
    if (controls.getDistance() > 5.1) trackCat = false;
  }
  if (active && t >= 5.5 && t < 10.5)
    camera.lookAt(lead.clone().add(V(0, 0.178 * smooth(8.52, 8.931, t) * (1 - smooth(9.54, 10.21, t)), 0)));
  if (active && t >= 14.4 && t < 19.47)
    camera.lookAt(
      kitten
        .clone()
        .add(V(0.026, -0.009 - 0.098 * smooth(16.54, 17.41, t) + 0.03 * smooth(17.81, 18.3, t), 0.159)),
    );
  draw(t);
}
function realtime(now) {
  requestAnimationFrame(realtime);
  if (active) {
    if (preview) {
      playTime += Math.min(0.08, Math.max(0, (now - last) / 1000));
      last = now;
      if (playTime >= 60) {
        window.videoExport.end();
        return;
      }
      tour(playTime);
      camera.updateProjectionMatrix();
      render(playTime);
    }
    return;
  }
  time += Math.min(0.066, Math.max(0, (now - last) / 1000));
  last = now;
  if (flight) {
    const k = smooth(0, flight.duration, now - flight.start);
    camera.position.lerpVectors(flight.eye, flight.to, k);
    camera.position.y += flight.lift * 4 * k * (1 - k);
    controls.target.lerpVectors(flight.origin, flight.point, k);
    if (k === 1) flight = null;
  }
  controls.target.clamp(minTarget, maxTarget);
  controls.update();
  render(time);
}
window.videoExport = {
  runs: ['tour'],
  async begin(id, opt = {}) {
    if (id !== 'tour') throw new Error('Unknown run');
    const rate = Number(opt.fps ?? 60);
    const frames = Math.round(60 * rate);
    if (frames < 1 || !Number.isSafeInteger(frames)) throw new Error('Invalid fps');
    fps = rate;
    if (!active) saved = [camera.position.clone(), controls.target.clone(), camera.fov];
    preview = false;
    flight = null;
    active = true;
    controls.enabled = false;
    resize(true);
    await this.frame(0);
    return { frames };
  },
  async frame(i) {
    if (!active || !Number.isInteger(i) || i < 0 || i >= Math.round(60 * fps))
      throw new RangeError('Frame out of range');
    let t = i / fps;
    exportTime = t;
    tour(t);
    camera.updateProjectionMatrix();
    render(t);
    renderer.getContext().finish();
  },
  end() {
    if (!active) return;
    preview = false;
    active = false;
    camera.position.copy(saved[0]);
    controls.target.copy(saved[1]);
    camera.fov = saved[2];
    resize();
    controls.enabled = true;
    controls.update();
    last = performance.now();
    render(time);
  },
};
window.addEventListener('resize', () => {
  resize(active);
  if (!active && controls.getDistance() > 32) {
    trackCat = false;
    home();
  } else if (active && !preview) {
    tour(exportTime);
    camera.updateProjectionMatrix();
    render(exportTime);
  }
});
requestAnimationFrame(realtime);

// Contextual inspection. Double click focuses the actual surface, including underwater props.
const ray = new T.Raycaster(),
  mouse = new T.Vector2();
function focus(point, to, duration = 825) {
  trackCat = false;
  flight = {
    start: performance.now(),
    duration,
    point,
    to,
    eye: camera.position.clone(),
    origin: controls.target.clone(),
    lift: camera.position.distanceTo(to) > 14 && camera.position.y < 9 && to.y > 0 ? 6 : 0,
  };
}
function reset() {
  if (active) return;
  const K = Math.max(1, 1.406 / camera.aspect);
  focus(V(-0.965, -1.747, 0), V(24 * K, 18.7 * K, 34 * K));
}
renderer.domElement.addEventListener('dblclick', (event) => {
  if (active) return;
  mouse.set((event.clientX * 2) / innerWidth - 1, 1 - (event.clientY * 2) / innerHeight);
  ray.setFromCamera(mouse, camera);
  const hit = ray
    .intersectObjects(scene.children, true)
    .find((h) => h.object.isMesh && !h.object.material.transparent);
  if (!hit) {
    reset();
    return;
  }
  if (!event.shiftKey && controls.getDistance() <= 4.55) {
    const boat = ships.slice(0, 3).find((b) => b.getObjectById(hit.object.id));
    if (boat) {
      const local = boat.worldToLocal(camera.position.clone());
      if (Math.abs(local.z) < 2.03 && Math.abs(local.x) < 2.61 && local.y < 2.59) {
        if (local.z < -0.14)
          focus(boat.localToWorld(V(-0.018, 1.421, -0.513)), boat.localToWorld(V(0.49, 1.565, 0.61)), 910);
        else focus(boat.localToWorld(V(0.01, 1.256, 0.066)), boat.localToWorld(V(1.328, 1.485, -0.929)), 910);
        return;
      }
    }
  }
  // From the overview, aim through each opening. A second click zooms freely.
  if (controls.getDistance() > 9 && !event.shiftKey) {
    const { x, y, z } = hit.point;
    if (x < -3.572 && z < -6.132 && y > 2.37) {
      focus(V(-6.586, 4.21, -8.702), V(-0.405, 6.715, -1.05), 1340);
      return;
    }
    if (x < -7.69 && y > 1.29 && z > -1.45 && z < 4.62) {
      focus(V(-9.597, 2.472, 1.668), V(-4.035, 2.637, 1.688), 1220);
      return;
    }
    if (x < -7.71 && y > 1.27 && z < -1.52 && z > -5.346) {
      focus(V(-9.523, 2.435, -3.444), V(-5.82, 2.41, -3.592), 1180);
      return;
    }
    if (x < -5.16 && x > -8.92 && z > 8.978 && z < 10.644 && y > 1.205) {
      focus(V(-6.257, 1.451, 10.393), V(-6.164, 1.618, 12.313), 1280);
      return;
    }
    const boat = ships.slice(0, 3).find((b) => b.getObjectById(hit.object.id));
    if (boat) {
      focus(boat.localToWorld(V(0.012, 1.212, 0.065)), boat.localToWorld(V(1.461, 1.476, -1.056)), 1170);
      return;
    }
    if (y < -0.08 && x > -4.56) {
      if (x > 9.35 && z < 9.72) focus(V(10.57, -1.19, z), V(16, -1.05, z + 1.095), 1160);
      else focus(V(4.11, -1.231, 10.71), V(5.171, -1.176, 16.282), 1160);
      return;
    }
  }
  const d = min(7.8, max(1.33, controls.getDistance() * 0.327)),
    to = hit.point.clone().addScaledVector(ray.ray.direction, -d);
  if (hit.point.y < 0 && to.y > 0.1) to.y = -0.571;
  if (hit.point.y > 0) to.y = max(to.y, hit.point.y + 0.118);
  focus(hit.point, to);
});
controls.addEventListener('start', () => (flight = null));
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (preview) {
      window.videoExport.end();
      return;
    }
    if (active) return;
    saved = [camera.position.clone(), controls.target.clone(), camera.fov];
    controls.enabled = false;
    active = preview = true;
    flight = null;
    playTime = 0;
    last = performance.now();
    return;
  }
  if (e.key === 'Escape' || e.key === 'Home' || e.key.toLowerCase() === 'r') {
    if (preview) window.videoExport.end();
    else reset();
  }
});
renderer.domElement.addEventListener(
  'pointerdown',
  () => {
    if (preview) window.videoExport.end();
  },
  true,
);
