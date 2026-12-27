// Deterministic pencil-stroke geometry for the lamp, so the server and the
// browser produce exactly the same paths.

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const f = (n) => n.toFixed(1);

function bezier(a, b, c, d, t) {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

// Half-height of the shade at a point along its length (t: 0 neck, 1 mouth).
const shade = (t) => ({ x: bezier(-24, -58, -120, -172, t), y: bezier(24, 74, 94, 92, t) });

export function shadeHatch() {
  const r = rng(11);
  let d = "";
  for (let i = 0; i < 190; i++) {
    const t = 0.04 + r() * 0.9;
    const p = shade(t);
    const k = 1 - Math.pow(r(), 1.7) * 0.95;
    const x = p.x + 6 * k;
    const y = p.y * k * 0.95;
    const l = 8 + r() * 16;
    // Stay clear of the open mouth, which bulges towards the neck.
    const mouth = -172 + 36 * Math.sqrt(Math.max(0, 1 - (y / 92) ** 2));
    if (x - l * 0.55 < mouth + 5) continue;
    d += `M${f(x)} ${f(y)}l${f(-l * 0.55)} ${f(-l * 0.8)}`;
  }
  return d;
}

export function mouthHatch() {
  const r = rng(23);
  let d = "";
  for (let i = 0; i < 130; i++) {
    const a = r() * Math.PI * 2;
    const k = 0.62 + r() * 0.34;
    const x = -172 + Math.cos(a) * 34 * k;
    const y = Math.sin(a) * 88 * k;
    d += `M${f(x)} ${f(y)}l${f(3 + r() * 4)} ${f(6 + r() * 9)}`;
  }
  return d;
}

export function baseHatch(cx, top, rx, h) {
  const r = rng(5);
  let d = "";
  for (let i = 0; i < 150; i++) {
    const side = r() < 0.72 ? 1 : -1;
    const u = side * (1 - Math.pow(r(), 1.5) * 0.85);
    const x = cx + u * rx * 0.97;
    const y = top + Math.sqrt(1 - Math.min(1, u * u)) * 24 + 6 + r() * (h - 24);
    d += `M${f(x)} ${f(y)}l${f(r() * 3 - 1)} ${f(9 + r() * 12)}`;
  }
  return d;
}

export function coil(x1, y1, x2, y2, loops, radius) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const steps = loops * 12;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const a = (i / 12) * Math.PI * 2;
    const along = (i / steps) * len + Math.sin(a) * radius * 0.7;
    const off = (Math.cos(a) - 1) * radius;
    d += `${i ? "L" : "M"}${f(x1 + ux * along - uy * off)} ${f(y1 + uy * along + ux * off)}`;
  }
  return d;
}
