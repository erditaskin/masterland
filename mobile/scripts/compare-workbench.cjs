// Usage from mobile: node scripts/compare-workbench.cjs <iPhone 16 Pro PNG>
// Capture the local reveal-workbench-still fixture with system overlays hidden.
const path = require("node:path");
const fs = require("node:fs");
const { PNG } = require("pngjs");
const read = (filename) => PNG.sync.read(fs.readFileSync(filename));
const target = read(path.resolve(__dirname, "../../design/karbasan-v01/01-Karbasan-1206x2622.png"));
const shot = read(process.argv[2]);
if (shot.width !== target.width || shot.height !== target.height) throw Error("Expected 1206 × 2622 px");
const areas = {
  screen: [0, 0, 1206, 2622],
  hud: [0, 186, 1206, 318],
  ticket: [0, 480, 782, 720],
  board: [36, 709, 1170, 2049],
  shelf: [0, 2049, 1206, 2352],
  dock: [0, 2352, 1206, 2520],
};
const results = {};
for (const [name, area] of Object.entries(areas)) {
  const [left, top, right, bottom] = area;
  const total = (right - left) * (bottom - top);
  let misses = 0;
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const base = 4 * (y * shot.width + x);
      for (let i = base; i < base + 3; i++) {
        if (Math.abs(target.data[i] - shot.data[i]) > 8) {
          misses++;
          break;
        }
      }
    }
  }
  results[name] = { area, total, misses, matchPercent: Number((100 * (1 - misses / total)).toFixed(4)) };
  if (misses > 0.01 * total) process.exitCode = 1;
}
console.log(JSON.stringify(results, null, 2));
