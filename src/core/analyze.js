// Parses generated G-code into motion segments and job statistics.
// Tracks modal G0/G1/G2/G3, laser state (M3/M4 on, M5 off), feed (F) and dwell (G4 P).

const WORD = /([A-Z])\s*([+-]?(?:\d+\.?\d*|\.\d+))/g;

// XY arcs use start-relative I/J. Keep analytic length separate from the
// animation steps. Every step points back to the same source instruction.
function addArc(segs, move, i, j, clockwise, stepsPerTurn) {
  const { a, b } = move;
  const cx = a.x + i, cy = a.y + j, radius = Math.hypot(i, j);
  const start = Math.atan2(-j, -i);
  let sweep = Math.atan2(b.y - cy, b.x - cx) - start;
  if (clockwise && sweep >= 0) sweep -= 2 * Math.PI;
  if (!clockwise && sweep <= 0) sweep += 2 * Math.PI;
  const count = Math.max(1, Math.ceil(Math.abs(sweep) * stepsPerTurn / (2 * Math.PI) - 1e-9));
  let from = a;
  for (let k = 1; k <= count; k++) {
    const end = start + sweep * k / count;
    const to = k === count ? b : { x: cx + radius * Math.cos(end), y: cy + radius * Math.sin(end) };
    segs.push({ ...move, a: from, b: to, arc: { cx, cy, radius, start: end - sweep / count, end } });
    from = to;
  }
  return radius * Math.abs(sweep);
}

export function parseProgram(text, machine) {
  const lines = String(text).split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === "") lines.pop();

  let x = 0, y = 0, mode = 0, laser = false, feed = 0;
  let cutLen = 0, rapidLen = 0, cutTime = 0, dwell = 0, dwells = 0;
  const segs = [];
  // Reduce animation samples on very large jobs without changing the curves.
  const stepsPerTurn = lines.length > 10000 ? 4 : lines.length > 2000 ? 12 : 48;
  const rapidFeed = Math.max(1, Number(machine.rapidFeed) || 3000);

  lines.forEach((raw, lineIdx) => {
    const line = raw.replace(/\(.*?\)/g, "").replace(/;.*/, "").toUpperCase();
    let nx = x, ny = y, i = 0, j = 0, isDwell = false, isG92 = false, p = null;
    for (const [, letter, num] of line.matchAll(WORD)) {
      const v = parseFloat(num);
      if (letter === "G") {
        if (v === 0 || v === 1 || v === 2 || v === 3) mode = v;
        else if (v === 4) isDwell = true;
        else if (v === 92) isG92 = true;
      } else if (letter === "M") {
        if (v === 3 || v === 4) laser = true;
        else if (v === 5 || v === 30 || v === 2) laser = false;
      } else if (letter === "F") feed = v;
      else if (letter === "P") p = v;
      else if (letter === "I") i = v;
      else if (letter === "J") j = v;
      else if (letter === "X") nx = v;
      else if (letter === "Y") ny = v;
    }
    if (isDwell) {
      if (p != null) { dwell += machine.dwellFormat === "ms" ? p / 1000 : p; dwells++; }
      return;
    }
    if (isG92) { x = nx; y = ny; return; } // sets the position, no move
    const circular = (mode === 2 || mode === 3) && (i !== 0 || j !== 0);
    if (circular || Math.abs(nx - x) > 1e-9 || Math.abs(ny - y) > 1e-9) {
      const rapid = mode === 0 || !laser;
      const move = { a: { x, y }, b: { x: nx, y: ny }, rapid, line: lineIdx };
      let len;
      if (circular) len = addArc(segs, move, i, j, mode === 2, stepsPerTurn);
      else {
        segs.push(move);
        len = Math.hypot(nx - x, ny - y);
      }
      if (rapid) rapidLen += len;
      else { cutLen += len; if (feed > 0) cutTime += (len / feed) * 60; }
      x = nx; y = ny;
    }
  });

  const rapidTime = (rapidLen / rapidFeed) * 60;
  return {
    lines,
    segs,
    stats: { lines: lines.length, cutLen, rapidLen, dwell, dwells, time: cutTime + rapidTime + dwell },
  };
}

export function formatDuration(sec) {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const pad = n => String(n).padStart(2, "0");
  if (h) return `${h} h ${pad(m)} min ${pad(r)} s`;
  return m ? `${m} min ${pad(r)} s` : `${r} s`;
}
