export type Size = readonly [number, number, number];

export function within(part: Size, available: Size) {
  return part.every(
    (dimension, index) => Number.isFinite(dimension) && dimension > 0 && dimension <= available[index],
  );
}

export function rotate([width, depth, height]: Size): Size {
  return [depth, width, height];
}

// Render the build volume and part at the same scale, centered on the bed.
// An oversize part extends outside the frame. Keep both inside the viewBox.
export function drawing(part: Size, bed: Size) {
  const [w, d, h] = bed;
  const [x, y, z] = part;
  const maxWidth = Math.max(w, x);
  const maxDepth = Math.max(d, y);
  const maxHeight = Math.max(h, z);
  const scale = Math.min(
    540 / (0.89 * maxWidth + 0.75 * maxDepth),
    552 / (0.4 * maxWidth + 0.49 * maxDepth + maxHeight),
  );
  function point(u: number, v: number, level: number) {
    const px = 315 + (0.89 * (u - w / 2) - 0.75 * (v - d / 2)) * scale;
    const py = 315 + (0.4 * (u - w / 2) + 0.49 * (v - d / 2) + maxHeight / 2 - level) * scale;
    return px.toFixed(2) + ',' + py.toFixed(2);
  }
  function face(width: number, depth: number, level: number) {
    const a = (w - width) / 2;
    const b = (d - depth) / 2;
    return [
      point(a, b, level),
      point(a + width, b, level),
      point(a + width, b + depth, level),
      point(a, b + depth, level),
    ];
  }
  const floor = face(w, d, 0);
  const roof = face(w, d, h);
  const base = face(x, y, 0);
  const top = face(x, y, z);
  const close = (p: string[]) => 'M' + p.join('L') + 'Z';
  const line = (a: string, b: string) => 'M' + a + 'L' + b;
  let grid = '';
  for (let i = 25; i <= w; i += 25) grid += line(point(i, 0, 0), point(i, d, 0));
  for (let i = 25; i <= d; i += 25) grid += line(point(0, i, 0), point(w, i, 0));
  return {
    bed: close(floor),
    grid,
    back: line(roof[0], floor[0]) + line(floor[0], floor[1]) + line(floor[0], floor[3]),
    front: close(roof) + line(floor[1], roof[1]) + line(floor[2], roof[2]) + line(floor[3], roof[3]),
    left: close([base[3], base[2], top[2], top[3]]),
    right: close([base[1], base[2], top[2], top[1]]),
    top: close(top),
  };
}

/** STL has no units. Like PrintHive, we treat coordinates as millimeters. */
export function measuredSize(min: number[], max: number[]): Size | null {
  const axis = (i: number) => Number((max[i] - min[i]).toFixed(3));
  const result: Size = [axis(0), axis(1), axis(2)];
  return within(result, [100000, 100000, 100000]) ? result : null;
}
