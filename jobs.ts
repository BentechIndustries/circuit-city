import { solve, mag, arg, sub, type Part, type Data } from "./sim";
export const jobs = [
  [
    "First light",
    "Ohm’s law",
    "Supply a lamp with 10 mA from a 9 V battery.",
    "V = I × R",
    "Click the striped resistor to adjust the current.",
    "A 300 Ω lamp needs another 600 Ω in series.",
    "The same current passes through every part of one loop. Extra resistance slows the flow.",
    "direct-current/chpt-2/voltage-current-resistance-relate/",
  ],
  [
    "Perfect split",
    "Voltage dividers",
    "Keep your lamp. Add a second resistor in series so each resistor and the lamp drops 3 V.",
    "Voltage share = 9 V × resistance / total resistance",
    "Click an existing wire with Resistor selected. The lamp also acts as a resistor. Equal resistances share voltage equally.",
    "Keep the 300 Ω lamp. Set both resistors to 300 Ω. The total stays at 900 Ω, so the lamp still draws 10 mA.",
    "In series the same current flows through every part. A larger resistance takes a larger share of the voltage. Three equal parts share 9 volts equally.",
    "direct-current/chpt-6/voltage-divider-circuits/",
  ],
  [
    "Double duty",
    "Kirchhoff’s laws",
    "Power two parallel lamp branches from one 9 V battery. Each lamp needs 10 mA. A shared resistor is fine.",
    "I in = Σ I out",
    "Start on the orange wire before the first resistor. Make a new path to the blue return. Leave the original path untouched.",
    "On the tutorial plot, go down the first interior column. Place a 600 Ω resistor above a 300 Ω lamp. They meet at the middle dot. Each branch now totals 900 Ω.",
    "Current splits at a junction and rejoins on the way back. A shared resistor carries the combined current.",
    "direct-current/chpt-6/kirchhoffs-current-law-kcl/",
  ],
  [
    "Slow glow",
    "Capacitors",
    "Make the capacitor reach 63% of its final voltage in 10 ms. Connect a battery, resistance and capacitor in one loop.",
    "τ = R × C",
    "A lamp counts as resistance too. Follow the wires from one battery terminal to the other through the capacitor.",
    "10 µF needs 1,000 Ω total. With a 300 Ω lamp, use 700 Ω more. A 1,000 Ω lamp works on its own.",
    "Charge gathers on opposite plates without crossing the gap. As the voltage rises, less push is left across the resistor, so the current falls. At one time constant the capacitor reaches 63.2%.",
    "direct-current/chpt-16/capacitor-transient-response/",
  ],
  [
    "Spin up",
    "Inductors",
    "Make an inductor current rise with a 1 ms time constant.",
    "τ = L / R",
    "A larger coil resists rapid changes in current.",
    "Use 100 millihenries and 100 Ω with a 1 V battery.",
    "A growing magnetic field stores energy. When current falls the coil reverses its voltage.",
    "direct-current/chpt-15/magnetic-fields-and-inductance/",
  ],
  [
    "Wave maker",
    "Alternating current",
    "Give a lamp 1 V root mean square at 1 kHz and 0° phase.",
    "V rms = V peak / √2",
    "Build a new loop with a generator and a lamp. Your other circuits can stay connected.",
    "Set 1.4142 V peak at 1,000 Hz. Inspect the lamp.",
    "Root mean square gives the steady voltage that would heat the same resistor equally. Phase shifts a wave in time.",
    "alternating-current/chpt-1/measurements-ac-magnitude/",
  ],
  [
    "Current lag",
    "Reactance",
    "Create 100 Ω inductive reactance at 1 kHz in a driven loop.",
    "X = 2π f L",
    "Use a generator, resistor and coil.",
    "Set the coil to 15.9155 millihenries at 1,000 Hz.",
    "Coil voltage leads current by a quarter cycle. Impedance combines resistance with this frequency-dependent opposition.",
    "alternating-current/chpt-3/ac-inductor-circuits/",
  ],
  [
    "Quiet channel",
    "Filters",
    "Build a low-pass filter with a 1.6 kHz cutoff. Measure across the capacitor.",
    "f = 1 / (2π R C)",
    "Use a generator and a series resistor and capacitor.",
    "Use 1,000 Ω and 0.09947 microfarads at 1,600 Hz.",
    "Fast signals pass through a capacitor easily so little voltage appears across it. Across the resistor you get a high-pass response.",
    "alternating-current/chpt-8/low-pass-filters/",
  ],
  [
    "Half power",
    "Bode plots",
    "Find −3.01 dB and +45° across the high-pass resistor at 1 kHz.",
    "Gain = 20 log₁₀ |out / in|",
    "Open the sweep graph on a resistor in a filter.",
    "Use 1,000 Ω and 0.159155 microfarads at 1,000 Hz.",
    "Decibels express ratios on a logarithmic scale. At cutoff the output voltage ratio is 0.707. Half the power remains for equal loads.",
    "alternating-current/chpt-8/high-pass-filters/",
  ],
  [
    "In tune",
    "Resonance",
    "Tune a series loop to 1 kHz with quality factor 5.",
    "Q = 2π f₀ L / R",
    "At resonance coil and capacitor voltages cancel.",
    "Use 10 Ω, 7.95775 millihenries and 3.1831 microfarads at 1,000 Hz.",
    "Energy moves between magnetic and electric fields. Higher quality factor means a narrower peak.",
    "alternating-current/chpt-6/simple-series-resonance/",
  ],
  [
    "Equal partners",
    "Power transfer",
    "Deliver 10 mW to a matching 50 Ω lamp through 50 Ω of source resistance.",
    "P max = V rms² / (4R)",
    "Match the lamp to the source resistance.",
    "Use a 2 V peak generator and 50 Ω each for resistor and lamp.",
    "Equal resistances maximise power to the load. Half the power still heats the source.",
    "direct-current/chpt-10/maximum-power-transfer-theorem/",
  ],
  [
    "Signal boost",
    "Operational amplifiers",
    "Turn a 1 mV peak input into a 10 mV peak lamp signal.",
    "Gain = V out / V in",
    "Place a new generator anywhere. Select it in the amplifier’s input menu.",
    "Set the selected input generator to 0.001 V. Make a separate amplifier and lamp loop with gain 10.",
    "This ideal closed-loop model multiplies the input. Inverting reverses polarity. Output power comes from implicit supply rails.",
    "semiconductors/chpt-8/negative-feedback/",
  ],
  [
    "On the air",
    "Radio-frequency power",
    "Deliver 250 mW into a matched 50 Ω lamp at 1 MHz.",
    "P = V peak² / (2R)",
    "Build a new loop with the 50 Ω power amplifier and its own lamp.",
    "Use 1 V peak at 1,000,000 Hz and gain 10 into a 50 Ω lamp.",
    "The output model has 50 Ω internal resistance. A matched load receives half the open-circuit voltage.",
    "alternating-current/chpt-14/standing-waves-and-resonance/",
  ],
  [
    "The Ultrasound Lab",
    "Piezoelectric matching",
    "Tune the motional branch and match the transducer to the 50 Ω power amplifier for 250 mW.",
    "Z in = n² Z load",
    "Build another power stage like On the air. Cancel the static capacitance with a parallel coil on the amplifier side of the transformer.",
    "At 1 MHz set turns ratio 0.5 and shunt the primary with 0.00633257 millihenries. Use 1 V peak and gain 10.",
    "The Butterworth–Van Dyke model places 1 nanofarad across a series 200 Ω, 1 millihenry and 25.33 picofarad branch. At resonance this branch looks resistive. The transformer reflects 200 Ω as 50 Ω.",
    "alternating-current/chpt-6/simple-parallel-resonance/",
  ],
];
export function island(parts: Part[], p: Part) {
  let set = new Set([p.a, p.b]);
  for (let i = 0; i < parts.length; i++)
    for (let x of parts)
      if (set.has(x.a) || set.has(x.b)) {
        set.add(x.a);
        set.add(x.b);
      }
  return parts.filter((x) => set.has(x.a) && set.has(x.b));
}
// Follow each unbranched path from the positive rail to the return.
// Ideal wires merge contact points. Probes draw no current.
export function paths(parts: Part[], src: Part) {
  const nodes = new Map<string, string>();
  const root = (n: string): string => {
    const parent = nodes.get(n);
    return parent && parent !== n ? root(parent) : n;
  };
  for (const p of parts) if (p.k === "wire") nodes.set(root(p.a), root(p.b));
  const plus = root(src.a),
    minus = root(src.b);
  const edges = parts.filter(
    (p) => p !== src && !["wire", "meter", "scope", "sweep"].includes(p.k),
  );
  const at = (n: string) =>
    edges.filter((p) => root(p.a) === n || root(p.b) === n);
  const result: Part[][] = [];
  for (const first of at(plus)) {
    let n = plus,
      p: Part | undefined = first;
    const path: Part[] = [];
    while (p && !path.includes(p)) {
      path.push(p);
      n = root(p.a) === n ? root(p.b) : root(p.a);
      if (n === minus) {
        result.push(path);
        break;
      }
      if (n === plus) break;
      const next = at(n).filter((x) => x !== p);
      p = next.length === 1 ? next[0] : undefined;
    }
  }
  return result;
}

// Collapse wire nodes, then combine like elements without crossing a branch or source.
// Keep original members for meter checks, heating and rewards.
type Edge = Part & { members: Part[] };
const joins = (a: Part, b: Part) =>
  (a.a === b.a && a.b === b.b) || (a.a === b.b && a.b === b.a);
function equivalent(all: Part[], src: Part, mergeLoads = false) {
  const parent = new Map<string, string>();
  const node = (n: string): string =>
    parent.has(n) ? node(parent.get(n)!) : n;
  for (const p of all)
    if (p.k === "wire" && node(p.a) !== node(p.b))
      parent.set(node(p.a), node(p.b));
  const edges: Edge[] = all
    .filter((p) => !["scope", "meter", "sweep", "wire"].includes(p.k))
    .map((p) => ({
      ...p,
      k: mergeLoads && p.k === "lamp" ? "r" : p.k,
      a: node(p.a),
      b: node(p.b),
      members: [p],
    }))
    .filter((p) => p.a !== p.b);
  const source = edges.find((e) => e.id === src.id);
  if (!source) return [];
  let changed = true;
  while (changed) {
    changed = false;
    outer: for (let i = 0; i < edges.length; i++) {
      const a = edges[i];
      if (!["r", "l", "c"].includes(a.k)) continue;
      for (let j = i + 1; j < edges.length; j++) {
        const b = edges[j];
        if (a.k !== b.k) continue;
        const parallel = joins(a, b);
        const common = [a.a, a.b].find((n) => n === b.a || n === b.b);
        if (
          !parallel &&
          (common === undefined ||
            edges.some(
              (e) => e !== a && e !== b && (e.a === common || e.b === common),
            ))
        )
          continue;
        const sum = parallel === (a.k === "c");
        a.v = sum ? a.v + b.v : 1 / (1 / a.v + 1 / b.v);
        if (!parallel) {
          a.a = a.a === common ? a.b : a.a;
          a.b = b.a === common ? b.b : b.a;
        }
        a.members.push(...b.members);
        edges.splice(j, 1);
        changed = true;
        break outer;
      }
    }
  }
  return paths(edges, source) as Edge[][];
}
// Walk each lamp out to its two junctions. A shared feed or return may lie
// between the junctions and the battery. Two lamps in series share one path.
function parallelLamps(all: Part[], src: Part, good: (p: Part) => boolean) {
  const parent = new Map<string, string>();
  const node = (n: string): string =>
    parent.has(n) ? node(parent.get(n)!) : n;
  for (const p of all)
    if (p.k === "wire" && node(p.a) !== node(p.b))
      parent.set(node(p.a), node(p.b));
  const edges = all.filter(
    (p) =>
      !["scope", "meter", "sweep", "wire"].includes(p.k) &&
      node(p.a) !== node(p.b),
  );
  const pairs = new Set<string>();
  for (const lamp of edges.filter((p) => p.k === "lamp" && good(p))) {
    const walk = (n: string) => {
      let e = lamp;
      for (let i = 0; i < edges.length; i++) {
        if (n === node(src.a) || n === node(src.b)) return n;
        const rest = edges.filter(
          (p) => p !== e && (node(p.a) === n || node(p.b) === n),
        );
        if (rest.length !== 1) return n;
        e = rest[0];
        if (e.k !== "r") return undefined;
        n = node(e.a) === n ? node(e.b) : node(e.a);
      }
    };
    const a = walk(node(lamp.a)),
      b = walk(node(lamp.b));
    if (a === undefined || b === undefined || a === b) continue;
    const key = JSON.stringify([a, b].sort());
    if (pairs.has(key)) return true;
    pairs.add(key);
  }
  return false;
}
export function check(
  level: number,
  all: Part[],
  data: Data,
  hz: number,
  previouslyPaid = false,
) {
  const near = (x: number, y: number) =>
    Math.abs(x - y) <= Math.max(1e-6, Math.abs(y) * 0.002);
  let gen = all.find((p) => p.k === "gen");
  for (let src of all.filter(
    (p) =>
      (level === 11 && p.k === "battery") ||
      p.k ===
        (level < 6
          ? "battery"
          : level < 12
            ? "gen"
            : level === 12
              ? "amp"
              : "rf"),
  )) {
    let group = island(all, src).filter(
      (p) => !["wire", "meter", "scope", "sweep"].includes(p.k),
    );
    const lamps = group.filter((p) => p.k === "lamp"),
      local = island(all, src);
    const routes = () => equivalent(local, src);
    let I = (p: Part) => mag(data[p.id].i),
      U = (p: Part) => mag(data[p.id].u),
      P = (p: Part) => data[p.id].power;
    if (
      !data[src.id] ||
      (!I(src) && level !== 4 && level !== 5) ||
      (level !== 4 &&
        group.some((p) => ["r", "lamp"].includes(p.k) && P(p) > 0.5))
    )
      continue;
    const loadMatch = (p: Part) => near(p.v, 50);
    let pass = false;
    switch (level) {
      case 1:
        pass =
          near(U(src), 9) &&
          group.some((x) => x.k === "lamp" && near(I(x), 0.01));
        break;
      case 2: {
        const split = paths(all, src).some(
          (path) =>
            path.length === 3 &&
            path.filter((x) => x.k === "r").length === 2 &&
            path.some((x) => x.k === "lamp") &&
            path.every((x) => near(U(x), 3) && I(x) > 0),
        );
        const old =
          previouslyPaid &&
          paths(local, src).some(
            (path) =>
              path.length === 2 &&
              path.every((p) => p.k === "r") &&
              path.some((p) => near(U(p), 3)),
          );
        pass = near(U(src), 9) && (split || old);
        break;
      }
      case 3: {
        const parallel = parallelLamps(local, src, (p) => near(I(p), 0.01));
        const old =
          previouslyPaid &&
          near(I(src), 0.02) &&
          group.filter((x) => x !== src && near(I(x), 0.01) && near(U(x), 9))
            .length === 2;
        pass = near(U(src), 9) && (parallel || old);
        break;
      }
      case 4:
      case 5: {
        const target = level === 4 ? 0.01 : 0.001;
        const branch = timerBranches(all, src).find(
          (t) =>
            t.device.k === (level === 4 ? "c" : "l") &&
            Math.abs(t.seconds - target) <= target * 0.002,
        );
        if (branch) return [src, ...branch.path];
        break;
      }
      case 6:
        pass =
          near(hz, 1000) &&
          lamps.some(
            (p) =>
              near(U(p), Math.SQRT2) &&
              Math.abs(Math.sin(arg(data[p.id].u))) < 0.002,
          );
        break;
      case 7:
        pass =
          near(hz, 1000) &&
          (group.some(
            (p) => p.k === "l" && I(p) > 1e-10 && near(U(p) / I(p), 100),
          ) ||
            routes().some((path) =>
              path.some(
                (p) => p.k === "l" && near(2 * Math.PI * hz * p.v * 0.001, 100),
              ),
            ));
        break;
      case 8:
      case 9:
      case 10:
        // Test the transfer function at the requested frequency, even when the
        // player's generator is presently sweeping elsewhere.
        pass = equivalent(local, src, true).some((path) => {
          const r = path.find((p) => p.k === "r"),
            c = path.find((p) => p.k === "c"),
            l = path.find((p) => p.k === "l");
          if (!r || !c) return false;
          const w = 2 * Math.PI * (level === 8 ? 1600 : 1000);
          if (level === 10)
            return (
              path.length === 3 &&
              !!l &&
              near(hz, 1000) &&
              near(w * l.v * 0.001, 1e6 / (w * c.v)) &&
              near((w * l.v * 0.001) / r.v, 5)
            );
          return path.length === 2 && near(w * r.v * c.v * 1e-6, 1);
        });
        break;
      case 11:
        pass = routes().some(
          (path) =>
            path.length === 2 &&
            path.some((p) => p.k === "r" && near(p.v, 50)) &&
            path.some(
              (p) => p.k === "lamp" && loadMatch(p) && near(P(p), 0.01),
            ),
        );
        break;
      case 12:
        pass =
          !!gen &&
          near(gen.v, 0.001) &&
          lamps.some((m) => near(U(m), 0.01) && near(U(src), 0.01));
        break;
      case 13:
        pass =
          near(hz, 1e6) &&
          near(U(src) / I(src), 50) &&
          Math.abs(Math.sin(arg(data[src.id].u) - arg(data[src.id].i))) <
            0.002 &&
          lamps.some(
            (m) => loadMatch(m) && near(P(m), 0.25) && near(P(src), -0.25),
          );
        break;
      case 14:
        pass =
          near(hz, 1e6) &&
          near(U(src) / I(src), 50) &&
          Math.abs(Math.sin(arg(data[src.id].u) - arg(data[src.id].i))) <
            0.002 &&
          near(P(src), -0.25) &&
          group.some((z) => z.k === "piezo" && near(P(z), 0.25));
        break;
    }
    if (pass) return group;
  }
}

export function timerBranches(ps: Part[], src: Part) {
  return equivalent(ps, src, true).flatMap((edges) => {
    const stored = edges.filter((e) => e.k === "c" || e.k === "l");
    if (
      stored.length !== 1 ||
      edges.some((p) => !["r", "c", "l"].includes(p.k))
    )
      return [];
    const r = edges.filter((e) => e.k === "r").reduce((a, e) => a + e.v, 0);
    if (!r) return [];
    const { members: devices, v: size } = stored[0],
      device = devices[0];
    return [
      {
        src,
        device,
        devices,
        size,
        r,
        path: edges.flatMap((e) => e.members),
        seconds: device.k === "c" ? r * size * 1e-6 : (size * 0.001) / r,
      },
    ];
  });
}
