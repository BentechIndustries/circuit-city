export type Part = {
  id: number;
  k: string;
  a: string;
  b: string;
  v: number;
  q?: boolean;
  inv?: boolean;
  phase?: number;
  input?: number;
  hz?: number;
};
export const names: Record<string, string> = {
  wire: "Wire",
  battery: "Battery",
  r: "Resistor",
  lamp: "Lamp",
  meter: "Meter",
  c: "Capacitor",
  l: "Inductor",
  gen: "Generator",
  scope: "Scope",
  sweep: "Sweep",
  amp: "Amplifier",
  rf: "Power amp",
  piezo: "Transducer",
};
export const defaults: Record<string, number> = {
  wire: 0,
  battery: 9,
  r: 900,
  lamp: 300,
  meter: 0,
  c: 10,
  l: 10,
  gen: 1,
  scope: 0,
  sweep: 0,
  amp: 10,
  rf: 10,
  piezo: 1,
};
export const cost: Record<string, number> = {
  wire: 2,
  battery: 50,
  r: 15,
  lamp: 30,
  meter: 45,
  c: 90,
  l: 110,
  gen: 165,
  scope: 180,
  sweep: 235,
  amp: 320,
  rf: 425,
  piezo: 520,
};
export const income = (contracts: number, lamps: number) =>
  2 * contracts + lamps;
export const reward = (j: number) => 150 + j * 50;
export const unlock: Record<string, number> = {
  meter: 2,
  c: 4,
  l: 5,
  gen: 6,
  scope: 6,
  sweep: 9,
  amp: 12,
  rf: 13,
  piezo: 14,
};
export const starter = () =>
  [
    "battery",
    "wire",
    "r",
    "wire",
    "wire",
    "lamp",
    "wire",
    "wire",
    "wire",
    "wire",
  ].map((k, id) => {
    const path = [
      "-1,0",
      "-1,-1",
      "0,-1",
      "1,-1",
      "2,-1",
      "2,0",
      "2,1",
      "1,1",
      "0,1",
      "-1,1",
      "-1,0",
    ];
    return {
      id,
      k,
      v: defaults[k],
      a: path[id + (id === 0 ? 1 : 0)],
      b: path[id + (id === 0 ? 0 : 1)],
    };
  });
export const mag = (z: number[]) => Math.hypot(...z);
export const arg = (z: number[]) => Math.atan2(z[1], z[0]);
export const mul = ([a, b]: number[], [c, d]: number[]) => [
  a * c - b * d,
  a * d + b * c,
];
const inv = ([x, y]: number[]) => [x / (x * x + y * y), -y / (x * x + y * y)];
export const sub = ([a, b]: number[], [c, d]: number[]) => [a - c, b - d];
export const zero = [0, 0];
export type Reading = {
  full?: number;
  u: number[];
  i: number[];
  a: number[];
  b: number[];
  power: number;
};
export type Data = Record<number, Reading>;
export function solve(
  parts: Part[],
  f = 0,
  dt = 0,
  prev: Data = {},
  event = "",
  sweep = false,
): Data {
  const w = 2 * Math.PI * f,
    nodes = [...new Set(parts.flatMap((p) => [p.a, p.b]))];
  const groups = new Map(nodes.map((n) => [n, n]));
  const connect = (a: string, b: string) => {
    let x = groups.get(a),
      y = groups.get(b);
    if (x === y) return false;
    for (let n of nodes) if (groups.get(n) === x) groups.set(n, y!);
    return true;
  };
  const redundant = new Set<Part>();
  for (let p of parts)
    if (p.k === "wire" && !connect(p.a, p.b)) redundant.add(p);
  let active = parts.filter(
    (p) =>
      !redundant.has(p) &&
      !["meter", "scope", "sweep"].includes(p.k) &&
      (!["c", "piezo"].includes(p.k) || f || (dt && p.k === "c")),
  );
  active.forEach((p) => connect(p.a, p.b));
  let refs = new Map<string, string>();
  for (let n of [
    ...parts
      .filter((p) => ["gen", "battery", "amp", "rf"].includes(p.k))
      .map((p) => p.b),
    ...nodes,
  ])
    if (!refs.has(groups.get(n)!)) refs.set(groups.get(n)!, n);
  const list = nodes.filter((n) => refs.get(groups.get(n)!) !== n),
    N = list.length + active.length;
  const A = Array.from({ length: N }, () =>
    Array.from({ length: N + 1 }, () => [0, 0]),
  );
  const put = (i: number, j: number, x: number, y = 0) => {
    if (i >= 0 && j >= 0) {
      A[i][j][0] += x;
      A[i][j][1] += y;
    }
  };
  const input = parts.find((p) => p.k === "gen");
  active.forEach((p, h) => {
    let j = h + list.length,
      a = list.indexOf(p.a),
      b = list.indexOf(p.b),
      v = p.v;
    put(a, j, 1);
    put(b, j, -1);
    put(j, a, 1);
    put(j, b, -1);
    switch (p.k) {
      case "r":
      case "lamp":
        put(
          j,
          j,
          -v * (event === "Heatwave" && p.k === "r" ? (p.q ? 1.001 : 1.05) : 1),
        );
        break;
      case "battery":
        if (!f) put(j, N, v * (event === "Surge" ? 1.1 : 1));
        break;
      case "gen":
        if (f) {
          const phase = ((p.phase || 0) * Math.PI) / 180;
          put(j, N, v * Math.cos(phase), v * Math.sin(phase));
        }
        break;
      case "amp":
      case "rf":
        if (input) {
          let g = v * (p.inv ? -1 : 1);
          put(j, list.indexOf(input.a), -g);
          put(j, list.indexOf(input.b), g);
        }
        if (p.k === "rf") put(j, j, -50);
        break;
      case "c":
        if (w) put(j, j, 0, 1e6 / (w * v));
        else {
          put(j, j, (-dt * 1e6) / v);
          put(j, N, prev[p.id]?.u[0] || 0);
        }
        break;
      case "l":
        if (w) put(j, j, 0, (-w * v) / 1000);
        else if (dt) {
          put(j, j, -v / 1000 / dt);
          put(j, N, (-v / 1000 / dt) * (prev[p.id]?.i[0] || 0));
        }
        break;
      case "piezo": {
        // 200 ohm motional loss, 1 mH, 25.3303 pF, 1 nF static. Ideal transformer ratio v.
        let y = inv([200, w * 0.001 - ((2 * Math.PI * 1e6) ** 2 * 0.001) / w]);
        y[1] += w * 1e-9;
        let z = inv(y);
        put(j, j, -z[0] * v * v, -z[1] * v * v);
        break;
      }
    }
  });
  for (let j = 0; j < N; j++) {
    let k = j;
    for (let i = j + 1; i < N; i++) if (mag(A[i][j]) > mag(A[k][j])) k = i;
    if (mag(A[k][j]) < 1e-13)
      throw Error(
        "Conflicting sources or ideal short. Remove a wire or add resistance.",
      );
    [A[j], A[k]] = [A[k], A[j]];
    let t = inv(A[j][j]);
    for (let m = j; m <= N; m++) A[j][m] = mul(t, A[j][m]);
    for (let i = 0; i < N; i++)
      if (i !== j) {
        let z = A[i][j];
        if (z[0] || z[1])
          for (let m = j; m <= N; m++) A[i][m] = sub(A[i][m], mul(z, A[j][m]));
      }
  }
  const at = (n: string) => A[list.indexOf(n)]?.[N] || zero;
  let res: Data = {};
  for (let p of parts) {
    let a = at(p.a),
      b = at(p.b),
      u = sub(a, b),
      i = active.includes(p) ? A[list.length + active.indexOf(p)][N] : zero;
    res[p.id] = {
      a,
      b,
      u,
      i,
      power: (u[0] * i[0] + u[1] * i[1]) / (f ? 2 : 1),
    };
  }
  return res;
}
export function voltageColour(v: number, scale: number) {
  const palette =
    v < 0
      ? [0x238aff, 0x6058fa, 0x9442ee, 0xb33cff]
      : [0x238aff, 0x68d8f6, 0xffca64, 0xff7320];
  let t = Math.min(2.9999, (Math.abs(v) / scale) * 3),
    n = Math.floor(t),
    a = palette[n],
    b = palette[n + 1];
  let c = 0;
  for (let bit of [16, 8, 0])
    c +=
      Math.round(
        ((a >> bit) & 255) * (1 - t + n) + ((b >> bit) & 255) * (t - n),
      ) << bit;
  return c;
}

// A direct wire path joins both terminals into the same electrical node.
export function wireShort(parts: Part[]) {
  const adj = new Map<string, string[]>();
  for (const p of parts)
    if (p.k === "wire") {
      for (const [a, b] of [
        [p.a, p.b],
        [p.b, p.a],
      ]) {
        if (!adj.has(a)) adj.set(a, []);
        adj.get(a)!.push(b);
      }
    }
  for (const ideal of [true, false])
    for (const part of parts) {
      if (
        !(
          ideal
            ? ["battery", "gen", "amp"]
            : ["rf", "r", "lamp", "c", "l", "piezo"]
        ).includes(part.k)
      )
        continue;
      const queue = [part.a],
        parent = new Map([[part.a, part.a]]);
      for (let i = 0; i < queue.length && !parent.has(part.b); i++) {
        for (const n of adj.get(queue[i]) || [])
          if (!parent.has(n)) {
            queue.push(n);
            parent.set(n, queue[i]);
          }
      }
      if (!parent.has(part.b)) continue;
      const nodes = [part.b];
      while (nodes[0] !== part.a) nodes.unshift(parent.get(nodes[0])!);
      return { part, nodes, ideal };
    }
}
