// One seamless noise tile for both warps and the contours. Space out the
// four octaves over the first frames so startup doesn't block navigation.
export const period = 6;
export const size = period * 64;

export function* thermalNoise(): Generator<void, Float32Array> {
  const tile = new Float32Array(size * size);
  let seed = 42;
  for (let octave = 0; octave < 4; octave++) {
    if (octave) yield;
    // Alternate square and diagonal lattices. Whole cell counts on both
    // axes make each octave periodic even after the 45 degree rotation.
    const diagonal = octave % 2 === 1;
    const cells = Math.round(
      (period * 2 ** octave) / (diagonal ? Math.SQRT2 : 1),
    );
    const amplitude = 0.5 ** (octave + 1);
    const stride = cells + 1;
    const grid = new Float32Array(stride * stride);
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        grid[y * stride + x] = (seed / 2 ** 32) * amplitude;
      }
      grid[y * stride + cells] = grid[y * stride]!;
    }
    grid.copyWithin(cells * stride, 0, stride);

    const indices = new Uint16Array(size);
    const weights = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      const position = (i * cells) / size;
      indices[i] = Math.floor(position);
      const t = position - indices[i]!;
      weights[i] = t * t * (3 - 2 * t);
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = diagonal ? (x + y) % size : x;
        const v = diagonal ? (y - x + size) % size : y;
        // u and v wrap inside the tile. The duplicated grid edges make
        // both neighbours valid even for the final row and column.
        const i = indices[v]! * stride + indices[u]!;
        const a = weights[u]!;
        const b = weights[v]!;
        const top = grid[i]! + a * (grid[i + 1]! - grid[i]!);
        const bottom =
          grid[i + stride]! + a * (grid[i + stride + 1]! - grid[i + stride]!);
        const pixel = y * size + x;
        tile[pixel] = tile[pixel]! + top + b * (bottom - top);
      }
    }
  }
  return tile;
}
