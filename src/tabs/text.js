// Text tab: lays out text with the stroke font and writes it as single-line strokes
// or as filled (hatched) letters of a given stroke width.
import { fmt, emitPaths } from "../core/gcode.js";
import { fontGlyph, fontHas } from "./font.js";

const txR3 = v => Math.round(v * 1000) / 1000;

// v: { txt, H, sp, ls, rot, align, origin, style, sw }
// Returns one group of polylines (mm) per character, already rotated and shifted to the origin.
export function layoutText(v) {
  const s = v.H / 10;
  const groups = [];
  String(v.txt).replace(/\r/g, "").split("\n").forEach((line, li) => {
    const y0 = -li * v.ls;
    const chars = [];
    let x = 0;
    for (const ch of line) {
      const g = fontGlyph(ch);
      if (!g) continue;
      chars.push({ g, x });
      x += g.w * s + v.sp;
    }
    const width = chars.length ? x - v.sp : 0;
    const off = v.align === "center" ? -width / 2 : v.align === "right" ? -width : 0;
    for (const c of chars) {
      if (c.g.polys.length) groups.push(c.g.polys.map(P => P.map(([px, py]) => [off + c.x + px * s, y0 + py * s])));
    }
  });

  const th = ((v.rot || 0) * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th);
  const tf = ([x, y]) => [x * cs - y * sn, x * sn + y * cs];
  const out = groups.map(G => G.map(P => P.map(tf)));

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const G of out) for (const P of G) for (const [x, y] of P) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  if (!isFinite(minX)) return [];
  const pad = v.style === "filled" ? v.sw / 2 : 0;
  const dx = v.origin === "center" ? -(minX + maxX) / 2 : -(minX - pad);
  const dy = v.origin === "center" ? -(minY + maxY) / 2 : -(minY - pad);
  return out.map(G => G.map(P => P.map(([x, y]) => [x + dx, y + dy])));
}

// Rough line count before generating, for the line-limit check.
export function estimateTextLines(v) {
  const groups = layoutText(v);
  if (v.style !== "filled") return groups.reduce((n, G) => n + G.reduce((k, P) => k + P.length + 3, 0), 0) + 20;
  let n = 20;
  for (const G of groups) {
    const b = txBounds([G]);
    if (b) n += ((Math.max(b.maxX - b.minX, b.maxY - b.minY) + v.sw) / v.o) * 6;
  }
  return Math.round(n);
}

// Convex polygon around segment A–B with radius r (a capsule).
function txCapsule(A, B, r) {
  const phi = Math.hypot(B[0] - A[0], B[1] - A[1]) > 1e-9 ? Math.atan2(B[1] - A[1], B[0] - A[0]) : 0;
  const pts = [];
  for (let j = 0; j <= 8; j++) { const a = phi - Math.PI / 2 + (Math.PI * j) / 8; pts.push([B[0] + r * Math.cos(a), B[1] + r * Math.sin(a)]); }
  for (let j = 0; j <= 8; j++) { const a = phi + Math.PI / 2 + (Math.PI * j) / 8; pts.push([A[0] + r * Math.cos(a), A[1] + r * Math.sin(a)]); }
  return pts;
}

// Hatch fill of one character: union of stroke capsules, lines every o mm at the given angle.
export function hatchGlyph(group, r, o, angle) {
  const th = (angle * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  const fwd = ([x, y]) => [x * c + y * s, -x * s + y * c];
  const back = ([x, y]) => [x * c - y * s, x * s + y * c];
  const caps = [];
  for (const P0 of group) {
    const P = P0.map(fwd);
    for (let i = 0; i + 1 < P.length; i++) caps.push(txCapsule(P[i], P[i + 1], r));
  }
  let minY = Infinity, maxY = -Infinity;
  for (const C of caps) for (const [, y] of C) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const H = maxY - minY;
  const n = Math.max(1, Math.floor(H / o + 1e-9));
  const off = (H - (n - 1) * o) / 2;

  const lines = [];
  for (let k = 0; k < n; k++) {
    const yc = minY + off + k * o;
    const iv = [];
    for (const C of caps) {
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < C.length; i++) {
        const [x1, y1] = C[i], [x2, y2] = C[(i + 1) % C.length];
        if ((y1 <= yc) !== (y2 <= yc)) { const x = x1 + ((yc - y1) / (y2 - y1)) * (x2 - x1); lo = Math.min(lo, x); hi = Math.max(hi, x); }
      }
      if (hi - lo > 1e-6) iv.push([lo, hi]);
    }
    iv.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const I of iv) {
      const L = merged[merged.length - 1];
      if (L && I[0] <= L[1] + 1e-9) L[1] = Math.max(L[1], I[1]);
      else merged.push(I.slice());
    }
    if (merged.length) lines.push({ yc, iv: merged });
  }

  // Zig-zag; consecutive single-interval lines are joined with the laser on when the step is short.
  const polys = [];
  let cur = null, prevSingle = false, prevEnd = null;
  lines.forEach((ln, k) => {
    const forward = k % 2 === 0;
    const iv = forward ? ln.iv : ln.iv.slice().reverse().map(([a, b]) => [b, a]);
    const single = iv.length === 1;
    iv.forEach(([xa, xb], j) => {
      const A = [xa, ln.yc], B = [xb, ln.yc];
      const near = prevEnd && Math.abs(prevEnd[0] - xa) <= Math.max(2 * o, r);
      if (cur && j === 0 && single && prevSingle && near) cur.push(A, B);
      else { cur = [A, B]; polys.push(cur); }
      prevEnd = B;
    });
    prevSingle = single;
  });
  return polys.map(P => P.map(back));
}

function txBounds(groups) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const G of groups) for (const P of G) for (const [x, y] of P) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return isFinite(minX) ? { minX, minY, maxX, maxY } : null;
}

// Reference shape (preview only), centred on the text. v.refType: "none" | "circle" | "rect"; v.refD / v.refW / v.refH in mm.
export function referenceShape(v) {
  if (!v || !v.refType || v.refType === "none") return null;
  const b = txBounds(layoutText(v));
  const cx = b ? (b.minX + b.maxX) / 2 : 0, cy = b ? (b.minY + b.maxY) / 2 : 0;
  if (v.refType === "circle") return v.refD > 0 ? { type: "circle", cx, cy, r: v.refD / 2 } : null;
  return v.refW > 0 && v.refH > 0 ? { type: "rect", x0: cx - v.refW / 2, y0: cy - v.refH / 2, x1: cx + v.refW / 2, y1: cy + v.refH / 2 } : null;
}

// True when all strokes (plus half the stroke width in filled style) lie inside the reference shape.
export function textFitsReference(v, ref) {
  if (!ref) return true;
  const pad = v.style === "filled" ? v.sw / 2 : 0;
  for (const G of layoutText(v)) for (const P of G) for (const [x, y] of P) {
    if (ref.type === "circle") { if (Math.hypot(x - ref.cx, y - ref.cy) + pad > ref.r + 1e-6) return false; }
    else if (x - pad < ref.x0 - 1e-6 || x + pad > ref.x1 + 1e-6 || y - pad < ref.y0 - 1e-6 || y + pad > ref.y1 + 1e-6) return false;
  }
  return true;
}

export function checkText(v) {
  const issues = [];
  if (!String(v.txt || "").trim()) {
    issues.push({ level: "error", key: "textEmpty", vars: {} });
    return issues;
  }
  const missing = [...new Set([...String(v.txt).replace(/[\r\n]/g, "")].filter(ch => !fontHas(ch)))];
  if (missing.length) issues.push({ level: "warn", key: "unsupported", vars: { chars: missing.join(" ") } });
  if (!Array.from(v.txt).some(ch => fontGlyph(ch)?.polys.length)) {
    issues.push({ level: "error", key: "noPath", vars: {} });
    return issues;
  }
  if (!textFitsReference(v, referenceShape(v))) issues.push({ level: "warn", key: "refOverflow", vars: {} });
  if (v.style === "filled" && v.o > v.sw + 1e-9) issues.push({ level: "warn", key: "overlapStroke", vars: { o: fmt(v.o), w: fmt(v.sw) } });
  return issues;
}

export function generateText(v, m) {
  function* strokes() {
    for (const group of layoutText(v)) {
      const paths = v.style === "filled" ? hatchGlyph(group, v.sw / 2, v.o, v.angle || 0) : group;
      for (const line of paths) {
        yield { points: line.map(([x, y]) => [txR3(x), txR3(y)]), join: true };
      }
    }
  }
  return emitPaths(strokes(), v.F, m);
}
