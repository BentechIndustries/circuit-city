import { check, jobs } from "./jobs";
import { solve, starter, mag, type Part } from "./sim";
import assert from "node:assert/strict";
let tests: [number, string, number, ...[string, number][]][] = [
  [0, "battery", 9, ["r", 600], ["lamp", 300]],
  [0, "battery", 9, ["r", 300], ["r", 300], ["lamp", 300]],
  [0, "battery", 9, ["lamp", 900], ["lamp", 900]],
  [0, "battery", 9, ["r", 1000], ["c", 10]],
  [0, "battery", 1, ["r", 100], ["l", 100]],
  [1000, "gen", Math.SQRT2, ["lamp", 300]],
  [1000, "gen", 1, ["r", 100], ["l", 100 / 2 / Math.PI]],
  [1600, "gen", 1, ["r", 1000], ["c", 1e3 / (3200 * Math.PI)]],
  [1000, "gen", 1, ["r", 1000], ["c", 1 / (2 * Math.PI)]],
  [1000, "gen", 1, ["r", 10], ["l", 50 / (2 * Math.PI)], ["c", 10 / Math.PI]],
  [1000, "gen", 2, ["r", 50], ["lamp", 50]],
  [1000, "amp", 10, ["lamp", 300]],
  [1e6, "rf", 10, ["lamp", 50]],
  [1e6, "rf", 10, ["piezo", 0.5], ["l", 1 / (16 * Math.PI ** 2)]],
];
tests.forEach(([hz, k, v, ...rest], j) => {
  let ps: Part[] = [{ id: 0, k, v, a: "0", b: "g" }];
  rest.forEach(([k, v], i) =>
    ps.push({
      id: i + 1,
      k,
      v,
      a: j === 2 || j === 13 ? "0" : String(i),
      b: j === 2 || j === 13 || i === rest.length - 1 ? "g" : String(i + 1),
    }),
  );
  if (j >= 11)
    ps.push({ id: 5, k: "gen", a: "x", b: "y", v: j === 11 ? 0.001 : 1 });
  let d = solve(ps, hz);
  assert(check(j + 1, ps, d, hz), jobs[j][0]);
  if (j === 3 || j === 4) {
    let tr = {};
    for (let i = 0; i < 500; i++)
      tr = solve(ps, 0, (j === 3 ? 0.01 : 0.001) / 500, tr);
    assert(
      Math.abs(mag(tr[1].u) / v - (j === 3 ? Math.exp(-1) : 1 - Math.exp(-1))) <
        0.001,
    );
  }
  ps[[5, 11].includes(j) ? 0 : j === 6 ? 2 : 1].v *= 1.5;
  assert(!check(j + 1, ps, solve(ps, hz), hz), jobs[j][0]);
  console.log("✓", jobs[j][0]);
});
let s = starter();
assert.equal(Math.round(mag(solve(s)[0].i) * 1e5), 750);
s[2].v = 600;
assert(check(1, s, solve(s), 0));
// Ideal short, disconnected plots, transient signs and frequency response.
assert.throws(() => solve([{ ...s[0] }, { ...s[0], id: 101, k: "wire" }]));
let filter: Part[] = [
  { k: "gen", v: 1, a: "a", b: "g", id: 0 },
  { k: "r", v: 1000, a: "a", b: "b", id: 1 },
  { k: "c", v: 1 / (2 * Math.PI), a: "b", b: "g", id: 2 },
];
let f = solve(filter, 1000);
assert(Math.abs(f[2].u[0] - 0.5) < 1e-8 && Math.abs(f[2].u[1] + 0.5) < 1e-8);
assert(Math.abs(f[1].u[0] - 0.5) < 1e-8 && Math.abs(f[1].u[1] - 0.5) < 1e-8);
assert(mag(solve(filter, 1)[2].u) > 0.999);
assert(mag(solve(filter, 1e6)[2].u) < 0.0011);
assert(
  Math.abs(
    solve([
      ...s,
      ...s.map((p) => ({ ...p, id: p.id + 40, a: "q" + p.a, b: "q" + p.b })),
    ])[45].power - 0.03,
  ) < 1e-8,
);
console.log("✓ Short protection, isolated loops, complex cutoff and sweep");

import { labs, hit } from "./labs";
assert.equal(labs.length, 34);
assert.equal(new Set(labs.map((l) => l.path)).size, 34);
const answers = [
  900, 600, 4, 6, 6, 3, 3, 1, 2, 3, -400, 3, 2, 500, 6, 0.25, 4, 1000, 1000, 2,
  1000, 1000, 2, 0.25, 1000, 1000, 5, 50, 3, 6, 9, 9, 0.5, 10,
];
labs.forEach((l, i) => {
  assert(l.values.includes(answers[i]), l.title);
  assert(hit(l, answers[i]), l.title);
  assert(!hit(l, l.values[0]), l.title);
  assert(
    l.values.every((x) => Number.isFinite(l.read(x))),
    l.title,
  );
});
console.log("✓ 34 linked exercises and their calculated targets");

// Play through the starter plot without removing the battery, lamp or existing resistor.
const originalLamp = s.find((p) => p.k === "lamp")!;
const divider = s.map((p) =>
  p.id === 2 ? { ...p, v: 300 } : p.id === 3 ? { ...p, k: "r", v: 300 } : p,
);
const both = divider.concat([
  { id: 11, k: "r", v: 600, a: "0,-1", b: "0,0" },
  { id: 12, k: "lamp", v: 300, a: "0,0", b: "0,1" },
]);
for (const [i, city] of [s, divider, both].entries()) {
  const d = solve(city);
  assert(city.includes(originalLamp));
  assert(Math.abs(mag(d[originalLamp.id].i) - 0.01) < 1e-10);
  for (let n = 1; n <= 3; n++) assert.equal(!!check(n, city, d, 0), n <= i + 1);
  if (i > 0)
    for (const id of [2, 3, 5]) assert(Math.abs(mag(d[id].u) - 3) < 1e-10);
  if (i === 2) assert(Math.abs(mag(d[0].i) - 0.02) < 1e-10);
}
const wrong = both.map((p) => (p.id === 11 ? { ...p, v: 900 } : p));
assert(!check(3, wrong, solve(wrong), 0));
assert(check(2, wrong, solve(wrong), 0));
console.log(
  "✓ First light → Perfect split → Double duty, three simultaneous payouts",
);

import { wireShort } from "./sim";
assert.equal(wireShort(both), undefined);
const jumper: Part[] = [
  { id: 80, k: "wire", v: 0, a: "0,-1", b: "0,0" },
  { id: 81, k: "wire", v: 0, a: "0,1", b: "0,0" },
];
for (const k of ["battery", "gen", "amp"]) {
  const bad = [...s.map((p) => (p.id === 0 ? { ...p, k } : p)), ...jumper];
  const fault = wireShort(bad)!;
  assert(fault.ideal);
  assert.deepEqual(fault.nodes, [
    "-1,-1",
    "0,-1",
    "0,0",
    "0,1",
    "-1,1",
    "-1,0",
  ]);
  assert(!wireShort(bad.slice(0, -1)));
}
const bypass = wireShort([
  ...s,
  { id: 92, k: "wire", a: "0,-1", b: "1,-1", v: 0 },
])!;
assert(!bypass.ideal && bypass.part.k === "r");
console.log(
  "✓ Short paths, interrupted wires, load bypass and valid parallel branches",
);
import { circuits, advance, match } from "./circuits";
import { buildable, riverX } from "./terrain";
import { questions } from "./labs";
assert.equal(questions.length, labs.length);
questions.forEach((q) => {
  assert.equal(q.length, 5);
  assert.equal(new Set(q.slice(1, 4)).size, 3);
});
for (let z = -10; z <= 10; z++) {
  const x = Math.floor(riverX(z, 0));
  assert(!buildable(x, z, x + 1, z, 0));
  assert(buildable(-9, z, -8, z, 0));
}
const city: Part[] = [
  ...both,
  ...s.map((p) => ({ ...p, id: 400 + p.id, a: "bad" + p.a, b: "bad" + p.b })),
  ...jumper.map((p) => ({ ...p, a: "bad" + p.a, b: "bad" + p.b })),
];
tests.forEach(([hz, k, v, ...rest], j) => {
  if (j < 3) return;
  const id = j * 10 + 100;
  city.push({ id, k, v, hz, input: id + 5, a: j + "A", b: j + "B" });
  if (j >= 11)
    city.push({
      id: id + 5,
      k: "gen",
      v: j === 11 ? 0.001 : 1,
      hz,
      a: j + "X",
      b: j + "Y",
    });
  rest.forEach(([k, v], i) =>
    city.push({
      id: id + i + 1,
      k,
      v,
      a: !i || j === 13 ? j + "A" : j + "N" + i,
      b: j === 13 || i === rest.length - 1 ? j + "B" : j + "N" + (i + 1),
    }),
  );
  const groups = circuits(city, 1000);
  groups.forEach((c) => advance(c, "", true));
  assert.equal(groups.filter((c) => c.fault).length, 1);
  for (let n = 1; n <= j + 1; n++)
    assert(match(groups, n, true), "after " + (j + 1) + " check " + n);
});
console.log(
  "✓ Campaign grows to 14 simultaneous contracts alongside an isolated short",
);
for (const [r, lamp, cap, ms] of [
  [900, 0, 10, 9],
  [900, 0, 2.22222, 2],
  [700, 300, 10, 10],
  [1000, 0, 10, 10],
  [1000, 300, 10, 13],
  [0, 1000, 10, 10],
]) {
  const parts: Part[] = [
    { id: 1, k: "battery", a: "a", b: "d", v: 9 },
    { id: 2, k: "c", a: "a", b: "b", v: cap },
  ];
  if (r) parts.push({ id: 3, k: "r", a: "b", b: lamp ? "c" : "d", v: r });
  if (lamp) parts.push({ id: 4, k: "lamp", a: r ? "c" : "b", b: "d", v: lamp });
  const [c] = circuits(parts, 1000);
  assert(Math.abs(c.tau * 1000 - ms) < 0.0001);
  for (const drain of [false, true]) {
    c.drain = drain;
    advance(c, "", true);
    assert.equal(!!match([c], 4), ms === 10);
    for (let i = 1; i < 120; i++) advance(c);
    assert(
      Math.abs(mag(c.readings[2].u) / 9 - (drain ? 0.368 : 0.632)) < 0.003,
    );
    assert.equal(Math.sign(c.readings[2].i[0]), drain ? -1 : 1);
    for (let i = 120; i < 600; i++) advance(c);
    assert.equal(mag(c.readings[2].i), 0);
    assert.equal(mag(c.readings[2].u), drain ? 0 : 9);
    assert.equal(!!match([c], 4), ms === 10);
  }
}
console.log(
  "✓ Timer diagnostics, lamp resistance, opposing currents and steady limits",
);
import { cost, income, reward } from "./sim";
assert.equal(income(3, 2), 8);
let cash = 150;
const builds = [
  "battery lamp r",
  "r",
  "r lamp",
  "battery r c",
  "battery r l",
  "gen lamp",
  "gen r l",
  "gen r c",
  "gen r c",
  "gen r l c",
  "gen r lamp",
  "gen amp lamp",
  "gen rf lamp",
  "rf piezo l",
];
builds.forEach((parts, i) => {
  cash -=
    (i ? 100 : 0) +
    (i === 0 ? 7 : i < 3 ? 0 : 8) * cost.wire +
    parts.split(" ").reduce((sum, k) => sum + cost[k], 0);
  assert(cash >= 0, "Insufficient funds for " + jobs[i][0]);
  cash += reward(i + 1);
});
console.log(
  "✓ All 14 builds funded without bonuses, salvage or recurring income",
);
