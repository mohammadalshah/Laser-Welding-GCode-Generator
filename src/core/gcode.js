// G-code generation. Based on the original C++/CLI program (MainForm).
import { headerBlock, footerBlock, lineCount } from "./machine.js";

export function fmt(n) {
  return String(Number(Number(n).toPrecision(15)));
}

export function dwellWord(t, m) {
  if (m.dwellFormat === "ms") return `G4 P${Math.round(t * 1000)}`;
  // The dot variants disambiguate whole seconds on some controllers.
  // Fractional seconds already contain a decimal point.
  const seconds = fmt(t);
  if (!seconds.includes(".")) {
    if (m.dwellFormat === "s-dot") return `G4 P${seconds}.`;
    if (m.dwellFormat === "s-decimal") return `G4 P${seconds}.0`;
  }
  return `G4 P${seconds}`;
}

// Include both boundaries when the width is an exact multiple of the step.
export function strokeCount(length, o) {
  return Math.floor(length / o + 1e-9) + 1;
}

// One zig-zag pass. Steps along `scan` axis from `start` in `dir` (+1/-1),
// alternating strokes on the other axis: first to `crossTo`, then back to `crossFrom`.
export function zigzag(out, { scan, start, dir, length, crossFrom, crossTo, o }) {
  const cross = scan === "X" ? "Y" : "X";
  const n = strokeCount(length, o);
  for (let i = 0; i < n; i++) {
    // Inputs have 0.001 mm resolution. Snap subtraction residue at the origin.
    const pos = Math.round((start + dir * i * o) * 1000) / 1000;
    out.push(`${scan}${fmt(pos)}\r\n`);
    out.push(`${cross}${fmt(i % 2 === 0 ? crossTo : crossFrom)}\r\n`);
  }
  return n;
}

// Laser off, rapid to (x, y), dwell, laser on.
export function reposition(out, x, y, t, m) {
  out.push(`M5\r\nG0 X${fmt(x)} Y${fmt(y)}\r\n${dwellWord(t, m)}\r\nM3\r\nG1\r\n`);
}

// Grid and rectangle passes assume an initial position at the job origin.
// A custom header may omit the default positioning line.
function originHeader(machine) {
  const header = headerBlock(machine);
  return header.endsWith("G0 X0 Y0\r\n") ? header : header + "G0 X0 Y0\r\n";
}

// ---------- Square grid ----------

// Preserve the established thermal ordering for a 3 × 3 grid.
const GRID_3X3 = [[0, 0], [2, 2], [1, 1], [2, 0], [0, 2], [1, 0], [1, 2], [2, 1], [0, 1]];

// Checkerboard: cells with even (col+row) scan along X, odd along Y.
// Passes in the far half of the grid run in the negative direction.
function cellPass(i, j, N, c) {
  const mid = (N - 1) / 2;
  if ((i + j) % 2 === 0) {
    const dir = i > mid ? -1 : 1;
    return { cell: [i, j], scan: "X", dir, start: dir > 0 ? i * c : (i + 1) * c, crossFrom: j * c, crossTo: (j + 1) * c };
  }
  const dir = j > mid ? -1 : 1;
  return { cell: [i, j], scan: "Y", dir, start: dir > 0 ? j * c : (j + 1) * c, crossFrom: i * c, crossTo: (i + 1) * c };
}

// For N ≠ 3: X cells then Y cells, each picking the cell farthest from the previous one (spreads heat).
function spreadOrder(N) {
  const groups = [[], []];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) groups[(i + j) % 2].push([i, j]);
  const order = [];
  let last = [0, 0];
  for (const g of groups) {
    const rest = g.slice();
    while (rest.length) {
      let best = 0, bestD = -1;
      rest.forEach((p, idx) => {
        const d = order.length === 0 ? -(p[0] + p[1]) : (p[0] - last[0]) ** 2 + (p[1] - last[1]) ** 2;
        if (d > bestD) { bestD = d; best = idx; }
      });
      last = rest.splice(best, 1)[0];
      order.push(last);
    }
  }
  return order;
}

export function planSquare(side, cell) {
  const N = Math.round(side / cell);
  const order = N === 3 ? GRID_3X3 : spreadOrder(N);
  return order.map(([i, j]) => cellPass(i, j, N, cell));
}

export function checkSquare({ side, cell, o }, m) {
  const issues = [];
  const ratio = side / cell;
  if (Math.abs(ratio - Math.round(ratio)) > 1e-6 || Math.round(ratio) < 1) {
    issues.push({ level: "error", key: "notMultiple", vars: { side: fmt(side), cell: fmt(cell) } });
    return { issues, lines: 0 };
  }
  issues.push(...passIssues(cell, o));
  const N = Math.round(ratio);
  const strokes = strokeCount(cell, o);
  const lines = lineCount(originHeader(m)) + 9
    + N * N * strokes * 2 + (N * N - 1) * 5 + lineCount(footerBlock(m));
  return { issues, lines };
}

// Square grid: outer contour, then N×N cells of `cell` mm, alternating scan axis.
export function generateSquare({ side, cell, F, t, o }, m) {
  const out = [originHeader(m)];
  out.push(`M3\r\nG1 X${fmt(side)} F${fmt(F)}\r\nY${fmt(side)}\r\nX0 Y${fmt(side)}\r\nX0 Y0\r\n`);
  out.push(`M5\r\n${dwellWord(t, m)}\r\nM3\r\nG1\r\n`);

  const passes = planSquare(side, cell);
  passes.forEach((p, idx) => {
    if (idx > 0) {
      const [x, y] = p.scan === "X" ? [p.start, p.crossFrom] : [p.crossFrom, p.start];
      reposition(out, x, y, t, m);
    }
    zigzag(out, { ...p, length: cell, o });
  });
  out.push(footerBlock(m));
  return out.join("");
}

// ---------- Small shape ----------

export function checkSmallShape({ l, d, o, direction }, m) {
  const width = direction === "RL" ? l : d;
  const issues = passIssues(width, o);
  const lines = lineCount(originHeader(m)) + 2
    + strokeCount(width, o) * 2 + lineCount(footerBlock(m));
  return { issues, lines };
}

// Single zig-zag fill of l × d. "RL" steps along X, "TD" steps along Y.
export function generateSmallShape({ l, d, o, F, direction }, m) {
  const out = [originHeader(m), `M3\r\nG1 F${fmt(F)}\r\n`];
  if (direction === "RL") zigzag(out, { scan: "X", start: 0, dir: 1, length: l, crossFrom: 0, crossTo: d, o });
  else zigzag(out, { scan: "Y", start: 0, dir: 1, length: d, crossFrom: 0, crossTo: l, o });
  out.push(footerBlock(m));
  return out.join("");
}

// ---------- Shared checks ----------

function passIssues(width, o) {
  const issues = [];
  if (o > width + 1e-9) {
    issues.push({ level: "warn", key: "overlapLarge", vars: { o: fmt(o), w: fmt(width) } });
    return issues;
  }
  const n = strokeCount(width, o);
  const r = width - (n - 1) * o;
  if (r > 1e-6) issues.push({ level: "warn", key: "remainder", vars: { w: fmt(width), o: fmt(o), r: fmt(Math.round(r * 1000) / 1000) } });
  return issues;
}

// Position with the beam off. Only activate for a path that survives rounding.
// Consecutive text strokes may share an endpoint. Shapes can request a dwell.
// An optional third entry [cx, cy] identifies a circular move to that endpoint.
export function emitPaths(paths, feed, machine) {
  const out = [headerBlock(machine)];
  let last = null, arcMode = false, arcSetup = false;
  for (const { points, pause = 0, join = false } of paths) {
    if (!points.length) continue;
    const [x0, y0] = points[0];
    if (!points.some(([x, y]) => x !== x0 || y !== y0)) continue;
    if (!join || !last || last[0] !== x0 || last[1] !== y0) {
      if (last) out.push("M5\r\n");
      if (!arcSetup && points.some(point => point[2])) {
        // XY plane, absolute endpoints, incremental centre offsets.
        out.push("G17\r\nG90\r\nG91.1\r\n");
        arcSetup = true;
      }
      arcMode = false;
      out.push(`G0 X${fmt(x0)} Y${fmt(y0)}\r\n`);
      if (pause > 0) out.push(dwellWord(pause, machine) + "\r\n");
      out.push(`M3\r\nG1 F${fmt(feed)}\r\n`);
    }
    last = points[0];
    for (const point of points) {
      const [x, y, center] = point;
      if (x === last[0] && y === last[1]) continue;
      if (center) {
        const command = machine.arcDirection === "cw" ? "G2" : "G3";
        const i = Math.round((center[0] - last[0]) * 10000) / 10000;
        const j = Math.round((center[1] - last[1]) * 10000) / 10000;
        out.push(`${command} X${fmt(x)} Y${fmt(y)} I${fmt(i)} J${fmt(j)}\r\n`);
        arcMode = true;
        last = point;
        continue;
      }
      // G2/G3 are modal. A straight side or a step between loops must restore G1.
      const words = arcMode ? ["G1"] : [];
      arcMode = false;
      if (x !== last[0]) words.push("X" + fmt(x));
      if (y !== last[1]) words.push("Y" + fmt(y));
      if (words.length) out.push(words.join(" ") + "\r\n");
      last = point;
    }
  }
  if (!last) return "";
  out.push(footerBlock(machine));
  return out.join("");
}
