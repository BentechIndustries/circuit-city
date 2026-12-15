import { check, timerBranches } from "./jobs";
import { solve, mag, type Data, type Part } from "./sim";

export function partition(parts: Part[]) {
  const adj = new Map<string, Part[]>();
  for (const p of parts)
    for (const n of [p.a, p.b]) {
      if (!adj.has(n)) adj.set(n, []);
      adj.get(n)!.push(p);
    }
  const seen = new Set<Part>(),
    groups: Part[][] = [];
  for (const p of parts)
    if (!seen.has(p)) {
      const group = [p];
      seen.add(p);
      for (const edge of group)
        for (const n of [edge.a, edge.b])
          for (const q of adj.get(n)!)
            if (!seen.has(q)) {
              seen.add(q);
              group.push(q);
            }
      groups.push(group);
    }
  return groups;
}
export function timers(ps: Part[]) {
  return ps
    .filter((p) => p.k === "battery")
    .flatMap((src) => timerBranches(ps, src));
}
export type Circuit = ReturnType<typeof circuits>[number];
export function circuits(parts: Part[], defaultHz: number) {
  const gens = parts.filter((p) => p.k === "gen");
  return partition(parts).map((group) => {
    const amp = group.find((p) => p.k === "rf" || p.k === "amp");
    const local = group.find((p) => p.k === "gen");
    const gen =
      local ||
      (amp ? gens.find((p) => p.id === amp.input) || gens[0] : undefined);
    const ps = gen && !local ? [gen, ...group] : group;
    const hz =
      gen || amp || group.some((p) => p.k === "piezo")
        ? gen?.hz || defaultHz
        : 0;
    const timersHere = hz ? [] : timers(group);
    const dynamic = !hz && group.some((p) => p.k === "c" || p.k === "l");
    const tau = Math.max(0, ...timersHere.map((t) => t.seconds)) || 0.001;
    return {
      ps,
      group,
      gen,
      hz,
      dynamic,
      tau,
      timersHere,
      steps: 0,
      readings: {} as Data,
      fault: "",
      drain: false,
    };
  });
}
export function advance(c: Circuit, event = "", reset = false) {
  if (reset) {
    c.steps = 0;
    c.fault = "";
    c.readings = {};
  } else if (c.fault || !c.dynamic || c.steps >= 600) return;
  try {
    if (c.hz && c.ps.some((p) => p.k === "battery"))
      throw Error("Keep the generator separate from the battery.");
    if (c.ps.filter((p) => p.k === "gen").some((p) => p.hz && p.hz !== c.hz))
      throw Error("Use one frequency per connected loop.");
    if (c.drain && reset) {
      // A series capacitor bank has floating internal nodes at steady state.
      // Approach the charged state with a long implicit step to preserve charge balance.
      c.readings = solve(c.ps, 0, c.tau * 1e6, {}, event);
    }
    const ps = c.drain
      ? c.ps.map((p) => (p.k === "battery" ? { ...p, v: 0 } : p))
      : c.ps;
    c.readings = solve(
      ps,
      c.hz,
      c.dynamic ? c.tau / 120 : 0,
      c.readings,
      event,
    );
    if (c.dynamic) c.steps++;
    if (c.steps === 600 && c.timersHere.length) {
      // Five time constants is 99.3%. Finish at the exact DC limit in simple loops.
      try {
        const final = solve(ps, 0, 0, {}, event);
        if (
          c.timersHere.every(
            (t) =>
              t.device.k !== "c" ||
              (t.devices.length === 1 &&
                Math.abs(
                  mag(final[t.device.id].u) -
                    (c.drain ? 0 : t.src.v * (event === "Surge" ? 1.1 : 1)),
                ) < 1e-6),
          )
        )
          c.readings = final;
      } catch {}
    }
  } catch (e) {
    c.fault = (e as Error).message;
    c.readings = {};
  }
}
export function match(groups: Circuit[], level: number, paid = false) {
  for (const c of groups) {
    if (
      c.fault ||
      !c.group.some(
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
      )
    )
      continue;
    const result = check(level, c.ps, c.readings, c.hz, paid);
    if (result) return result;
  }
}
