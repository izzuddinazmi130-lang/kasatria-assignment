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
