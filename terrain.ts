export const boundary = 10;
export const scenery = (x: number, z: number) =>
  Math.max(Math.abs(x), Math.abs(z)) > boundary + 0.65;
export const riverX = (z: number, land: number) =>
  3.54 + land + 0.54 * Math.sin(z * 1.1 + 0.4) + 0.19 * Math.sin(z * 2.2);
export function buildable(
  x: number,
  z: number,
  a: number,
  b: number,
  land: number,
) {
  for (let i = 0; i <= 12; i++) {
    const u = x + ((a - x) * i) / 12,
      v = z + ((b - z) * i) / 12;
    if (
      Math.max(Math.abs(u), Math.abs(v)) > boundary ||
      Math.abs(u - riverX(v, land) - 0.5) < 0.64
    )
      return false;
  }
  return true;
}
