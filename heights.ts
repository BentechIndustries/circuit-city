import { mag, arg, type Data, type Part } from "./sim";
export function heights(
  parts: Part[],
  data: Data,
  ac: Part[],
  phase: number,
  scale: number,
) {
  const nodes = new Map<string, number>();
  const signals = new Set(ac);
  const base = ac.length ? 0.63 : 0.06;
  for (const p of parts) {
    const d = data[p.id];
    if (!d) continue;
    const y = (z: number[]) =>
      base +
      (0.56 *
        (signals.has(p)
          ? z[0] * Math.cos(phase) - z[1] * Math.sin(phase)
          : z[0])) /
        scale;
    nodes.set(p.a, y(d.a));
    nodes.set(p.b, y(d.b));
  }
  return nodes;
}
export function signalColour(z: number[], ac: boolean) {
  if (mag(z) < 1e-10) return 0x9aafc1;
  if (!ac) return 0xffcc71;
  const colours = [0x35daf5, 0xa48aff, 0xff789f, 0x72efa8, 0x35daf5];
  const u = ((arg(z) * 2) / Math.PI + 4) % 4,
    i = Math.floor(u),
    f = u - i;
  return [0, 8, 16].reduce(
    (v, n) =>
      v +
      (Math.round(
        ((colours[i] >> n) & 255) * (1 - f) + ((colours[i + 1] >> n) & 255) * f,
      ) <<
        n),
    0,
  );
}
