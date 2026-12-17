// Builds src/assets/sg-map.svg from the official GE2025 electoral boundaries (data.gov.sg,
// "Electoral Boundary 2025"), plus the dissolved coastline and large water bodies
// (data.gov.sg, "Master Plan 2025 SDCP Waterbody layer"). The source GeoJSON in scripts/data
// was projected to SVY21 and simplified with mapshaper (topology kept, so wards still meet).
// Coordinates are fitted onto the old Figma map's 1000 x 646 frame, so memory pins and
// zoom targets keep working.
import { readFileSync, writeFileSync } from 'node:fs';

const wp = new Set(['ALJUNIED', 'SENGKANG', 'HOUGANG']);
const wards = JSON.parse(readFileSync('scripts/data/ge2025-wards.json', 'utf8')).features;
const geoms = (j) => (j.features ? j.features.map((f) => f.geometry) : j.geometries ?? [j]);
const land = geoms(JSON.parse(readFileSync('scripts/data/sg-land.json', 'utf8')));
const water = geoms(JSON.parse(readFileSync('scripts/data/sg-water.json', 'utf8')));
const polys = (g) => (g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : []);

// Area-weighted centroid of the outer rings.
function centroid(rings) {
  let A = 0, X = 0, Y = 0;
  for (const r of rings) for (let i = 0; i < r.length - 1; i++) {
    const [x0, y0] = r[i], [x1, y1] = r[i + 1]; const c = x0 * y1 - x1 * y0;
    A += c; X += (x0 + x1) * c; Y += (y0 + y1) * c;
  }
  return [X / (3 * A), Y / (3 * A)];
}

// Ward centroids on the old Figma map (absolute M/L/H/V/Z path data).
const figma = readFileSync('public/img/sg-map-wards.svg', 'utf8');
const figmaC = {};
for (const m of figma.matchAll(/<path\b[^>]*\bid="([^"]+)"[^>]*\sd="([^"]+)"/g)) {
  const rings = []; let ring = [], x = 0, y = 0;
  for (const [, cmd, args] of m[2].matchAll(/([MLHVZ])([^MLHVZ]*)/gi)) {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'M') { if (ring.length) rings.push(ring); ring = []; [x, y] = n; ring.push([x, y]); for (let i = 2; i < n.length; i += 2) ring.push([x = n[i], y = n[i + 1]]); }
    else if (cmd === 'L') for (let i = 0; i < n.length; i += 2) ring.push([x = n[i], y = n[i + 1]]);
    else if (cmd === 'H') for (const v of n) ring.push([x = v, y]);
    else if (cmd === 'V') for (const v of n) ring.push([x, y = v]);
    else if (cmd.toUpperCase() === 'Z') { if (ring.length) { ring.push(ring[0]); rings.push(ring); } ring = []; }
  }
  if (ring.length) rings.push(ring);
  figmaC[m[1]] = centroid(rings.map((r) => (r[0] === r[r.length - 1] ? r : [...r, r[0]])));
}

// Least-squares fit: X = a*E + c, Y = -b*N + d.
const pairs = wards.map((f) => [centroid(polys(f.geometry).map((p) => p[0])), figmaC[f.properties.ED_DESC]]).filter(([, t]) => t);
const fit = (us, vs) => {
  const n = us.length, mu = us.reduce((s, v) => s + v, 0) / n, mv = vs.reduce((s, v) => s + v, 0) / n;
  let num = 0, den = 0; us.forEach((u, i) => { num += (u - mu) * (vs[i] - mv); den += (u - mu) ** 2; });
  const k = num / den; return [k, mv - k * mu];
};
const [a, c] = fit(pairs.map(([g]) => g[0]), pairs.map(([, t]) => t[0]));
const [nb, d] = fit(pairs.map(([g]) => g[1]), pairs.map(([, t]) => t[1]));
const err = Math.max(...pairs.map(([g, t]) => Math.hypot(a * g[0] + c - t[0], nb * g[1] + d - t[1])));
console.log(`fit: x=${a.toFixed(5)}E+${c.toFixed(1)}  y=${nb.toFixed(5)}N+${d.toFixed(1)}  max centroid error ${err.toFixed(1)}px over ${pairs.length} wards`);

const r2 = (v) => Math.round(v * 10) / 10;
const pathD = (g) => polys(g).map((p) => p.map((ring) => {
  const pts = ring.slice(0, -1).map(([x, y]) => [r2(a * x + c), r2(nb * y + d)]);
  return 'M' + pts.map((q) => q.join(' ')).join('L') + 'Z';
}).join('')).join('');

const W = 1000.93, H = 646.354;
const landD = land.map(pathD).join('');
let out = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg">\n<g id="SG Map / GE2025 constituencies">\n`;
out += `<defs><path id="sg-land" d="${landD}"/></defs>\n`;
out += `<g class="map-coast" aria-hidden="true"><use href="#sg-land" class="map-coast__ring2"/><use href="#sg-land" class="map-coast__ring1"/><use href="#sg-land" class="map-coast__line"/></g>\n`;
for (const f of wards) {
  const name = f.properties.ED_DESC;
  out += `<path d="${pathD(f.geometry)}" data-ward="${name}"${wp.has(name) ? ' class="is-wp"' : ''}><title>${name}</title></path>\n`;
}
out += `</g>\n<path class="map-water" aria-hidden="true" d="${water.map(pathD).join('')}"/>\n</svg>\n`;
writeFileSync('src/assets/sg-map.svg', out);
console.log(`Wrote src/assets/sg-map.svg (${wards.length} wards, ${(out.length / 1024).toFixed(0)} KB)`);
