// Pure maths: each function returns one {x, y, z} target per tile.
// No Three.js here, so these can be unit-tested in Node.

const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));

// 20 columns x 10 rows, filled left to right, top to bottom.
export function tablePositions(count) {
  const COLS = 20, ROWS = 10;
  return range(count, (i) => ({
    x: (i % COLS - (COLS - 1) / 2) * 140,
    y: ((ROWS - 1) / 2 - Math.floor(i / COLS)) * 180,
    z: 0,
  }));
}

// Same even spread over a sphere as the original three.js demo.
export function spherePositions(count, radius = 800) {
  return range(count, (i) => {
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;
    return {
      x: radius * Math.sin(phi) * Math.sin(theta),
      y: radius * Math.cos(phi),
      z: radius * Math.sin(phi) * Math.cos(theta),
    };
  });
}

// Even tiles form one strand, odd tiles the other, offset by half a turn (PI).
export function doubleHelixPositions(count, radius = 900) {
  const ANGLE_STEP = 0.15, HEIGHT_STEP = 36;
  const steps = Math.ceil(count / 2);
  return range(count, (i) => {
    const step = Math.floor(i / 2);
    const theta = step * ANGLE_STEP + (i % 2) * Math.PI;
    return {
      x: radius * Math.sin(theta),
      y: ((steps - 1) / 2 - step) * HEIGHT_STEP,
      z: radius * Math.cos(theta),
    };
  });
}

// 5 across (x) x 4 down (y) x 10 deep (z).
export function gridPositions(count) {
  const X = 5, Y = 4, Z = 10;
  return range(count, (i) => ({
    x: (i % X - (X - 1) / 2) * 400,
    y: ((Y - 1) / 2 - (Math.floor(i / X) % Y)) * 400,
    z: ((Z - 1) / 2 - (Math.floor(i / (X * Y)) % Z)) * 500,
  }));
}

// Tetrahedron: 4 triangular faces, tiles spread evenly over them (50 per face for 200 tiles).
export function tetrahedronPositions(count, edge = 2400) {
  const a = edge / (2 * Math.SQRT2);
  const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((c) => c * a));
  const sub = (p, q) => p.map((c, i) => c - q[i]);
  const unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };

  const rowCounts = (total, rows) => {
    const weights = Array.from({ length: rows }, (_, r) => 2 * r + 1);
    const sum = weights.reduce((x, y) => x + y, 0);
    const exact = weights.map((w) => (w / sum) * total);
    const counts = exact.map(Math.floor);
    let left = total - counts.reduce((x, y) => x + y, 0);
    exact.map((e, i) => [e - counts[i], i]).sort((x, y) => y[0] - x[0]).slice(0, left).forEach(([, i]) => counts[i]++);
    return counts;
  };

  const out = [];
  for (let f = 0; f < 4; f++) {
    const n = Math.floor(count / 4) + (f < count % 4 ? 1 : 0);
    const [A, B, C] = V.filter((_, i) => i !== f);
    const normal = unit(V[f].map((c) => -c));
    const upRaw = [0, 1, 0].map((c, i) => c - normal[1] * normal[i]);
    const up = unit(upRaw);
    const rows = Math.max(1, Math.round(Math.sqrt(n * 1.1)));
    rowCounts(n, rows).forEach((c, r) => {
      const t = (r + 0.5) / rows;
      for (let j = 0; j < c; j++) {
        const s = (j + 0.5) / c - 0.5;
        const p = A.map((_, i) => A[i] + t * ((B[i] + C[i]) / 2 - A[i]) + s * t * sub(C, B)[i]);
        out.push({ x: p[0], y: p[1], z: p[2], nx: normal[0], ny: normal[1], nz: normal[2], ux: up[0], uy: up[1], uz: up[2] });
      }
    });
  }
  return out;
}
