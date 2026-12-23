// Offline particle pass, in screen coordinates with depth towards the camera.
// Output is a 6 x 12 atlas, 1680 x 2304 RGBA, 60 samples per second.
import { writeFileSync } from "node:fs";

const width = 280,
  height = 192,
  columns = 6,
  frames = 72;
const atlas = Buffer.alloc(width * height * frames * 4);
const light = new Float32Array(width * height * 3);
const honey = [1, 0.41, 0.055],
  ivory = [1, 0.78, 0.37];
const rose = [1, 0.097, 0.2],
  jade = [0.035, 0.83, 0.92];
const fade = (x) => Math.max(0, Math.min(1, x));

// Accumulate luminous particles before tone mapping. Each tap has a hot core and a soft penumbra.
function dab(x, y, r, color, power) {
  if (power < 0.001) return;
  const left = Math.max(0, Math.floor(x - r)),
    top = Math.max(0, Math.floor(y - r));
  const right = Math.min(width - 1, Math.ceil(x + r)),
    bottom = Math.min(height - 1, Math.ceil(y + r));
  for (let j = top; j <= bottom; j++) {
    const yy = (j - y) ** 2;
    for (let i = left; i <= right; i++) {
      const q = 1 - ((i - x) ** 2 + yy) / (r * r);
      if (q <= 0) continue;
      const w = q * q * q * power;
      const p = 3 * (j * width + i);
      light[p] += w * color[0];
      light[p + 1] += w * color[1];
      light[p + 2] += w * color[2];
    }
  }
}
function ember(x, y, r, color, power) {
  dab(x, y, r * 4.2, color, power * 0.09);
  dab(x, y, r, color, power);
}

// Sample backwards in time so the trail shortens naturally as the particle slows.
function streak(path, age, length, r, color, power) {
  const [x, y] = path(age);
  const [tx, ty] = path(age - Math.min(length, age));
  const steps = Math.ceil(Math.hypot(x - tx, y - ty) * 1.8);
  for (let i = steps; i >= 1; i--) {
    const u = i / steps,
      p = 1 - u;
    const [sx, sy] = path(age - Math.min(length, age) * u);
    dab(sx, sy, 0.86 + r * 0.48 * p, color, 0.48 * power * p * p);
    dab(sx, sy, r * 2.65, color, 0.024 * power * p);
  }
  ember(x, y, r, color, power * 1.65);
}

function rocket(t, end, x, y, color, random) {
  const arc = (u) => [140 + (x - 140) * u, 176 + (y - 176) * u - 80 * u * (1 - u)];
  const u = t / end;
  if (u > 0 && u <= 1) {
    const [px, py] = arc(u);
    streak(arc, u, 0.56, 3.1, honey, 1.6);
    ember(px, py, 2.2, ivory, 3.2);
  }
  for (let i = 0; i < 62; i++) {
    const at = random(),
      dt = t - at * end;
    const [px, py] = arc(at);
    const dx = (random() - 0.5) * 52,
      dy = (random() - 0.5) * 42;
    const life = 0.16 + 0.28 * random();
    if (dt > 0 && dt < life)
      ember(px + dx * dt, py + dt * (dy + 75 * dt), 1.3, i % 3 ? honey : color, 1.5 * (1 - dt / life));
  }
}

function flower(t, x, y, radius, color, seed, count) {
  if (t < 0) return;
  let state = seed;
  const random = () => (state = (1664525 * state + 1013904223) >>> 0) / 4294967296;
  const scale = radius / 56;
  const flash = Math.exp(-t * 21);
  dab(x, y, radius * 1.18, color, 0.28 * Math.exp(-t * 5));
  dab(x, y, radius * 0.55, honey, flash * 1.7);
  dab(x, y, radius * 0.24, ivory, flash * 3);
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.56 * random()) * 2 * Math.PI) / count;
    const z = (random() * 2 - 1) * 0.78;
    const depth = Math.sqrt(1 - z * z);
    const speed = radius * (0.84 + 0.31 * random()) * depth;
    const life = (0.55 + random() * 0.37) * Math.sqrt(scale);
    const hue = i % 5 === 0 ? ivory : i % 3 === 0 ? honey : color;
    const phase = random() * 7;
    const size = (1.61 + 0.78 * random()) * Math.sqrt(scale) * (1 + z * 0.2);
    const path = (dt) => {
      const d = speed * (1 - Math.exp(-dt * 5.6));
      return [x + d * Math.cos(a), y + d * Math.sin(a) + 53 * dt * dt];
    };
    const fadeOut = fade((life - t) * 4);
    if (fadeOut > 0) {
      const twinkle = t < 0.3 ? 1 : 0.68 + 0.32 * Math.cos(phase + t * 34);
      streak(path, t, 0.282, size, hue, fadeOut * twinkle);
    }
    // A few embers break off each branch, then fall independently under gravity.
    for (let j = 0; j < 4; j++) {
      const born = 0.055 + 0.37 * random(),
        dt = t - born;
      const dx = 55 * (random() - 0.5),
        dy = 45 * (random() - 0.5),
        burn = 0.16 + 0.29 * random();
      if (dt <= 0 || dt >= burn) continue;
      const [sx, sy] = path(born);
      const flicker = 0.69 + 0.31 * Math.cos(dt * 49 + phase);
      ember(
        sx + dx * dt,
        sy + dt * (dy + dt * 117),
        size * 0.65,
        j === 0 ? hue : ivory,
        2.5 * flicker * (1 - dt / burn),
      );
    }
  }
}

for (let frame = 0; frame < frames; frame++) {
  const t = frame / 60;
  light.fill(0);
  let seed = 1123;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  rocket(t, 0.25, 61, 53, rose, random);
  rocket(t - 0.062, 0.321, 216, 49, jade, random);
  flower(t - 0.25, 61, 53, 49, rose, 81, 32);
  flower(t - 0.383, 216, 49, 47, jade, 43, 30);
  flower(t - 0.551, 112, 48, 26, honey, 57, 14);
  flower(t - 0.655, 164, 59, 31, honey, 115, 16);
  // Convert to straight alpha and leave the edge of every tile completely transparent.
  const fadeOut = fade((frames - 1 - frame) / 10);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const peak = Math.max(light[i], light[i + 1], light[i + 2]);
      if (peak < 0.002) continue;
      const j =
        ((Math.floor(frame / columns) * height + y) * width * columns + (frame % columns) * width + x) * 4;
      const edge = fade(Math.min(x, width - x - 1, y, height - y - 1) / 8);
      const alpha = (1 - Math.exp(-peak * 1.55)) * fadeOut * edge;
      if (alpha < 0.005) continue;
      for (let c = 0; c < 3; c++)
        atlas[j + c] = Math.round((255 * (1 - Math.exp(-light[i + c]))) / (1 - Math.exp(-peak)));
      atlas[j + 3] = Math.round(255 * alpha);
    }
}
writeFileSync(process.argv[2], atlas);
