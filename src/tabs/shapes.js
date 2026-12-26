// Shapes tab: circle, ring, triangles, regular polygon, rounded rectangle, ellipse.
// Hatch clipping uses sampled outlines even when the contour uses native arcs.
import { fmt, emitPaths } from "../core/gcode.js";

export const TOL = 0.01; // mm, max chord deviation for curves

// Dimension fields per shape (keys into the form).
export const SHAPES = {
  circle: ["r"],
  ring: ["R", "r"],
  triEq: ["a"],
  triRight: ["a", "b"],
  polygon: ["n", "R"],
  roundRect: ["w", "h", "cr"],
  ellipse: ["rx", "ry"],
};

const r4 = v => Math.round(v * 10000) / 10000;

function segCount(r, frac = 1) {
  if (r <= TOL) return Math.max(2, Math.ceil(8 * frac));
  // Round to quadrants so cardinal points and the bounding box stay exact.
  const full = 4 * Math.ceil(Math.PI / (8 * Math.asin(Math.sqrt(TOL / (2 * r)))));
  return Math.max(2, Math.ceil(Math.max(24, full) * frac));
}

function arc(cx, cy, rx, ry, a0, a1, n, closedFull) {
  const pts = [];
  const last = closedFull ? n - 1 : n;
  for (let i = 0; i <= last; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  }
  return pts;
}

const circle = (r) => arc(0, 0, r, r, 0, Math.PI * 2, segCount(r), true);
const ellipse = (rx, ry) => arc(0, 0, rx, ry, 0, Math.PI * 2, segCount(Math.max(rx, ry)), true);

function roundRect(w, h, cr) {
  const x = w / 2, y = h / 2;
  if (cr <= 1e-9) return [[x, -y], [x, y], [-x, y], [-x, -y]];
  const n = segCount(cr, 0.25);
  return [
    ...arc(x - cr, -y + cr, cr, cr, -Math.PI / 2, 0, n),
    ...arc(x - cr, y - cr, cr, cr, 0, Math.PI / 2, n),
    ...arc(-x + cr, y - cr, cr, cr, Math.PI / 2, Math.PI, n),
    ...arc(-x + cr, -y + cr, cr, cr, Math.PI, Math.PI * 1.5, n),
  ];
}

// Convex polygon data: vertices (CCW), incenter, inradius, visual center.
function polyData(shape, p) {
  if (shape === "triEq") {
    const a = p.a, h = (a * Math.sqrt(3)) / 2;
    return { V: [[0, 0], [a, 0], [a / 2, h]], I: [a / 2, h / 3], rho: h / 3, C: [a / 2, h / 3] };
  }
  if (shape === "triRight") {
    const { a, b } = p, rho = (a + b - Math.hypot(a, b)) / 2;
    return { V: [[0, 0], [a, 0], [0, b]], I: [rho, rho], rho, C: [a / 3, b / 3] };
  }
  const n = p.n, R = p.R, a0 = -Math.PI / 2 + Math.PI / n;
  const V = [];
  for (let i = 0; i < n; i++) V.push([R * Math.cos(a0 + (2 * Math.PI * i) / n), R * Math.sin(a0 + (2 * Math.PI * i) / n)]);
  return { V, I: [0, 0], rho: R * Math.cos(Math.PI / n), C: [0, 0] };
}

const isPoly = s => s === "triEq" || s === "triRight" || s === "polygon";

// Closed loops of the shape offset inward by d (d = 0 is the contour). [] when the offset vanishes.
// Ellipse offsets are approximated by shrinking both radii by d.
export function offsetLoops(shape, p, d) {
  switch (shape) {
    case "circle": return p.r - d > 1e-6 ? [circle(p.r - d)] : [];
    case "ellipse": return p.rx - d > 1e-6 && p.ry - d > 1e-6 ? [ellipse(p.rx - d, p.ry - d)] : [];
    case "ring": return p.R - d >= p.r - 1e-9 ? [circle(p.R - d)] : [];
    case "roundRect": return p.w - 2 * d > 1e-6 && p.h - 2 * d > 1e-6 ? [roundRect(p.w - 2 * d, p.h - 2 * d, Math.max(0, p.cr - d))] : [];
    default: {
      const { V, I, rho } = polyData(shape, p);
      if (rho - d <= 1e-6) return [];
      const k = (rho - d) / rho;
      return [V.map(([x, y]) => [I[0] + (x - I[0]) * k, I[1] + (y - I[1]) * k])];
    }
  }
}

export function contourLoops(shape, p) {
  if (shape === "ring") return [circle(p.R), circle(p.r)];
  return offsetLoops(shape, p, 0);
}

function centerOf(shape, p) {
  return isPoly(shape) ? polyData(shape, p).C : [0, 0];
}

function bbox(loops) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const L of loops) for (const [x, y] of L) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

// Zig-zag hatch clipped to the region (even-odd, so the ring hole is excluded).
// angle: stroke direction in degrees from +X. Lines are centred in the region with spacing o.
// Returns polylines (laser on); consecutive single-interval lines are joined with a G1 connector.
export function hatch(loops, o, angle) {
  const th = (angle * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  const rot = loops.map(L => L.map(([x, y]) => [x * c + y * s, -x * s + y * c]));
  const b = bbox(rot);
  const H = b.maxY - b.minY;
  const n = Math.max(1, Math.floor(H / o + 1e-9));
  const off = (H - (n - 1) * o) / 2;
  const lines = [];
  for (let k = 0; k < n; k++) {
    const yc = b.minY + off + k * o;
    const xs = [];
    for (const L of rot) for (let i = 0; i < L.length; i++) {
      const [x1, y1] = L[i], [x2, y2] = L[(i + 1) % L.length];
      if ((y1 <= yc) !== (y2 <= yc)) xs.push(x1 + ((yc - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b2) => a - b2);
    const iv = [];
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 1e-6) iv.push([xs[i], xs[i + 1]]);
    if (iv.length) lines.push({ yc, iv });
  }
  const back = ([x, y]) => [x * c - y * s, x * s + y * c];
  const polys = [];
  let cur = null, prevSingle = false;
  lines.forEach((ln, k) => {
    const fwd = k % 2 === 0;
    const iv = fwd ? ln.iv : ln.iv.slice().reverse().map(([a, b2]) => [b2, a]);
    const single = iv.length === 1;
    iv.forEach(([xa, xb], j) => {
      const A = back([xa, ln.yc]), B = back([xb, ln.yc]);
      if (cur && j === 0 && single && prevSingle) cur.push(A, B);
      else { cur = [A, B]; polys.push(cur); }
    });
    prevSingle = single;
  });
  return polys;
}

// Concentric fill: offsets every o mm, joined by a short G1 step between rings.
export function concentric(shape, p, o, skipFirst) {
  const poly = [];
  for (let k = skipFirst ? 1 : 0; ; k++) {
    const L = offsetLoops(shape, p, k * o);
    if (!L.length || (shape === "ring" && skipFirst && p.R - k * o <= p.r + 1e-9)) break;
    for (const pt of L[0]) poly.push(pt);
    poly.push(L[0][0]);
  }
  return poly.length ? [poly] : [];
}

export function checkShape(v) {
  const issues = [];
  const e = (key, vars) => issues.push({ level: "error", key, vars });
  if (v.shape === "ring" && v.r >= v.R) e("ringRadii", {});
  if (v.shape === "polygon" && (!Number.isInteger(v.n) || v.n < 3 || v.n > 100)) e("polySides", {});
  if (v.shape === "roundRect" && v.cr > Math.min(v.w, v.h) / 2 + 1e-9) e("cornerTooBig", { max: fmt(Math.min(v.w, v.h) / 2) });
  if (v.shape === "ellipse" && v.fill === "concentric" && Math.abs(v.rx - v.ry) > 1e-9) issues.push({ level: "warn", key: "ellipseApprox", vars: {} });
  return issues;
}

// Native loops keep the same starting points as the linear paths. Each arc
// endpoint carries its centre in shape coordinates until the origin is shifted.
export function usesArcs(shape, machine) {
  return machine?.interpolation === "arc" && ["circle", "ring", "roundRect"].includes(shape);
}

function circularLoop(radius) {
  return [[radius, 0], [-radius, 0, [0, 0]], [radius, 0, [0, 0]]];
}

function roundedLoop(x, y, radius) {
  if (radius <= 1e-9) return [[x,-y], [x,y], [-x,y], [-x,-y], [x,-y]];
  const a = x - radius, b = y - radius;
  return [
    [a, -y], [x, -b, [a, -b]],
    [x, b], [a, y, [a, b]],
    [-a, y], [-x, b, [-a, b]],
    [-x, -b], [-a, -y, [-a, -b]], [a, -y],
  ];
}

function nativeOffset(v, d) {
  if (v.shape === "roundRect") {
    const x = v.w / 2 - d, y = v.h / 2 - d;
    return Math.min(x, y) > 1e-6 ? roundedLoop(x, y, v.cr - d) : null;
  }
  const radius = (v.shape === "ring" ? v.R : v.r) - d;
  if (v.shape === "ring" && radius < v.r - 1e-9) return null;
  return radius > 1e-6 ? circularLoop(radius) : null;
}

function reverseLoop(loop) {
  // The centre belongs to the edge, so transfer it to the opposite endpoint.
  const reversed = [loop[0]];
  for (let i = loop.length - 1; i > 0; i--) {
    const [x, y] = loop[i - 1];
    reversed.push([x, y, loop[i][2]]);
  }
  return reversed;
}

function nativePaths(v, clockwise) {
  const paths = [];
  const orient = loop => clockwise ? reverseLoop(loop) : loop;
  if (v.contour) {
    paths.push(orient(nativeOffset(v, 0)));
    if (v.shape === "ring") paths.push(orient(circularLoop(v.r)));
  }
  if (v.fill === "concentric") {
    const fill = [];
    for (let k = v.contour ? 1 : 0; ; k++) {
      const d = k * v.o;
      if (v.shape === "ring" && v.contour && v.R - d <= v.r + 1e-9) break;
      const loop = nativeOffset(v, d);
      if (!loop) break;
      fill.push(...orient(loop));
    }
    if (fill.length) paths.push(fill);
  } else {
    for (const stroke of hatch(contourLoops(v.shape, v), v.o, v.angle || 0)) paths.push(stroke);
  }
  const radius = v.shape === "ring" ? v.R : v.r;
  const dx = v.origin === "corner" ? (v.shape === "roundRect" ? v.w / 2 : radius) : 0;
  const dy = v.origin === "corner" ? (v.shape === "roundRect" ? v.h / 2 : radius) : 0;
  const shift = ([x, y]) => [r4(x + dx), r4(y + dy)];
  const contours = v.contour ? (v.shape === "ring" ? 2 : 1) : 0;
  return paths.map((path, index) => ({
    points: path.map(point => point[2] ? [...shift(point), shift(point[2])] : shift(point)),
    pause: contours && index === contours ? v.t : 0,
  }));
}

// Rough line count before generating, for the line-limit check.
export function estimateLines(v, machine) {
  if (usesArcs(v.shape, machine) && v.fill === "concentric") {
    const rounded = v.shape === "roundRect";
    const depth = rounded ? Math.min(v.w, v.h) / 2 : v.shape === "ring" ? v.R - v.r : v.r;
    return Math.ceil(depth / v.o + 1) * (rounded ? 9 : 3) + 30;
  }
  // Reject impossible arc sizes before allocating their point arrays.
  const radius = Math.max(v.r || 0, v.R || 0, v.cr || 0, v.rx || 0, v.ry || 0);
  if (segCount(radius) > 1000000) return segCount(radius);
  const loops = contourLoops(v.shape, v);
  const b = bbox(loops);
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY);
  const pts = loops.reduce((n, L) => n + L.length, 0);
  const depth = v.shape === "ring" ? v.R - v.r : span / 2;
  const fill = v.fill === "hatch" ? (span / v.o) * 2 * (v.shape === "ring" ? 2 : 1) : (depth / v.o) * pts;
  return Math.round(fill + (v.contour ? pts : 0) + 20);
}

// v: { shape, ...dims, F, t, o, fill: "hatch"|"concentric", angle, contour, origin: "center"|"corner" }
export function generateShape(v, m) {
  if (usesArcs(v.shape, m) && (v.contour || v.fill === "concentric")) {
    return emitPaths(nativePaths(v, m.arcDirection === "cw"), v.F, m);
  }
  const contour = v.contour ? contourLoops(v.shape, v).map(L => L.concat([L[0]])) : [];
  const fill = v.fill === "concentric"
    ? concentric(v.shape, v, v.o, v.contour)
    : hatch(contourLoops(v.shape, v), v.o, v.angle || 0);

  // Origin shift
  const all = contourLoops(v.shape, v);
  let dx, dy;
  if (v.origin === "corner") { const b = bbox(all); dx = -b.minX; dy = -b.minY; }
  else { const C = centerOf(v.shape, v); dx = -C[0]; dy = -C[1]; }
  const T = P => P.map(([x, y]) => [r4(x + dx), r4(y + dy)]);

  const paths = contour.map(loop => ({ points: T(loop) }));
  fill.forEach((poly, i) => paths.push({
    points: T(poly),
    pause: i === 0 && contour.length ? v.t : 0,
  }));
  return emitPaths(paths, v.F, m);
}
