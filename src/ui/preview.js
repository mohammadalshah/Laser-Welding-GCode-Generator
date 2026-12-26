// Track preview on <canvas>: mm axes, laser-on track solid, rapid / laser-off moves dashed.

const C = {
  bg: "rgb(248,250,252)", grid: "rgb(224,230,235)", axis: "rgb(150,160,168)", label: "rgb(110,120,130)",
  track: "rgb(32,110,133)", ref: "rgba(196,140,60,0.10)", refLine: "rgb(196,140,60)", rapid: "rgb(150,160,168)", start: "rgb(80,160,90)", head: "rgb(220,95,70)",
};
const M = { l: 40, r: 14, t: 14, b: 26 };

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(2, canvas.clientWidth), h = Math.max(2, canvas.clientHeight);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = C.bg;
  g.fillRect(0, 0, w, h);
  return { g, w, h };
}

export function niceStep(range, target = 5) {
  const raw = Math.max(1e-6, range) / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
}

function bounds(segs) {
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  for (const s of segs) for (const p of [s.a, s.b]) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  return { minX, maxX, minY, maxY };
}

// Uniform mm → px transform fitted into the plot area, Y axis up.
export function makeTransform(b, w, h) {
  const bw = Math.max(0.001, b.maxX - b.minX), bh = Math.max(0.001, b.maxY - b.minY);
  const pw = Math.max(2, w - M.l - M.r), ph = Math.max(2, h - M.t - M.b);
  const s = Math.min(pw / bw, ph / bh);
  const ox = M.l + (pw - bw * s) / 2, oy = M.t + (ph - bh * s) / 2;
  return { s, X: x => ox + (x - b.minX) * s, Y: y => oy + (b.maxY - y) * s };
}

function drawAxes(g, b, T, w, h) {
  const step = niceStep(Math.max(b.maxX - b.minX, b.maxY - b.minY));
  const dec = step < 1 ? Math.min(3, Math.ceil(-Math.log10(step))) : 0;
  g.font = "11px 'Segoe UI', system-ui, sans-serif";
  g.fillStyle = C.label;
  g.lineWidth = 1;
  const x0 = T.X(b.minX), x1 = T.X(b.maxX), y0 = T.Y(b.minY), y1 = T.Y(b.maxY);

  g.textAlign = "center"; g.textBaseline = "top";
  for (let v = Math.ceil(b.minX / step) * step; v <= b.maxX + 1e-9; v += step) {
    const px = Math.round(T.X(v)) + 0.5;
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(px, y1); g.lineTo(px, y0); g.stroke();
    g.fillText(v.toFixed(dec), px, y0 + 6);
  }
  g.textAlign = "right"; g.textBaseline = "middle";
  for (let v = Math.ceil(b.minY / step) * step; v <= b.maxY + 1e-9; v += step) {
    const py = Math.round(T.Y(v)) + 0.5;
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(x0, py); g.lineTo(x1, py); g.stroke();
    g.fillText(v.toFixed(dec), x0 - 6, py);
  }
  g.strokeStyle = C.axis;
  g.beginPath(); g.moveTo(x0 + 0.5, y1); g.lineTo(x0 + 0.5, y0 + 0.5); g.lineTo(x1, y0 + 0.5); g.stroke();
  g.textAlign = "left"; g.textBaseline = "top";
  g.fillText("mm", 4, 4);
}

export function drawPlaceholder(canvas, message) {
  if (!canvas) return;
  const { g, w, h } = setup(canvas);
  g.strokeStyle = C.grid;
  g.beginPath();
  for (let i = 1; i <= 5; i++) {
    const x = Math.round((w * i) / 6) + 0.5, y = Math.round((h * i) / 6) + 0.5;
    g.moveTo(x, 0); g.lineTo(x, h); g.moveTo(0, y); g.lineTo(w, y);
  }
  g.stroke();
  g.fillStyle = C.label;
  g.font = "italic 13px 'Segoe UI', system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(message, w / 2, h / 2);
}

// Draws segments [0, upto). Whole path is shown faintly so the scrubber has context.
// ref (optional, preview only): { type: "circle", cx, cy, r } | { type: "rect", x0, y0, x1, y1 }
export function drawFrame(canvas, parsed, upto, { empty = "Generate G-Code first", ref = null } = {}) {
  if (!canvas) return;
  if (!parsed || !parsed.segs.length) return drawPlaceholder(canvas, empty);
  const { g, w, h } = setup(canvas);
  const segs = parsed.segs;
  const b = bounds(segs);
  if (ref) {
    const rb = ref.type === "circle"
      ? { minX: ref.cx - ref.r, maxX: ref.cx + ref.r, minY: ref.cy - ref.r, maxY: ref.cy + ref.r }
      : { minX: ref.x0, maxX: ref.x1, minY: ref.y0, maxY: ref.y1 };
    b.minX = Math.min(b.minX, rb.minX); b.maxX = Math.max(b.maxX, rb.maxX);
    b.minY = Math.min(b.minY, rb.minY); b.maxY = Math.max(b.maxY, rb.maxY);
  }
  const T = makeTransform(b, w, h);
  drawAxes(g, b, T, w, h);
  if (ref) drawReference(g, ref, T);

  const n = Math.max(0, Math.min(upto, segs.length));
  const stroke = (from, to, faint) => {
    let i = from;
    while (i < to) {
      const rapid = segs[i].rapid;
      g.beginPath();
      g.moveTo(T.X(segs[i].a.x), T.Y(segs[i].a.y));
      while (i < to && segs[i].rapid === rapid) {
        const { arc, b } = segs[i++];
        if (arc) {
          // The canvas Y axis points down, so invert both angles and winding.
          g.arc(T.X(arc.cx), T.Y(arc.cy), arc.radius * T.s, -arc.start, -arc.end, arc.end > arc.start);
        } else g.lineTo(T.X(b.x), T.Y(b.y));
      }
      g.setLineDash(rapid ? [4, 4] : []);
      g.strokeStyle = rapid ? C.rapid : C.track;
      g.globalAlpha = faint ? 0.14 : 1;
      g.lineWidth = rapid ? 1.2 : 2.2;
      g.stroke();
    }
    g.setLineDash([]);
    g.globalAlpha = 1;
  };
  g.lineCap = "round"; g.lineJoin = "round";
  stroke(n, segs.length, true);
  stroke(0, n, false);

  const s0 = segs[0].a;
  g.fillStyle = C.start;
  g.beginPath(); g.arc(T.X(s0.x), T.Y(s0.y), 4, 0, Math.PI * 2); g.fill();
  const hp = n > 0 ? segs[n - 1].b : s0;
  g.fillStyle = C.head;
  g.beginPath(); g.arc(T.X(hp.x), T.Y(hp.y), 5, 0, Math.PI * 2); g.fill();
}

function drawReference(g, ref, T) {
  g.beginPath();
  if (ref.type === "circle") g.arc(T.X(ref.cx), T.Y(ref.cy), ref.r * T.s, 0, Math.PI * 2);
  else g.rect(T.X(ref.x0), T.Y(ref.y1), (ref.x1 - ref.x0) * T.s, (ref.y1 - ref.y0) * T.s);
  g.fillStyle = C.ref; g.fill();
  g.strokeStyle = C.refLine; g.lineWidth = 1.4; g.setLineDash([6, 4]); g.stroke();
  g.setLineDash([]);
}
