import { useEffect, useRef } from "react";

// The Tokyo skyline as coloured ASCII. A small watercolour-ish scene is painted
// offscreen, then every character cell takes its colour from the paint beneath
// it and its glyph from how dark that paint is.

const RAMP = "@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/|()1{}[]?-_+~<>i!lI;:,.";
const DURATION = 3600;
const TICK = 110; // ms between ambient updates

// The scene is laid out in a 608 x 304 space.
const W = 608;
const H = 304;
const SHORE = 252;

type Ctx = CanvasRenderingContext2D;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function poly(c: Ctx, fill: string | CanvasGradient, pts: number[]) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.fill();
}

function line(c: Ctx, stroke: string, width: number, pts: number[]) {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
}

function fuji(c: Ctx) {
  const peak = 118;
  const top = 84;
  // Concave flanks, steeper toward the summit.
  const flank = (d: number) => SHORE - (SHORE - top) * Math.exp(-Math.max(0, d - 9) / 74);
  const g = c.createLinearGradient(0, top, 0, SHORE);
  g.addColorStop(0, "#6f84b4");
  g.addColorStop(0.55, "#8d9fc4");
  g.addColorStop(1, "#b9c4cf");
  const pts: number[] = [];
  for (let x = -10; x <= 330; x += 3) pts.push(x, flank(Math.abs(x - peak)));
  poly(c, g, [-10, SHORE, ...pts, 330, SHORE]);
  // Shaded ridges running down from the summit.
  for (const [dx, w] of [[-46, 7], [-20, 5], [14, 6], [40, 9], [72, 8]]) {
    poly(c, "rgba(74,90,142,.5)", [
      peak + dx * 0.25, flank(Math.abs(dx * 0.25)) + 16,
      peak + dx + w, flank(Math.abs(dx)) + 44,
      peak + dx - w, flank(Math.abs(dx)) + 40,
    ]);
  }
  // Snow with a ragged hem.
  const snow: number[] = [];
  for (let x = peak - 34; x <= peak + 34; x += 2) snow.push(x, flank(Math.abs(x - peak)));
  const hem = [34, 126, 25, 121, 19, 136, 10, 122, 3, 140, -6, 123, -14, 134, -22, 120, -34, 125];
  for (let i = 0; i < hem.length; i += 2) snow.push(peak + hem[i], hem[i + 1]);
  poly(c, "#d9dde6", snow);
}

function building(
  c: Ctx, R: () => number,
  x: number, w: number, h: number, wall: string, pane: string, roof = "flat",
) {
  const y = SHORE - h;
  if (roof === "slant") poly(c, wall, [x, y, x + w, y + 12, x + w, SHORE, x, SHORE]);
  else if (roof === "round") {
    c.fillStyle = wall;
    c.beginPath();
    c.ellipse(x + w / 2, y + 34, w / 2, 34, 0, Math.PI, 0);
    c.fill();
    c.fillRect(x, y + 33, w, h - 33);
  } else {
    c.fillStyle = wall;
    c.fillRect(x, y, w, h);
  }
  if (roof === "step") c.fillRect(x + w * 0.25, y - 9, w * 0.5, 10);
  if (roof === "mast") line(c, wall, 3.5, [x + w * 0.4, y, x + w * 0.4, y - 22]);
  if (roof === "spire") {
    c.fillRect(x + w * 0.15, y - 14, w * 0.7, 15);
    c.fillRect(x + w * 0.32, y - 26, w * 0.36, 13);
    line(c, wall, 3.5, [x + w / 2, y - 24, x + w / 2, y - 48]);
  }
  if (roof === "twin") {
    c.fillRect(x, y - 26, w * 0.36, 27);
    c.fillRect(x + w * 0.64, y - 26, w * 0.36, 27);
  }
  // Shaded side, then rows of windows.
  c.fillStyle = "rgba(24,28,56,.32)";
  c.fillRect(x + w * 0.74, y + (roof === "round" ? 26 : 12), w * 0.26, h);
  const start = y + (roof === "round" ? 20 : 9);
  for (let yy = start; yy < SHORE - 14; yy += 13) {
    for (let xx = x + 4; xx < x + w * 0.72 - 2; xx += 8) {
      if (R() < 0.22) continue;
      c.fillStyle = pane;
      c.fillRect(xx, yy, 4.5, 6.5);
    }
  }
}

function tokyoTower(c: Ctx) {
  const x = 212;
  const top = 38;
  const half = (y: number) => 2 + 35 * Math.pow((y - top) / (SHORE - top), 2.5);
  // Red and white bands down a flaring lattice.
  const bands = [62, 80, 96, 114, 136, 158, 182, SHORE];
  let y0 = 62;
  bands.slice(1).forEach((y1, i) => {
    const pts: number[] = [];
    for (let y = y0; y <= y1; y += 2) pts.push(x - half(y), y);
    for (let y = y1; y >= y0; y -= 2) pts.push(x + half(y), y);
    poly(c, i % 2 ? "#e39a7c" : "#cf3f22", pts);
    y0 = y1;
  });
  line(c, "#b8371f", 3.6, [x, 64, x, top - 14]);
  // Cut the arch and the gaps in the lattice back to clear air.
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.ellipse(x, SHORE, 21, 46, 0, Math.PI, 0);
  c.fill();
  for (const y of [172, 188]) poly(c, "#000", [x, y - 8, x + half(y) * 0.45, y + 4, x - half(y) * 0.45, y + 4]);
  c.restore();
  c.fillStyle = "#8f2a1c";
  c.fillRect(x - 15, 141, 30, 12);
  c.fillRect(x - 6, 86, 12, 7);
  c.fillStyle = "#efd9c0";
  c.fillRect(x - 12, 145, 24, 3);
}

function skytree(c: Ctx) {
  const x = 420;
  poly(c, "#6b7fa6", [x - 11, SHORE, x - 5, 96, x + 5, 96, x + 11, SHORE]);
  poly(c, "#46597f", [x + 1, 96, x + 5, 96, x + 11, SHORE, x + 3, SHORE]);
  for (let y = 116; y < SHORE; y += 16) line(c, "#a9b8d2", 2.2, [x - 8, y + 8, x + 6, y]);
  poly(c, "#34466e", [x - 14, 94, x + 14, 94, x + 9, 108, x - 9, 108]);
  c.fillStyle = "#5a6e98";
  c.fillRect(x - 4, 68, 8, 28);
  poly(c, "#34466e", [x - 10, 60, x + 10, 60, x + 7, 71, x - 7, 71]);
  line(c, "#4d608b", 4, [x, 60, x, 14]);
}

function bridge(c: Ctx) {
  const deck = 226;
  const cable = (t: number) => {
    if (t < 508) return 166 + (508 - t) * 1.35;
    if (t > 592) return 166 + (t - 592) * 1.35;
    return 216 - 50 * ((t - 550) / 42) ** 2;
  };
  for (let x = 472; x <= W; x += 8) {
    if (cable(x) < deck) line(c, "#a3adb8", 1.2, [x, cable(x), x, deck]);
  }
  const pts: number[] = [];
  for (let x = 464; x <= W + 4; x += 2) pts.push(x, Math.min(deck, cable(x)));
  line(c, "#6f7f92", 3, pts);
  c.fillStyle = "#56677c";
  c.fillRect(452, deck, W - 452, 6);
  for (const x of [508, 592]) {
    c.fillStyle = "#4a5a70";
    c.fillRect(x - 6, 160, 4, SHORE - 160);
    c.fillRect(x + 2, 160, 4, SHORE - 160);
    c.fillRect(x - 6, 172, 12, 4);
    c.fillRect(x - 6, 200, 12, 4);
  }
}

// A tree crown: many soft dabs, dark underneath and light on top.
function crown(c: Ctx, R: () => number, x: number, y: number, r: number, shades: string[]) {
  for (let i = 0; i < 46; i++) {
    const a = R() * Math.PI * 2;
    const d = Math.sqrt(R()) * r;
    const dy = Math.sin(a) * d * 0.72;
    const k = (dy / r + 0.72) / 1.44 + (R() - 0.5) * 0.5;
    c.fillStyle = shades[Math.max(0, Math.min(shades.length - 1, Math.floor(k * shades.length)))];
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + dy, r * (0.16 + R() * 0.14), 0, Math.PI * 2);
    c.fill();
  }
}

const GREEN = ["#a9b85c", "#7f9a48", "#5a7c3c", "#35552f"];
const PINK = ["#f3c3cf", "#e99db4", "#d97a9a", "#a94f74"];

function paint(c: Ctx) {
  const R = rng(7);
  fuji(c);

  // Hazy hills and the far row of the city.
  const hills = [-5, SHORE];
  for (let x = -5; x <= W + 5; x += 6) hills.push(x, 226 - 7 * Math.sin(x / 43) - 5 * Math.sin(x / 17));
  poly(c, "#a3b7ae", [...hills, W + 5, SHORE]);
  for (let x = 128; x < 474; x += 15 + R() * 6) {
    const h = 44 + R() * 52;
    c.fillStyle = ["#a5b2c6", "#b5bccb", "#94a5bd", "#c2bfc4"][Math.floor(R() * 4)];
    c.fillRect(x, SHORE - h, 17, h);
  }

  skytree(c);
  // Tower on its own layer, so its cut-outs show the city behind it.
  const layer = document.createElement("canvas");
  layer.width = W * 2;
  layer.height = H * 2;
  const lc = layer.getContext("2d");
  if (lc) {
    lc.scale(2, 2);
    tokyoTower(lc);
    c.drawImage(layer, 0, 0, W, H);
  }

  building(c, R, 0, 30, 62, "#8a6a58", "#e9cf9a", "step");
  building(c, R, 32, 25, 94, "#47597f", "#c3cfe0", "mast");
  building(c, R, 59, 34, 54, "#b08a68", "#f0dfba");
  building(c, R, 95, 26, 78, "#566b73", "#cddad6", "slant");
  building(c, R, 123, 32, 48, "#9a5f4c", "#ecc79a", "step");
  building(c, R, 264, 24, 58, "#a98468", "#f0dcb4");
  building(c, R, 290, 50, 104, "#5b6784", "#d5dbe4", "twin");
  building(c, R, 342, 26, 62, "#9c6a55", "#efd0a0", "step");
  building(c, R, 370, 32, 96, "#6a5a68", "#e8cfae", "spire");
  building(c, R, 438, 34, 92, "#3f6078", "#bcd3da", "round");
  bridge(c);

  // Parkland along the water, with cherry trees in bloom.
  poly(c, "#6d8a45", [0, 243, 90, 240, 250, 244, 400, 240, 500, 246, 520, SHORE, 0, SHORE]);
  for (let x = 4; x < 482; x += 15 + R() * 8) crown(c, R, x, 239 + R() * 4, 9 + R() * 5, GREEN);
  for (const [x, r] of [[24, 17], [72, 13], [152, 18], [180, 12], [274, 14], [336, 18], [364, 12], [456, 16]]) {
    line(c, "#5b3d35", 3, [x, SHORE, x, 236]);
    crown(c, R, x, 232, r, PINK);
  }
  line(c, "#7d7568", 4, [0, SHORE, 500, SHORE]);

  // The bay: the city mirrored, washed over with blue and pale ripples.
  const src = c.canvas;
  const k = src.width / W;
  const depth = H - SHORE;
  const mirror = document.createElement("canvas");
  mirror.width = src.width;
  mirror.height = src.height;
  mirror.getContext("2d")?.drawImage(src, 0, 0);
  const g = c.createLinearGradient(0, SHORE, 0, H);
  g.addColorStop(0, "#8fb0c4");
  g.addColorStop(1, "#a9c6d6");
  c.fillStyle = g;
  c.fillRect(0, SHORE + 2, W, depth);
  for (let y = 0; y < depth - 2; y += 2) {
    c.globalAlpha = 0.72 * (1 - y / depth) + 0.12;
    const from = SHORE - 2 - y * 3.2; // foreshortened reflection
    c.drawImage(mirror, 0, from * k, W * k, 3 * k, Math.sin(y * 0.8) * 3, SHORE + 2 + y, W, 2);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 70; i++) {
    const y = SHORE + 8 + R() * (depth - 8);
    c.fillStyle = R() < 0.6 ? "rgba(226,236,238,.75)" : "rgba(72,108,140,.5)";
    c.fillRect(R() * W, y, 12 + R() * 34, 2.5);
  }
}

interface Cells {
  cols: number;
  rows: number;
  rgb: Uint8Array;
  tone: Float32Array; // 0 dark .. 1 light, -1 for empty sky
}

function sample(cols: number, rows: number): Cells {
  const sx = 4;
  const sy = 6;
  const cv = document.createElement("canvas");
  cv.width = cols * sx;
  cv.height = rows * sy;
  const rgb = new Uint8Array(cols * rows * 3);
  const tone = new Float32Array(cols * rows).fill(-1);
  const c = cv.getContext("2d", { willReadFrequently: true });
  if (!c) return { cols, rows, rgb, tone };
  c.scale(cv.width / W, cv.height / H);
  paint(c);
  const px = c.getImageData(0, 0, cv.width, cv.height).data;
  const R = rng(21);
  for (let i = 0; i < tone.length; i++) {
    const x0 = (i % cols) * sx;
    const y0 = Math.floor(i / cols) * sy;
    let r = 0, g = 0, b = 0, a = 0;
    for (let y = y0; y < y0 + sy; y++) {
      for (let x = x0; x < x0 + sx; x++) {
        const j = (y * cv.width + x) * 4;
        r += px[j] * px[j + 3];
        g += px[j + 1] * px[j + 3];
        b += px[j + 2] * px[j + 3];
        a += px[j + 3];
      }
    }
    if (a / (sx * sy * 255) < 0.4) continue;
    // Pigment never settles evenly.
    const grain = (R() - 0.5) * 16;
    rgb[i * 3] = Math.max(0, Math.min(255, r / a + grain));
    rgb[i * 3 + 1] = Math.max(0, Math.min(255, g / a + grain));
    rgb[i * 3 + 2] = Math.max(0, Math.min(255, b / a + grain));
    tone[i] = (rgb[i * 3] * 0.3 + rgb[i * 3 + 1] * 0.59 + rgb[i * 3 + 2] * 0.11) / 255;
  }
  return { cols, rows, rgb, tone };
}

export default function AsciiSkyline() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const R = rng(11);
    let cells: Cells | null = null;
    let order = new Float32Array(0); // when each cell appears, 0..1
    let drift = new Int8Array(0); // glyph offset along the ramp
    let width = 0;
    let height = 0;
    let start = 0;
    let done = reduce;
    let raf = 0;
    let last = 0;
    let ticks = 0;
    let visible = false;

    function build() {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cw = w < 480 ? 2.6 : 3.1;
      const cols = Math.round(w / cw);
      const rows = Math.round(h / (cw * 1.55));
      cells = sample(cols, rows);
      // Drawn from the bottom row up, with a slightly ragged front.
      order = Float32Array.from({ length: cols * rows }, (_, i) => {
        const y = Math.floor(i / cols);
        return (1 - (y + 1) / rows) * 0.9 + R() * 0.1;
      });
      drift = new Int8Array(cols * rows);
    }

    function render(now: number) {
      if (!ctx || !cells) return;
      const { cols, rows, rgb, tone } = cells;
      const dark = document.documentElement.dataset.theme === "dark";
      const p = done ? 2 : start ? (now - start) / DURATION : 0;
      const cw = width / cols;
      const ch = height / rows;
      const shore = Math.ceil((SHORE / H) * rows) + 1;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `700 ${cw / 0.6}px ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = 0; y < rows; y++) {
        // Water slides sideways, row by row.
        const sway = y > shore ? Math.round(Math.sin(y * 1.7 + ticks * 0.16) * 1.4) : 0;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          if (order[i] > p) continue;
          const j = y * cols + Math.max(0, Math.min(cols - 1, x + sway));
          const t = tone[j];
          if (t < 0) continue;
          // On paper, dark paint gets the dense glyphs; at night, light does.
          const night = y > shore ? 0.62 : 1; // the bay stays darker than the city
          const k = dark ? 1 - (t * night - 0.12) / 0.7 : (t - 0.2) / 0.72;
          const g = Math.round(k * (RAMP.length - 14)) + drift[i];
          const glyph = RAMP[Math.max(0, Math.min(RAMP.length - 1, g))];
          const mul = dark ? 0.95 * night : 0.8;
          const lift = dark ? 38 : 0;
          const r = Math.min(255, rgb[j * 3] * mul + lift);
          const gr = Math.min(255, rgb[j * 3 + 1] * mul + lift);
          const b = Math.min(255, rgb[j * 3 + 2] * mul + lift);
          ctx.fillStyle = `rgb(${r | 0},${gr | 0},${b | 0})`;
          ctx.fillText(glyph, (x + 0.5) * cw, (y + 0.5) * ch);
        }
      }
    }

    function loop(now: number) {
      raf = visible ? requestAnimationFrame(loop) : 0;
      if (now - last < (done ? TICK : 40)) return;
      last = now;
      ticks++;
      if (now - start >= DURATION) done = true;
      // A few characters change their minds.
      for (let k = drift.length * 0.004; k > 0; k--) {
        drift[Math.floor(R() * drift.length)] = Math.round((R() - 0.5) * 8);
      }
      render(now);
    }

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (!visible || raf || reduce) return;
        if (!start) start = performance.now();
        raf = requestAnimationFrame(loop);
      },
      { threshold: 0.25 },
    );
    const repaint = () => {
      build();
      render(performance.now());
    };
    const ro = new ResizeObserver(repaint);
    // The theme toggle flips data-theme on <html>.
    const mo = new MutationObserver(repaint);

    repaint();
    io.observe(canvas);
    ro.observe(canvas);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="garden__canvas"
      role="img"
      aria-label="Tokyo skyline with Mount Fuji, drawn in coloured ASCII characters"
    />
  );
}
