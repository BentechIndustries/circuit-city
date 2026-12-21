import { Bench } from "./Bench";
import { circuits, advance, match, type Circuit } from "./circuits";
import { buildable } from "./terrain";
import { wireShort, income, reward } from "./sim";
import { TriangleAlert } from "lucide-react";
import { createPortal } from "react-dom";
import { labs, primers } from "./labs";
import { pages, Sketch } from "./lessons";
import { CircuitSketch } from "./diagrams";
import { tone as bell, updateAudio, editSound } from "./audio";
import React from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  Star,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Settings,
  Pause,
  Play,
  FastForward,
  ClipboardList,
  ChevronRight,
  Lightbulb,
  MousePointer2,
  Eraser,
  Plus,
  Minus,
  RotateCw,
  Scan,
  Layers,
  BookOpen,
  FlaskConical,
  ChartSpline,
  X,
  Check,
  Lock,
  Undo2,
  Redo2,
  Mountain,
  Coins,
  ArrowRight,
  ChevronDown,
  Clock3,
  Activity,
  Expand,
  GraduationCap,
  HelpCircle,
  Grid2x2,
} from "lucide-react";
import { createWorld, point } from "./world";
import {
  mag,
  arg,
  solve,
  defaults,
  unlock,
  cost,
  names,
  type Part,
  type Data,
} from "./sim";
import { check, jobs, island } from "./jobs";
import "@fontsource-variable/nunito-sans";
import "./style.css";
const fresh = () => ({
  parts: [] as Part[],
  tutorial: 0,
  page: 0,
  studied: [] as number[],
  money: 150,
  level: 1,
  done: [] as number[],
  land: 0,
  hz: 1000,
  day: 0,
  sound: true,
  brightness: 70,
  cycle: true,
  labels: true,
  elevation: false,
  bonus: 0,
  stars: 0,
});
let s: ReturnType<typeof fresh> =
  JSON.parse(localStorage.getItem("ccity4") || "null") || fresh();
let sandbox = false,
  menu = true,
  finishedGuide = false,
  archives = false;
function launch(kind: string) {
  const existing = localStorage.getItem("ccity4");
  sandbox = kind === "sandbox";
  if (!sandbox && kind !== "resume" && existing) {
    const old = JSON.parse(existing);
    if (old.parts.length || old.done.length || old.land)
      localStorage.setItem("city-" + Date.now(), existing);
  }
  if (sandbox)
    s = {
      ...fresh(),
      sound: s.sound,
      ...JSON.parse(localStorage.getItem("ccSandbox") || "{}"),
      level: 14,
      tutorial: -1,
    };
  else if (kind === "resume" && existing) s = JSON.parse(existing);
  else if (kind.startsWith("city-")) {
    s = JSON.parse(localStorage.getItem(kind)!);
    localStorage.removeItem(kind);
  } else if (kind !== "resume")
    s = {
      ...fresh(),
      tutorial: kind === "tutorial" ? 0 : -1,
      sound: s.sound,
      brightness: s.brightness,
      cycle: s.cycle,
    };
  menu = false;
  finishedGuide = false;
  archives = false;
  job = s.level;
  history = [];
  future = [];
  solution = undefined;
  pred = undefined;
  networks = [];
  event = "";
  end = false;
  time = lastPay = lastSave = 0;
  nextEvent = 160;
  speed = 1;
  msgTime = 0;
  world.control("home");
  run(true);
  choose("");
  save();
}
function home() {
  save();
  if (sandbox)
    s = JSON.parse(localStorage.getItem("ccity4") || "null") || fresh();
  sandbox = false;
  menu = true;
  archives = false;
  panel = tool = start = "";
  world.control("home");
  world.rebuild([], 0);
  draw();
}
function Menu() {
  const has = !!localStorage.getItem("ccity4");
  const old = Object.keys(localStorage)
    .filter((x) => /^city-\d+$/.test(x))
    .sort()
    .reverse();
  return (
    <main className="menu">
      <div className="welcome">
        <div className="crest">
          <Zap fill="#ffda63" size={38} />
        </div>
        <h1>Circuit City</h1>
        {archives ? (
          <>
            <h3>Saved cities</h3>
            {old.map((key) => {
              const city = JSON.parse(localStorage.getItem(key)!);
              return (
                <button key={key} onClick={() => launch(key)}>
                  {jobs[city.level - 1][0]} · {money(city.money)}
                </button>
              );
            })}
            <button
              onClick={() => {
                archives = false;
                draw();
              }}
            >
              Back
            </button>
          </>
        ) : (
          <>
            {has && (
              <button className="resume" onClick={() => launch("resume")}>
                <ArrowRight />
                Continue{" "}
                <small>{guided() ? "Tutorial" : jobs[s.level - 1][0]}</small>
              </button>
            )}
            <button className="play" onClick={() => launch("play")}>
              <Play fill="currentColor" />
              Play <small>Empty plot</small>
            </button>
            <button onClick={() => launch("sandbox")}>
              <Grid2x2 />
              Sandbox{" "}
              <small>
                {localStorage.getItem("ccSandbox") ? "Resume · " : ""}Unlimited
                funds
              </small>
            </button>
            <button onClick={() => launch("tutorial")}>
              <BookOpen />
              Tutorial <small>Build your first loop</small>
            </button>
            <button onClick={() => study(-1)}>
              <FlaskConical /> Lessons <small>Choose any topic</small>
            </button>
            {old.length > 0 && (
              <button
                className="old"
                onClick={() => {
                  archives = true;
                  draw();
                }}
              >
                Saved cities
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}
const lessons = [
  [
    "battery",
    "-1,-1",
    "-1,0",
    "Place a battery",
    "Build in the gaps between dots. Use Select to pan, scroll to zoom and Shift-drag to rotate.",
  ],
  [
    "lamp",
    "2,0",
    "2,1",
    "Add a lamp",
    "Place the lamp between the next two dots. Each part costs money from your budget.",
  ],
  [
    "wire",
    "-1,-1",
    "2,-1",
    "Run a wire",
    "Connect the top row. Orange marks 9 volts here. Blue marks zero.",
  ],
  [
    "wire",
    "2,-1",
    "2,0",
    "Reach the lamp",
    "Wire continues from your last dot. Click the next marker to turn the corner.",
  ],
  [
    "wire",
    "2,1",
    "-1,1",
    "Build the return",
    "Start again below the lamp. Press Escape to end a wire run at any time.",
  ],
  [
    "wire",
    "-1,1",
    "-1,0",
    "Close the loop",
    "Join the last gap. Moving dots show current. Watch the lamp light up.",
  ],
  [
    "r",
    "0,-1",
    "1,-1",
    "Limit the current",
    "Click the highlighted wire to insert a resistor.",
  ],
  [
    "",
    "",
    "",
    "Tune the resistance",
    "Click the striped resistor. Slide its resistance down until the lamp reaches 10 milliamps. Watch the reading change.",
  ],
];
const guided = () => Number.isInteger(s.tutorial) && s.tutorial >= 0;
let experiment = -1;
const coach = () => (guided() ? pages[s.tutorial]?.[s.page || 0] : undefined);
const practiceLog: number[] = JSON.parse(
  localStorage.getItem("ccBuilds") || "[]",
);
const studied = (i: number) => practiceLog.includes(i);
const pending = () =>
  labs.findIndex((l, i) => l.level <= s.level && !studied(i));
function study(which: number) {
  experiment = which;
  panel = "study";
  tool = start = "";
  sel = -1;
  draw();
}
function Coaching() {
  const [title, explanation, next, kind, wrong, reason] = coach()!;
  const [reply, set] = React.useState("");
  function advance() {
    if (wrong && !reply) {
      tone(659.26, 0.28, 0.065);
      tone(987.77, 0.49, 0.055, 0.095);
      tone(1318.51, 0.42, 0.017, 0.11);
      set(
        "Correct. " +
          (kind === "units"
            ? "Milliamps tell you the rate of flow."
            : "Extra resistance reduces current at the same voltage."),
      );
      return;
    }
    s.page = (s.page || 0) + 1;
    save();
    tone();
    draw();
  }
  return (
    <div className="paper contract guide coach">
      <div className="heading">
        First light · {s.tutorial === 0 ? "Getting started" : "Field lesson"}
      </div>
      <h2>{title}</h2>
      <p>{explanation}</p>
      <Sketch kind={kind} />
      {reply && <p aria-live="polite">{reply}</p>}
      {wrong && !reply ? (
        <div className="choices">
          {[next, wrong].sort().map((option) => (
            <button
              key={option}
              onClick={() => (option === next ? advance() : set(reason!))}
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <button className="primary" onClick={advance}>
          {reply ? "Continue" : next} <ChevronRight />
        </button>
      )}
      <div className="row">
        {s.page > 0 ? (
          <button
            onClick={() => {
              s.page--;
              save();
              draw();
            }}
          >
            Back
          </button>
        ) : (
          <span />
        )}
        <button onClick={leaveGuide}>Skip tutorial</button>
      </div>
    </div>
  );
}
function practice() {
  save();
  launch("tutorial");
}
function leaveGuide() {
  s.tutorial = -1;
  solution = undefined;
  choose("");
  save();
}
let speed = 1,
  tool = "",
  start = "",
  sel = -1,
  panel = "",
  hint = 0,
  job = s.level,
  msg = "",
  msgTime = 0,
  now = 0,
  phase = 0,
  night = 0,
  event = "",
  eventTime = 0,
  nextEvent = 160,
  pred: number | undefined,
  err = "",
  time = 0,
  rate = 0,
  scale = 9,
  mode = "Time",
  end = false;
let data: Data = {},
  history: Part[][] = [],
  future: Part[][] = [],
  ac: Part[] = [],
  dc: Part[] = [],
  wave: number[] = [],
  sweep: number[][] = [],
  solution: Part[] | undefined,
  live: number[] = [],
  lastPay = 0,
  lastSave = 0;
const root = createRoot(document.querySelector("#root")!),
  map = document.getElementById("world")!;
function tone(f = 550, len = 0.1, vol = 0.05, delay = 0) {
  if (s.sound) bell(f, len, vol, delay);
}
function chord() {
  if (!s.sound) return;
  const cue = new Audio("/complete.mp3");
  cue.volume = 0.45;
  cue.play().catch(() => synthChord());
}
function synthChord() {
  [392, 494, 587, 784, 988].forEach((n, i) => tone(n, 0.66, 0.065, i * 0.1));
}
function notify(t: string) {
  msg = t;
  msgTime = performance.now() + 3400;
}
function save() {
  try {
    if (menu) return;
    localStorage.setItem(sandbox ? "ccSandbox" : "ccity4", JSON.stringify(s));
  } catch {
    notify("Storage full. Save unavailable.");
  }
}
function money(n: number) {
  return "£" + Math.round(n).toLocaleString("en-GB");
}
const num = (n: number) => Number(n.toPrecision(5)),
  fmt = (n: number, u: string) =>
    Math.abs(n) < 1e-11
      ? "0 " + u
      : Math.abs(n) >= 1e6
        ? num(n / 1e6) + " M" + u
        : Math.abs(n) >= 1000
          ? num(n / 1000) + " k" + u
          : Math.abs(n) < 0.000999
            ? num(n * 1e6) + " µ" + u
            : Math.abs(n) < 0.999
              ? num(n * 1000) + " m" + u
              : num(n) + " " + u;
const unit: Record<string, string> = {
  r: "Ω",
  lamp: "Ω",
  battery: "V",
  gen: "V",
  l: "mH",
  c: "µF",
  amp: "×",
  rf: "×",
  piezo: "ratio",
};
const value = (p: Part) =>
  ["r", "lamp", "gen", "battery"].includes(p.k)
    ? fmt(p.v, unit[p.k])
    : num(p.v) + " " + unit[p.k];
const selected = () => s.parts.find((x) => x.id === sel);
function spend(n: number) {
  if (sandbox) return true;
  if (s.money < n) {
    notify(
      "Need " + money(n - s.money) + " more. Salvage parts or collect income.",
    );
    return false;
  }
  s.money -= n;
  return true;
}
function open(k = "") {
  panel = panel === k ? "" : k;
  start = tool = "";
  if (panel !== "inspect") sel = -1;
  hint = 0;
  tone();
  draw();
}
function choose(k: string) {
  blocked = undefined;
  panel = "";
  sel = -1;
  start = "";
  tool = k;
  tone();
  draw();
}
function inspect(id: number) {
  if (
    guided() &&
    (coach() || s.tutorial !== 7 || s.parts.find((x) => x.id === id)?.k !== "r")
  ) {
    notify("Follow the highlighted step or skip the tutorial.");
    return;
  }
  sel = id;
  tool = start = "";
  panel = "inspect";
  mode = selected()?.k === "sweep" ? "Sweep" : "Time";
  graph();
  tone();
  draw();
}
function graph() {
  let p = selected();
  wave = [];
  sweep = [];
  if (!p) return;
  const c = network(p);
  if (!c || c.fault) return;
  try {
    if (c.gen) {
      for (let i = 0; i <= 100; i++) {
        const f = 10 ** (i * 0.08),
          d = solve(c.ps, f),
          z = d[p.id].u;
        let angle = ((arg(z) - arg(d[c.gen.id].u)) * 180) / Math.PI;
        sweep.push([
          Math.max(-80, 20 * Math.log10(mag(z) / c.gen.v)),
          ((angle + 540) % 360) - 180,
        ]);
      }
    } else if (c.dynamic) {
      const copy = { ...c };
      for (let i = 0; i < 600; i++) {
        advance(copy, event, i === 0);
        if (i % 4 === 0 || i === 599)
          wave.push(
            p.k === "c" ? mag(copy.readings[p.id].u) : copy.readings[p.id].u[0],
          );
      }
    } else wave = [data[p.id].u[0], data[p.id].u[0]];
  } catch {}
}
let blocked: ReturnType<typeof wireShort>,
  existing: ReturnType<typeof wireShort>;
let networks: Circuit[] = [],
  previousEvent = "",
  lastHeat = -5000;
const network = (p?: Part) => networks.find((c) => c.group.includes(p!));
function publish() {
  const next: Data = {};
  let hot = false;
  for (const c of networks)
    for (const p of c.group) {
      const d = c.readings[p.id];
      if (!d) continue;
      next[p.id] = d;
      if (p.k === "c") {
        const timer = c.timersHere.find((t) => t.devices.includes(p));
        d.full = (timer?.src.v || scale) * (event === "Surge" ? 1.1 : 1);
        if (timer && timer.devices.length > 1 && timer.size < p.v)
          d.full *= timer.size / p.v;
      }
      if (
        ["r", "lamp"].includes(p.k) &&
        d.power > 0.5 &&
        !(data[p.id]?.power > 0.5)
      )
        hot = true;
    }
  if (hot && s.sound && now - lastHeat > 1200) {
    editSound("heat");
    lastHeat = now;
  }
  data = next;
  if (s.elevation)
    scale =
      Math.max(
        0.000001,
        ...Object.values(data).flatMap((d) => [mag(d.a), mag(d.b)]),
      ) || 9;
  if (!s.parts.length) scale = 9;
  err = networks.find((c) => c.fault)?.fault || "";
}
function replay(c: Circuit, drain = false) {
  c.drain = drain;
  advance(c, event, true);
  if (s.sound && c.timersHere.some((t) => t.device.k === "c"))
    editSound(drain ? "discharge" : "charge");
  phase = 0;
  publish();
  graph();
  draw();
}
function run(reset = false) {
  if (reset) {
    existing = wireShort(s.parts);
    blocked = undefined;
    let charge = false;
    networks = circuits(s.parts, s.hz).map((c) => {
      const old =
        previousEvent === event &&
        networks.find(
          (n) =>
            n.ps.length === c.ps.length && c.ps.every((p, i) => p === n.ps[i]),
        );
      if (old) return old;
      advance(c, event, true);
      if (
        !c.fault &&
        c.timersHere.some(
          (t) =>
            t.device.k === "c" &&
            !networks.some((n) =>
              n.timersHere.some((o) => o.device.id === t.device.id),
            ),
        )
      )
        charge = true;
      return c;
    });
    previousEvent = event;
    if (charge && s.sound) editSound("charge");
    ac = networks.filter((c) => c.hz).flatMap((c) => c.group);
    dc = networks.filter((c) => !c.hz).flatMap((c) => c.group);
    const sources = s.parts.filter((p) => ["gen", "battery"].includes(p.k));
    scale = sources.length ? Math.max(0.001, ...sources.map((p) => p.v)) : 9;
    world.rebuild(s.parts, s.land);
  } else for (const c of networks) advance(c, event);
  publish();
  if (reset) graph();
}
const total = (ps: Part[]) =>
  ps.reduce((v, p) => v + cost[p.k] + (p.q ? 20 : 0), 0);
function edit(ps: Part[], undo = false) {
  const fault = wireShort(ps);
  if (
    fault?.ideal &&
    ps.length >= s.parts.length &&
    circuits(ps, s.hz).some((c) => {
      const problem = wireShort(c.group);
      if (!problem?.ideal) return false;
      const old = network(s.parts.find((p) => p.id === problem.part.id));
      return !old || wireShort(old.group)?.part.id !== problem.part.id;
    })
  ) {
    blocked = fault;
    start = "";
    tone(330, 0.17, 0.06);
    tone(220, 0.24, 0.045, 0.12);
    draw();
    return false;
  }
  if (!spend(total(ps) - total(s.parts))) return false;
  if (!undo) {
    history.push(s.parts);
    if (history.length > 100) history.shift();
    future = [];
  }
  const change =
    ps.length < s.parts.length
      ? "salvage"
      : ps.some((p) => !s.parts.some((q) => p.id === q.id))
        ? "build"
        : null;
  s.parts = ps;
  run(true);
  save();
  if (s.sound && change) editSound(change);
  return true;
}
function undo(redo = false) {
  if (guided()) return;
  let a = redo ? future : history,
    b = redo ? history : future;
  if (!a.length) return;
  let old = s.parts;
  if (edit(a.at(-1)!, true)) {
    a.pop();
    b.push(old);
    choose("");
  }
}
function pick(
  node: string,
  id?: number,
  from?: string,
  multi = false,
  wires?: number[],
) {
  if (menu || coach()) return;
  blocked = undefined;
  if (guided() && s.tutorial < 7) {
    const [k, a, b] = lessons[s.tutorial];
    if (tool !== k) {
      notify("Choose " + names[k] + " below.");
      return;
    }
    if (!from && node === a) {
      start = a;
      tone();
      draw();
      return;
    }
    if ((from || start) !== a || node !== b) {
      if (
        k === "r" &&
        s.parts.some((p) => p.id === id && p.a === a && p.b === b)
      ) {
        from = a;
        node = b;
      } else {
        start = "";
        notify("Connect marker 1 to marker 2.");
        return;
      }
    }
    from = a;
    start = "";
  }
  if (tool === "erase") {
    if (wires) {
      if (
        wires.length &&
        edit(s.parts.filter((p) => p.k !== "wire" || !wires.includes(p.id)))
      )
        notify("Salvaged " + wires.length + " wires • Undo to restore");
      return;
    }
    if (id != null) edit(s.parts.filter((p) => p.id !== id));
    return;
  }
  if (!tool) {
    if (id != null) inspect(id);
    else open();
    return;
  }
  if (
    id != null &&
    !from &&
    !start &&
    s.parts.find((p) => p.id === id)?.k === "wire" &&
    tool !== "wire"
  ) {
    let w = s.parts.find((p) => p.id === id)!;
    from = w.a;
    node = w.b;
  }
  let a = from || start;
  if (!a) {
    start = node;
    notify("Click the next dot to draw a wire.");
    tone();
    return;
  }
  if (a === node) {
    start = "";
    return;
  }
  let ps = [...s.parts],
    cur = point(a),
    dest = point(node);
  if (tool !== "wire" && cur.distanceTo(dest) > 1.01) {
    notify("Parts fit between neighbouring dots.");
    start = "";
    return;
  }
  let serial = Date.now();
  while (!cur.equals(dest)) {
    let b = cur.clone();
    if (b.x !== dest.x) b.x += Math.sign(dest.x - b.x);
    else b.z += Math.sign(dest.z - b.z);
    if (!buildable(cur.x, cur.z, b.x, b.z, s.land)) {
      notify("Choose dry ground inside the grid.");
      start = "";
      return;
    }
    let n = b.x + "," + b.z;
    let old = ps.find(
      (p) => (p.a === a && p.b === n) || (p.a === n && p.b === a),
    );
    if (old && old.k !== "wire" && tool !== "wire") {
      notify("Salvage that component first.");
      start = "";
      return;
    }
    if (!old || tool !== "wire") {
      ps = ps.filter((x) => x !== old);
      ps.push({
        input: ["amp", "rf"].includes(tool)
          ? ps.filter((p) => p.k === "gen").at(-1)?.id
          : undefined,
        k: tool,
        a,
        b: n,
        id: serial++,
        v: defaults[tool],
      });
    }
    cur = b;
    a = n;
  }
  start = "";
  if (edit(ps)) {
    if (guided()) {
      s.tutorial++;
      s.page = 0;
      msgTime = 0;
      choose(lessons[s.tutorial][0] === tool ? tool : "");
      if (tool === "wire" && lessons[s.tutorial][1] === node) start = node;
      save();
    } else if (tool !== "wire") {
      if (!multi) choose("");
    } else {
      start = node;
      msgTime = 0;
      draw();
    }
  }
}
const world = createWorld(map, pick);
world.rebuild([], 0);

function claim() {
  solution = sandbox ? undefined : match(networks, job);
  if (!solution || s.done.includes(job)) return;
  finishedGuide = guided();
  s.tutorial = -1;
  let bonus =
    (solution.length <= 3 ? 25 : 0) +
    (solution.reduce((a, p) => a + Math.max(0, data[p.id].power), 0) < 0.1
      ? 20
      : 0) +
    (pred != null && Math.abs(pred - mag(data[solution[0].id].i) * 1000) < 0.02
      ? 75
      : 0);
  if (solution.some((p) => p.q)) bonus += 15;
  s.bonus = bonus;
  pred = undefined;
  s.money += reward(job) + bonus;
  s.done.push(job);
  s.stars++;
  panel = "won";
  end = job === 14;
  chord();
  save();
  draw();
}
function unlockLabel(n: number) {
  if (n === 1) return "Battery, Lamp, Wire, Resistor";
  if (n === 2) return "Meter";
  return Object.keys(unlock)
    .filter((k) => unlock[k] === n)
    .map((k) => names[k])
    .join(", ");
}
function research() {
  if (!s.done.includes(s.level) || s.level === 14) return;
  if (!spend(100)) return;
  job = ++s.level;
  if (job === 4) {
    world.control("home");
    world.control("zoom", 0.64);
  }
  solution = undefined;
  pred = undefined;
  hint = 0;
  open("");
  chord();
  save();
  notify(
    job === 4
      ? "Zoom out and pan • Build on any dry grid square"
      : unlockLabel(job)
        ? "Unlocked " +
          unlockLabel(job) +
          (job >= 4 ? " • Open More to build" : " • Added to toolbar")
        : "Research unlocked • " + jobs[job - 1][1],
  );
}
function exportCards() {
  let rows = [
    ["Front", "Back"],
    ...labs
      .filter((l) => l.level <= s.level)
      .map((l) => [l.title, l.text + " " + l.formula]),
    ...jobs.slice(0, s.level).map((j) => [j[1], j[3] + " — " + j[6]]),
  ];
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        rows
          .map((row) =>
            row.map((c) => '"' + c.replaceAll('"', '""') + '"').join(","),
          )
          .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "Circuit City.csv";
  a.click();
}
function field(
  label: string,
  v: number,
  fn: (x: number) => void,
  min = 0.000001,
  max = 1e9,
) {
  return (
    <label>
      {label}
      <input
        key={label + sel}
        ref={(el) => {
          if (el && document.activeElement !== el && el.value !== String(v))
            el.value = String(v);
        }}
        onInput={(e) => {
          const x = e.currentTarget.valueAsNumber;
          if (Number.isFinite(x) && x >= min && x <= max && x !== v) {
            fn(x);
            draw();
          }
        }}
        type="number"
        min={min === 0.000001 ? 0 : min}
        max={max}
        step={label.includes("Ω") ? 1 : "any"}
        defaultValue={v}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onBlur={(e) => {
          let x = e.currentTarget.valueAsNumber;
          if (!Number.isFinite(x) || x < min || x > max)
            e.currentTarget.value = String(v);
        }}
      />
    </label>
  );
}
function Chart({ p }: { p: Part }) {
  const c = network(p)!,
    step = c.tau,
    elapsed = (c.steps * step) / 120;
  let d = data[p.id];
  if (!d) return null;
  const signal = ac.includes(p),
    sw = signal && mode === "Sweep";
  let series = signal
    ? Array.from(
        { length: 151 },
        (_, i) => mag(d.u) * Math.cos((i / 150) * 4 * Math.PI + arg(d.u)),
      )
    : wave;
  const max = Math.max(...series.map(Math.abs), 0.000001),
    pts = (a: number[], f: (x: number) => number) =>
      a.map((x, i) => (i / (a.length - 1)) * 280 + "," + f(x)).join(" ");
  return (
    <>
      <div className="row">
        <b>{sw ? "Frequency sweep" : "Oscilloscope"}</b>
        {signal && (
          <button onClick={() => (mode = sw ? "Time" : "Sweep")}>
            {sw ? "Time" : "Sweep"}
          </button>
        )}
      </div>
      <div className="graph">
        <small>
          {sw
            ? "Gain −80 to +40 decibels • Phase ±180°"
            : fmt(max / 2, "V") + " per division"}
        </small>
        <svg viewBox="0 0 280 104">
          {[0, 26, 52, 78, 104].map((y) => (
            <path key={y} d={"M0 " + y + "h280"} stroke="#50636c" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={"M" + i * 35 + " 0v104"} stroke="#425762" />
          ))}
          <polyline
            fill="none"
            stroke="#67ebbe"
            strokeWidth="2.4"
            points={
              sw
                ? pts(
                    sweep.map((a) => a[0]),
                    (x) => ((40 - x) * 104) / 120,
                  )
                : pts(series, (x) => 52 - (52 * x) / max)
            }
          />
          {c.timersHere.length > 0 && (
            <path d="M56 0V104" stroke="#ffcf75" strokeDasharray="4 4" />
          )}
          {sw ? (
            <polyline
              fill="none"
              stroke="#ffa644"
              strokeWidth="2"
              points={pts(
                sweep.map((a) => a[1]),
                (x) => 52 - (x * 52) / 180,
              )}
            />
          ) : (
            <circle
              fill="#fff5a8"
              r="4"
              cx={
                signal
                  ? (phase / (4 * Math.PI)) * 280
                  : Math.min(280, (elapsed / step) * 56)
              }
              cy={
                52 -
                (52 *
                  (signal
                    ? mag(d.u) * Math.cos(phase + arg(d.u))
                    : p.k === "c"
                      ? mag(d.u)
                      : d.u[0])) /
                  max
              }
            />
          )}
        </svg>
        <small>
          {sw
            ? "1 Hz　 100 Hz　10 kHz　1 MHz　100 MHz"
            : "0  →  " +
              fmt(signal ? 2 / c.hz : 5 * step, "s") +
              "  ·  Voltage over time"}
        </small>
      </div>
      {!!c.timersHere.length && (
        <small>
          Gold line · one time constant ({fmt(step, "s")}). Full width · five
          time constants.
        </small>
      )}
      {sw && (
        <small>
          Green shows voltage gain. Orange shows phase relative to this
          circuit’s generator.
        </small>
      )}
    </>
  );
}
function lesson(n: number) {
  let j = jobs[n - 1];
  return (
    <section>
      <b>{j[1]}</b>
      <CircuitSketch n={n} />
      <div className="diagram">
        <i /> <strong>{j[3]}</strong>
        <i />
      </div>
      <p>{j[6]}</p>
      <a
        href={"https://www.allaboutcircuits.com/textbook/" + j[7]}
        target="_blank"
      >
        All About Circuits ↗
      </a>
    </section>
  );
}
function CapInfo({ c, p }: { c: Circuit; p: Part }) {
  const t = c.timersHere.find((x) => x.devices.includes(p))!,
    d = data[p.id];
  if (!d) return null;
  const fraction = Math.min(100, (mag(d.u) / (d.full || t.src.v)) * 100);
  return (
    <section>
      <div
        className="plates"
        style={{ "--fill": fraction + "%" } as React.CSSProperties}
      >
        <span>+</span>
        <i />
        <b>{fraction.toFixed(1)}%</b>
        <i />
        <span>−</span>
      </div>
      <div className="row">
        <button onClick={() => replay(c)}>Recharge</button>
        <button onClick={() => replay(c, true)}>Discharge</button>
      </div>
      <h3>
        {c.steps === 600 ? "Settled" : c.drain ? "Discharging" : "Charging"} ·{" "}
        {fmt(t.seconds, "s")} timer
      </h3>
      <p>
        {c.drain
          ? "In this replay the capacitor starts full and all batteries on this circuit are set to zero volts. Stored energy now drives current back through the resistance. After one time constant 37% of the voltage remains."
          : "The battery pulls electrons from one plate and pushes them onto the other. No electrons cross the gap. As the voltage builds, less voltage remains across the resistance, so the current falls."}
      </p>
      <small>
        {t.devices.length > 1 ? "Combined bank · " : ""}Time constant ={" "}
        {num(t.r)} Ω × {num(t.size)} µF = {fmt(t.seconds, "s")}. After five, the
        change is over 99% complete. Simple loops then jump to their steady
        reading.
      </small>
    </section>
  );
}
function TimerGoal({ cap }: { cap: boolean }) {
  const kind = cap ? "c" : "l",
    target = cap ? 10 : 1;
  const rows = networks
    .filter((c) => !c.fault)
    .flatMap((c) => c.timersHere.filter((t) => t.device.k === kind));
  return (
    <div className="timer">
      {cap && (
        <p>
          Current starts high, then fades as the plates charge. The timer
          measures the first 63% of the rise. You can collect immediately.
        </p>
      )}
      {!rows.length && (
        <strong>
          {!dc.some((p) => p.k === kind)
            ? "Place a " +
              (cap ? "capacitor (C)" : "coil (I)") +
              " on fresh ground."
            : "Close a path from one battery terminal through resistance and one " +
              (cap ? "capacitor" : "coil") +
              " to the other terminal."}
        </strong>
      )}
      {rows.map((t) => {
        const ms = t.seconds * 1000,
          good = Math.abs(ms - target) <= target * 0.002;
        return (
          <div key={t.device.id}>
            <button className="list" onClick={() => inspect(t.device.id)}>
              {cap
                ? num(t.r) + " Ω × " + num(t.size) + " µF"
                : num(t.size) + " mH ÷ " + num(t.r) + " Ω"}{" "}
              <b>{num(ms)} ms ↗</b>
            </button>
            {t.path.some((p) => p.k === "lamp") && (
              <small>Total resistance includes the lamp.</small>
            )}
            <strong>
              {good
                ? !cap &&
                  network(t.device)?.group.some(
                    (p) =>
                      ["r", "lamp"].includes(p.k) && data[p.id]?.power > 0.5,
                  )
                  ? "Timing is right, but a part is overheating. Lower the battery voltage."
                  : "Target met"
                : (ms < target === cap ? "Raise" : "Lower") +
                  " total resistance to " +
                  num(cap ? (target * 1000) / t.size : t.size / target) +
                  " Ω for " +
                  target +
                  " ms."}
            </strong>
          </div>
        );
      })}
    </div>
  );
}
function Inspector({ p }: { p: Part }) {
  const c = network(p)!;
  let d = data[p.id],
    set = (props: Partial<Part>) =>
      edit(s.parts.map((x) => (x === p ? { ...p, ...props } : x)));
  if (guided() && p.k === "r") {
    const m = s.parts.find((x) => x.k === "lamp")!;
    const reading = data[m.id] ? mag(data[m.id].i) * 1000 : 0;
    return (
      <>
        <p>
          The lamp already provides 300 ohms. Adjust the extra resistance below.
        </p>
        {field("Resistance (Ω)", p.v, (v) => set({ v }))}
        <input
          aria-label="Tune resistance"
          type="range"
          min="10"
          max="1200"
          step="10"
          value={p.v}
          onChange={(e) => {
            set({ v: +e.target.value });
            draw();
          }}
        />
        <section>
          Current through the lamp<h2>{num(reading)} mA</h2>
          <div className="bar">
            <div style={{ width: Math.min(100, reading * 10) + "%" }} />
          </div>
          {Math.abs(reading - 10) < 0.02
            ? "Target reached!"
            : reading > 10
              ? "Above 10 mA. Add resistance."
              : "Below 10 mA. Reduce resistance."}
        </section>
        <details>
          <summary>Show the calculation</summary>
          <p>
            10 milliamps is 0.01 amps. Divide 9 volts by 0.01 amps to get 900
            ohms total. Subtract the lamp’s 300 ohms to get 600 ohms.
          </p>
        </details>
        {Math.abs(reading - 10) < 0.02 && (
          <button className="primary" onClick={claim}>
            Collect £200
          </button>
        )}
      </>
    );
  }
  let signal = ac.includes(p),
    gen = c.gen;
  return (
    <>
      {d && (
        <>
          <div className="readings">
            <div>
              {p.k === "wire" ? "Wire voltage" : "Voltage"}
              <b>
                {fmt(
                  p.k === "wire" ? (signal ? mag(d.a) : d.a[0]) : mag(d.u),
                  "V",
                )}
              </b>
            </div>
            <div>
              Current<b>{fmt(mag(d.i), "A")}</b>
            </div>
            <div>
              Power<b>{fmt(d.power, "W")}</b>
            </div>
          </div>
          {signal && (
            <small>
              Peak values • {fmt(c.hz, "Hz")} •{" "}
              {num((arg(p.k === "wire" ? d.a : d.u) * 180) / Math.PI)}°<br />
              Root mean square{" "}
              {fmt(mag(p.k === "wire" ? d.a : d.u) / Math.SQRT2, "V")}{" "}
              {gen && mag(d.u) > 0
                ? " • " + num(20 * Math.log10(mag(d.u) / gen.v)) + " dB"
                : ""}
            </small>
          )}
          {p.k === "wire" && (
            <p>
              {s.elevation ? "Wire height shows " : "Wire colour shows "}
              {fmt(
                signal
                  ? d.a[0] * Math.cos(phase) - d.a[1] * Math.sin(phase)
                  : d.a[0],
                "V",
              )}{" "}
              relative to the source return. Both ends have the same voltage, so
              the drop along the wire is zero.
            </p>
          )}
        </>
      )}
      {p.v > 0 &&
        field(
          (
            {
              r: "Resistance",
              lamp: "Load",
              amp: "Gain",
              rf: "Gain",
              piezo: "Turns",
              gen: "Peak voltage",
              battery: "Voltage",
              c: "Capacitance",
              l: "Inductance",
            } as any
          )[p.k] +
            " (" +
            unit[p.k] +
            ")",
          p.v,
          (v) => set({ v }),
        )}
      {p.k === "r" && (
        <>
          <input
            type="range"
            min="1"
            max={Math.max(2000, p.v)}
            value={p.v}
            onChange={(e) => set({ v: +e.target.value })}
          />
          <button onClick={() => set({ q: !p.q })}>
            {p.q
              ? "Precision • 0.1% drift ✓"
              : sandbox
                ? "Upgrade to precision"
                : "Upgrade to precision • £20"}
          </button>
        </>
      )}
      {p.k === "gen" && (
        <>
          {field("Frequency (Hz)", c.hz, (v) => set({ hz: v }), 0.01, 1e8)}
          {field(
            "Phase (°)",
            p.phase || 0,
            (v) => set({ phase: v }),
            -360,
            360,
          )}
          <small>
            Use separate loops for different frequencies and for batteries.
          </small>
        </>
      )}
      {p.k === "amp" && (
        <section>
          <b>Operational amplifier</b>
          <p>
            Choose a separate generator below. Connect a lamp across the
            amplifier terminals. Gain sets how much larger the output is.
            Inverting flips the wave.
          </p>
          {c.gen && (
            <strong>
              {fmt(c.gen.v, "V")} in → {fmt(c.gen.v * p.v, "V")} peak out
            </strong>
          )}
          <small>
            Ideal closed-loop model with internal feedback and supply.
          </small>
        </section>
      )}
      {["amp", "rf"].includes(p.k) && (
        <button onClick={() => set({ inv: !p.inv })}>
          {p.inv ? "Inverting" : "Non-inverting"} • Switch polarity
        </button>
      )}
      {["amp", "rf"].includes(p.k) && !c.gen && (
        <p>Place a generator on spare ground to supply the input signal.</p>
      )}
      {["amp", "rf"].includes(p.k) && c.gen && (
        <label>
          Signal source
          <select
            value={c.gen?.id || ""}
            onChange={(e) => set({ input: +e.target.value })}
          >
            {s.parts
              .filter((q) => q.k === "gen")
              .map((q, i) => (
                <option key={q.id} value={q.id}>
                  #{i + 1} · {fmt(q.v, "V")} · {fmt(q.hz || s.hz, "Hz")}
                </option>
              ))}
          </select>
        </label>
      )}
      {p.k === "c" &&
        !signal &&
        !c.timersHere.some((t) => t.devices.includes(p)) && (
          <p>
            To watch the plates charge, make a loop with a battery, a resistor
            or lamp, and this capacitor.
          </p>
        )}
      {p.k === "c" && c.timersHere.some((t) => t.devices.includes(p)) && (
        <CapInfo c={c} p={p} />
      )}
      <Chart p={p} />
      {(signal || c.dynamic) && (
        <small>
          Simulation speed ×{speed} · {fmt(signal ? 0.675 / c.hz : c.tau, "s")}{" "}
          per real second at ×1
        </small>
      )}
      <div className="row">
        {!(p.k === "c" && c.timersHere.some((t) => t.devices.includes(p))) && (
          <button onClick={() => replay(c)}>Replay</button>
        )}

        <button
          disabled={guided()}
          onClick={() => {
            edit(s.parts.filter((x) => x !== p));
            open();
          }}
        >
          Salvage {!sandbox && money(cost[p.k] + (p.q ? 20 : 0))}
        </button>
      </div>
      <h3>Why it works</h3>
      {lesson(
        (
          {
            battery: 1,
            r: 1,
            wire: 3,
            lamp: 1,
            meter: 2,
            scope: 6,
            sweep: 9,
            c: 4,
            l: 5,
            gen: 6,
            amp: 12,
            rf: 13,
            piezo: 14,
          } as any
        )[p.k],
      )}
    </>
  );
}
const orders = [
  "Reading nook",
  "Glasshouse",
  "Night market",
  "Beacon",
  "Workshop",
  "Lookout",
  "Greenhouse",
  "Harbour lights",
];
function order(i: number) {
  let n = s.stars + i,
    t = [5, 12, 15, 8, 6, 9, 4, 7][n % 8],
    v = [9, 6, 12][n % 3],
    load = 300;
  let ready = s.parts.some(
    (p) =>
      p.k === "lamp" &&
      p.v === load &&
      data[p.id] &&
      Math.abs(mag(data[p.id].i) * 1000 - t) < 0.01 &&
      island(dc, p).some((x) => x.k === "battery" && x.v === v) &&
      dc.includes(p),
  );
  return { t, v, load, ready, name: orders[n % 8], n };
}
function LessonList() {
  const [query, search] = React.useState("");
  const categories = [
    "",
    "Direct current and power",
    "Voltage dividers",
    "Kirchhoff’s laws",
    "Capacitance and timing",
    "Induction and magnetic fields",
    "Alternating current (AC)",
    "Impedance and reactance",
    "Filters",
    "Gain and decibels",
    "Resonance",
    "Power transfer",
    "Operational amplifiers",
    "Radio frequency and matching",
  ];
  const results = categories.map((title, n) =>
    labs
      .map((l, i) => ({ l, i }))
      .filter(
        ({ l }) =>
          l.level === n &&
          (title + " " + l.title + " " + l.text)
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
  );
  return (
    <>
      <input
        className="lessonSearch"
        type="search"
        placeholder="Search lessons"
        aria-label="Search lessons"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {!results.flat().length && (
        <p>No lessons found. Try “coil” or “power”.</p>
      )}
      {results.map((rows, n) =>
        rows.length ? (
          <React.Fragment key={n}>
            <h3>{categories[n]}</h3>
            {rows.map(({ l, i }) => (
              <button key={l.path} className="list" onClick={() => study(i)}>
                <span>{l.title}</span>
                {studied(i) ? <Check /> : <ArrowRight />}
              </button>
            ))}
          </React.Fragment>
        ) : null,
      )}
    </>
  );
}
function Sidebar() {
  let p = selected(),
    j = jobs[job - 1];
  if (!panel) return null;
  let title: Record<string, string> = {
    study: "Lessons",
    inspect: p ? names[p.k] : "",
    jobs: "Contracts",
    research: "Research",
    book: "Formula notebook",

    parts: "Components",
    settings: "Game settings",
    hint: "Hints",
    help: "Field guide",
    clear: "Clear the board?",
    predict: "Predict first",
    rating: "City rating",
  };
  return (
    <aside
      className={"paper side " + (panel === "won" ? "celebrate" : "")}
      key={panel + (panel === "study" ? experiment : "")}
    >
      <div className="row">
        <h2>{title[panel] || "District complete!"}</h2>
        <button aria-label="Close" onClick={() => open()}>
          <X />
        </button>
      </div>
      {panel === "study" && (
        <>
          <p>
            {practiceLog.length} of {labs.length} builds complete. Choose any
            lesson. Your city pauses while you experiment.
          </p>
          <LessonList />
        </>
      )}
      {panel === "inspect" && p && <Inspector p={p} />}
      {panel === "won" && (
        <>
          <div className="confetti">
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 61) % 100) + "%",
                  animationDelay: i * 0.036 + "s",
                  background: ["#e97441", "#f4bc24", "#15af96", "#6c8eef"][
                    i % 4
                  ],
                }}
              />
            ))}
          </div>
          <div className="medal">
            <Star size={50} fill="#ffe27a" />
          </div>
          <h2>{j[0]}</h2>
          <p>
            Contract {money(reward(job))} • Bonus {money(s.bonus)}
          </p>
          {finishedGuide ? (
            <>
              <p>
                You earned one star. Keep the lamp powered for income. Open
                Research to try Ohm’s law, then unlock Perfect split and your
                first meter.
              </p>
              <button className="primary" onClick={() => open()}>
                Continue playing <Play />
              </button>
            </>
          ) : end ? (
            <>
              <div className="beam">
                <i />
                <i />
                <i />
              </div>
              <p>
                Focus achieved! Your matched amplifier delivers 250 milliwatts
                to the virtual transducer. This beam is illustrative. Keep
                building and taking orders.
              </p>
            </>
          ) : (
            <button className="primary" onClick={() => open("research")}>
              Explore research <ArrowRight />
            </button>
          )}
        </>
      )}
      {panel === "jobs" && (
        <>
          <h3>Research contracts</h3>
          {jobs.slice(0, s.level).map(([name], i) => (
            <button
              className="list"
              key={i}
              onClick={() => {
                job = i + 1;
                open();
              }}
            >
              {i + 1}. {name}
              {s.done.includes(i + 1) ? <Check /> : money(reward(i + 1))}
            </button>
          ))}
          <h3>Customer orders</h3>
          <small>
            Choose one to refresh the board. Each order uses a 300 Ω lamp.
          </small>
          {[0, 1, 2].map((i) => {
            let o = order(i);
            return (
              <section key={i}>
                <b>{o.name}</b>
                <p>
                  {o.t} mA from {o.v} V • 300 Ω lamp
                </p>
                <button
                  onClick={() => {
                    if (o.ready) {
                      s.money += 90;
                      s.stars += i + 1;
                      chord();
                      notify("Order filled • +£90");
                      save();
                    } else
                      notify(
                        "Try " + num((o.v * 1000) / o.t - 300) + " Ω in series",
                      );
                  }}
                >
                  {o.ready ? "Collect £90" : "Show worked value"}
                </button>
              </section>
            );
          })}
        </>
      )}
      {panel === "hint" && (
        <>
          <h3>{j[0]}</h3>
          {j[2]}
          {j
            .slice(4, 5)
            .concat(j[3], j[5])
            .slice(0, hint + 1)
            .map((x, i) => (
              <section key={x}>
                <b>{["Nudge", "Formula", "Worked step"][i]}</b>
                <p>{x}</p>
              </section>
            ))}
          {hint < 2 && (
            <button className="primary" onClick={() => hint++}>
              Next hint <ChevronRight />
            </button>
          )}
        </>
      )}
      {panel === "predict" && (
        <>
          <p>
            Predict the magnitude of source current in milliamps for your next
            solution. Use peak current for a generator. Earn £75 within 0.02 mA.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pred = Number(new FormData(e.currentTarget).get("guess"));
              open();
              notify("Prediction locked");
            }}
          >
            <input name="guess" required type="number" step="any" min="0" />
            <button className="primary">Lock prediction</button>
          </form>
        </>
      )}
      {panel === "research" && (
        <>
          <section>
            <small>
              RESEARCH {s.level} · {jobs[s.level - 1][1]}
            </small>
            <h3>
              {jobs[s.level - 1][0]} {s.done.includes(s.level) ? "✓" : ""}
            </h3>
            {!s.done.includes(s.level) && (
              <button
                className="primary"
                onClick={() => {
                  job = s.level;
                  open();
                }}
              >
                Go to active contract
              </button>
            )}
            {pending() >= 0 ? (
              <>
                <p>
                  Practice is optional. Finish the active contract to research
                  the next one.
                </p>
                <button className="primary" onClick={() => study(pending())}>
                  Try {labs[pending()].title} →
                </button>
              </>
            ) : (
              <p>All available builds complete.</p>
            )}
            <button className="list" onClick={() => study(-1)}>
              Topic checklist{" "}
              <b>
                {labs.filter((_, i) => studied(i)).length} / {labs.length}
              </b>
            </button>
          </section>
          {s.level < 14 && (
            <section>
              <small>NEXT CONTRACT · {money(reward(s.level + 1))}</small>
              <h3>{jobs[s.level][0]}</h3>
              <p>{jobs[s.level][2]}</p>
              <b>{jobs[s.level][1]}</b>
              {unlockLabel(s.level + 1) && (
                <p>New tools · {unlockLabel(s.level + 1)}</p>
              )}
              <button
                className="primary"
                disabled={!s.done.includes(s.level)}
                onClick={research}
              >
                Research & start · £100
              </button>
            </section>
          )}
          <h3>Contract roadmap</h3>
          {jobs.map((x, i) => (
            <button
              key={i}
              className="list"
              disabled={
                i > s.level || (i === s.level && !s.done.includes(s.level))
              }
              onClick={() => {
                if (i === s.level) research();
                else {
                  job = i + 1;
                  open();
                }
              }}
            >
              <span>
                {i + 1}. {x[1]}
                <small className="unlockLabel">{x[0]}</small>
                {unlockLabel(i + 1) && (
                  <small className="unlockLabel">{unlockLabel(i + 1)}</small>
                )}
              </span>
              {s.done.includes(i + 1) ? (
                <Check />
              ) : i < s.level ? (
                <ArrowRight />
              ) : i === s.level ? (
                "£100"
              ) : (
                <Lock size={16} />
              )}
            </button>
          ))}
        </>
      )}
      {panel === "book" && (
        <>
          <button className="list" onClick={() => study(-1)}>
            Review all topics <BookOpen />
          </button>
          <button className="primary" onClick={exportCards}>
            Export Anki cards (.csv)
          </button>
          {jobs.slice(0, s.level).map((_, i) => (
            <React.Fragment key={i}>{lesson(i + 1)}</React.Fragment>
          ))}
        </>
      )}
      {panel === "parts" &&
        Object.keys(names)
          .filter((k) => (unlock[k] || 1) <= s.level)
          .map((k) => (
            <button
              className="list"
              key={k}
              disabled={(unlock[k] || 1) > s.level}
              onClick={() => choose(k)}
            >
              <span>
                {names[k]} ·{" "}
                {Object.keys(shortcuts)
                  .find((i) => shortcuts[i] === k)
                  ?.toUpperCase()}
              </span>
              <span>{sandbox ? "Free" : money(cost[k])}</span>
            </button>
          ))}
      {panel === "rating" && (
        <>
          <h3>{s.stars} stars earned</h3>
          <p>
            {s.done.length} of 14 research contracts complete. Keep circuits
            running to earn £2 each every 5 seconds. Every healthy lamp also
            earns £1.
          </p>
          <p>
            {live.length} supplied • {s.done.length - live.length} offline
          </p>
          <p>
            Resistors and lamps over 0.5 watts overheat. Reduce current to
            restore service.
          </p>
        </>
      )}
      {panel === "settings" && (
        <button className="list" onClick={home}>
          Save and return to main menu <ArrowRight />
        </button>
      )}
      {["settings", "help"].includes(panel) && !guided() && (
        <button className="primary" onClick={practice}>
          Start a new tutorial
        </button>
      )}
      {panel === "settings" && (
        <>
          {[
            ["cycle", "Day and night cycle"],
            ["labels", "Value labels"],
            ...(!guided() ? [["elevation", "Voltage elevation"]] : []),
            ["sound", "Music and effects"],
          ].map(([k, l]) => (
            <button
              key={k}
              className="list"
              onClick={() => {
                (s as any)[k] = !(s as any)[k];
                if (k === "elevation") run(true);
                tone();
                save();
              }}
            >
              <span>{l}</span>
              <span>{(s as any)[k] ? "On" : "Off"}</span>
            </button>
          ))}
          {s.elevation && (
            <p>
              Height follows instantaneous voltage. Zero sits above the grass to
              leave room for negative swings. Wire colours show steady signals
              or alternating voltage phase relative to the simulation clock.
            </p>
          )}
          {s.cycle && (
            <>
              <label htmlFor="brightness">
                Night brightness <b>{s.brightness ?? 70}%</b>
              </label>
              <input
                type="range"
                id="brightness"
                min="0"
                max="100"
                value={s.brightness ?? 70}
                onChange={(e) => {
                  s.brightness = Number(e.target.value);
                  save();
                  draw();
                }}
              />
            </>
          )}
          <button className="list" onClick={() => open("help")}>
            Field guide <HelpCircle />
          </button>
          <button
            disabled={guided()}
            className="list"
            onClick={() => open("clear")}
          >
            Salvage all parts <Eraser />
          </button>
          <p>Autosaves in this browser.</p>
        </>
      )}
      {panel === "clear" && (
        <>
          <p>
            {sandbox
              ? "Clear the sandbox? Your campaign stays untouched."
              : "Return all parts for " +
                money(total(s.parts)) +
                ". Keep research and earnings."}
          </p>
          <button
            className="primary"
            onClick={() => {
              edit([]);
              open();
            }}
          >
            Clear board
          </button>
        </>
      )}
      {panel === "help" && (
        <>
          <h3>Make a loop</h3>
          <p>
            Click a component or its tag to inspect and tune it. Choose Wire and
            click dots in sequence. Escape ends a run. Place parts with one
            click between dots. Click an existing wire with a part selected to
            insert it. The first terminal is positive on a source.
          </p>
          <p>
            Build anywhere on the dry grid. Hold Shift to place more than one
            part. Press E to erase, then drag a box across wires to salvage
            together. S selects, W wires, B battery, R resistor, L lamp, M
            meter, C capacitor, I inductor, G generator, O scope, F sweep, A
            amplifier, P power amp, T transducer. Drag with Select to pan.
            Scroll or pinch to zoom. Shift-drag with Select to tilt and rotate.
            Escape cancels. Space pauses. Use Command + Z to undo.
          </p>
          <h3>Follow the lights</h3>
          <p>
            Dots follow conventional current. Speed scales with current up to
            the animation limit. Blue marks zero, purple negative and orange
            positive voltage. Each isolated circuit has its own reference.
          </p>
          <p>
            Click a component for a built-in scope. Place a meter, scope or
            sweep between dots as an ideal probe. Keep battery circuits separate
            from generator loops. Alternating signals use steady state. Edits
            replay transients from zero.
          </p>
          <p>
            Research opens new parts. Find optional customer orders under
            Contracts. Salvage refunds the full price.
          </p>
        </>
      )}
    </aside>
  );
}
function Guide({ reading }: { reading: number }) {
  if (coach()) return <Coaching key={s.tutorial + "-" + s.page} />;
  const [k, a, b, title, description] = lessons[s.tutorial];
  const correct = !!solution && s.tutorial === 7;
  return (
    <>
      <div className="paper contract guide">
        <div className="heading">Tutorial · {s.tutorial + 1} / 8</div>
        <h2>{correct ? "First light!" : title}</h2>
        <p>
          {correct
            ? "You reached the target. Claim the payout to unlock Research and keep building."
            : description}
        </p>
        {correct ? (
          <button className="primary" onClick={claim}>
            Collect £200
          </button>
        ) : k ? (
          <strong>
            {tool !== k
              ? "Choose " + names[k] + " below."
              : k !== "wire"
                ? "Click the highlighted gap once."
                : start
                  ? "Click marker 2."
                  : "Drag 1 to 2 or click both in order."}
          </strong>
        ) : (
          <strong>{num(reading)} mA / 10 mA</strong>
        )}
        <div className="bar">
          <div style={{ width: (s.tutorial + 1) * 12.5 + "%" }} />
        </div>
        <button onClick={leaveGuide}>Skip tutorial</button>
      </div>
      {k && k !== "wire" ? (
        <div
          className="target"
          data-target={[
            (point(a).x + point(b).x) / 2,
            (point(a).z + point(b).z) / 2,
          ].join(",")}
        >
          +
        </div>
      ) : k ? (
        [a, b].map((n, i) => (
          <div
            className={"target " + (start === n ? "reached" : "")}
            data-target={n}
            key={n}
          >
            {i + 1}
          </div>
        ))
      ) : (
        !correct &&
        !panel && (
          <div className="target" data-target="0.5,-1" data-height=".17">
            ↓
          </div>
        )
      )}
    </>
  );
}
function Extension({ level }: { level: number }) {
  const battery =
    solution?.find((p) => p.k === "battery") ||
    s.parts.find((p) => p.k === "battery");
  if (!battery) return <p>Begin with a 9 V battery.</p>;
  const group = island(s.parts, battery);
  const lamps = group.filter((p) => p.k === "lamp");
  const resistors = group.filter((p) => p.k === "r");
  const parts =
    level === 2
      ? [...lamps.slice(0, 1), ...resistors.slice(0, 2)]
      : lamps.slice(0, 2);
  const tutorial =
    battery.a === "-1,-1" &&
    battery.b === "-1,0" &&
    lamps.some((p) => p.a === "2,0" && p.b === "2,1");
  const spots =
    level === 2
      ? [["1,-1", "2,-1", "r"]]
      : [
          ["0,-1", "0,0", "r"],
          ["0,0", "0,1", "lamp"],
        ];
  return (
    <>
      <div className="extension">
        {parts.map((p, i) => (
          <div className="row" key={p.id}>
            <span>
              {names[p.k]} {p.k === "r" ? i : level === 3 ? i + 1 : ""}
            </span>
            <b>
              {data[p.id]
                ? level === 2
                  ? fmt(mag(data[p.id].u), "V")
                  : fmt(mag(data[p.id].i), "A")
                : "—"}
            </b>
          </div>
        ))}
        {level === 3 && (
          <div className="row">
            <span>Battery total</span>
            <b>{data[battery.id] ? fmt(mag(data[battery.id].i), "A") : "—"}</b>
          </div>
        )}
      </div>
      {level === 3 && lamps.length >= 2 && data[battery.id] && (
        <>
          {lamps.slice(0, 2).map(
            (p, i) =>
              data[p.id] && (
                <div className="row" key={p.id}>
                  <small>
                    Lamp {i + 1} · {fmt(mag(data[p.id].u), "V")}
                  </small>
                  <small>{fmt(data[p.id].power, "W")}</small>
                </div>
              ),
          )}
          {solution && lamps.some((p) => data[p.id]?.power < 0.01) && (
            <p>
              The current is right. Low voltage leaves little power for light,
              so the lamps glow dimly.
            </p>
          )}
          {!solution &&
            lamps.filter(
              (p) => data[p.id] && Math.abs(mag(data[p.id].i) - 0.01) < 0.00002,
            ).length >= 2 && (
              <p>
                Check the split. The lamps need separate paths between the same
                two junctions and a 9 V supply.
              </p>
            )}
        </>
      )}
      {tutorial &&
        spots.map(([a, b, k]) => {
          const occupied = s.parts.find(
            (p) => [p.a, p.b].includes(a) && [p.a, p.b].includes(b),
          );
          if (
            tool !== k ||
            (occupied && occupied.k !== "wire") ||
            (level === 2 && resistors.length >= 2) ||
            (level === 3 && lamps.length >= 2 && resistors.length >= 3)
          )
            return null;
          return createPortal(
            <div
              className="target"
              data-target={[
                (point(a).x + point(b).x) / 2,
                (point(a).z + point(b).z) / 2,
              ].join(",")}
            >
              +
            </div>,
            document.body,
            a,
          );
        })}
    </>
  );
}
function ShortWarning() {
  const fault = blocked || existing;
  if (!fault) return null;
  const name = names[fault.part.k].toLowerCase();
  return (
    <>
      <svg className="faultPath" aria-hidden="true">
        <polyline data-fault={fault.nodes.join(" ")} />
      </svg>
      <div className="hud shortAlert" role="alert">
        <TriangleAlert />
        <div>
          <b>
            {blocked
              ? "Short circuit prevented"
              : fault.ideal || fault.part.k === "rf"
                ? "Short circuit"
                : "Wire bypasses " + name}
          </b>
          <p>
            {blocked
              ? "That route would join both " +
                name +
                " terminals through wire alone. No money spent. Leave a gap for a resistor or lamp."
              : "Both ends of the " +
                name +
                " are connected by the red path. Erase a highlighted wire or replace it with a resistor."}
          </p>
        </div>
        <button
          aria-label="Dismiss warning"
          onClick={() => {
            blocked = existing = undefined;
            draw();
          }}
        >
          <X />
        </button>
      </div>
    </>
  );
}
function App() {
  if (panel === "study" && experiment >= 0)
    return (
      <Bench
        key={experiment}
        id={experiment}
        icons={world.icons}
        back={() => study(-1)}
        close={() => open()}
        sound={(k) => {
          if (s.sound) {
            if (k === "success") chord();
            else editSound(k as Parameters<typeof editSound>[0]);
          }
        }}
        finish={() => {
          if (!practiceLog.includes(experiment)) practiceLog.push(experiment);
          localStorage.setItem("ccBuilds", JSON.stringify(practiceLog));
          study(-1);
        }}
      />
    );

  if (menu)
    return panel === "study" ? (
      <div className="menu">
        <Sidebar />
      </div>
    ) : (
      <Menu />
    );
  const intro = guided();
  const dock = intro
    ? [
        "",
        "battery",
        ...(s.tutorial >= 1 ? ["lamp"] : []),
        ...(s.tutorial >= 2 ? ["wire"] : []),
        ...(s.tutorial >= 6 && !coach() ? ["r"] : []),
      ]
    : [
        "",
        "battery",
        "lamp",
        "wire",
        "r",
        ...(s.level >= 2 ? ["meter"] : []),
        ...(s.level >= 4 ? ["parts"] : []),
        "erase",
      ];

  let j = jobs[job - 1],
    done = s.done.includes(job),
    lamp = s.parts.find((p) => p.k === "lamp"),
    reading = lamp && data[lamp.id] ? mag(data[lamp.id].i) * 1000 : 0;
  let progress = job === 1 ? Math.min(100, reading * 10) : solution ? 100 : 0;

  const button = (
    name: string,
    icon: React.ReactNode,
    fn: () => void,
    active = false,
  ) => (
    <button
      key={name}
      title={name}
      aria-label={name}
      className={active ? "active" : ""}
      onClick={fn}
    >
      {icon}
    </button>
  );
  return (
    <>
      {s.labels &&
        s.parts.map((p) => {
          if (p.k === "wire") return null;
          let d = data[p.id],
            over = d && ["lamp", "r"].includes(p.k) && d.power > 0.5,
            bad =
              p.k === "rf" &&
              d &&
              d.power < 0 &&
              Math.abs(mag(d.u) / mag(d.i) - 50) > 1;
          return (
            <button
              id={"tag" + p.id}
              key={p.id}
              onClick={() => inspect(p.id)}
              className={"tag " + (over ? "hot" : "")}
            >
              {over && <i className="smoke" />}
              {bad && <i className="heat" />}
              <em
                style={{
                  background:
                    p.k === "lamp"
                      ? "#f4ac25"
                      : p.k === "r"
                        ? "#ec8254"
                        : "#72bfff",
                }}
              />
              {over ? "Hot! " : ""}
              {intro &&
              p.k === "lamp" &&
              (s.tutorial < 6 || (s.tutorial === 6 && (s.page || 0) < 4))
                ? "Lamp"
                : p.k === "lamp" && d
                  ? fmt(mag(d.i), "A")
                  : p.v
                    ? value(p)
                    : d
                      ? fmt(mag(d.u), "V")
                      : names[p.k]}
            </button>
          );
        })}
      <header>
        <div className="hud brand">
          <div className="logo">
            <Zap fill="#ffdc57" />
          </div>
          Circuit City
        </div>
        <div className="hud funds">
          <Coins color="#ffcf56" />
          {sandbox ? (
            <b>Sandbox · £∞</b>
          ) : (
            <>
              {money(s.money)}
              <small>+{money(rate)}/5s</small>
              <hr />
              {button(
                "City rating",
                <>
                  <Star fill="#ffcd51" color="#ffcd51" />
                  {s.stars}
                </>,
                () => open("rating"),
              )}
            </>
          )}
        </div>
        <div className="grow" />
        <div className="hud clock">
          {speed ? "Simulation ×" + speed : "Paused"}
          <hr />
          {button(
            "Pause",
            <Pause fill="currentColor" />,
            () => (speed = 0),
            speed === 0,
          )}
          {button(
            "Play",
            <Play fill="currentColor" />,
            () => (speed = 1),
            speed === 1,
          )}
          {button(
            "Fast",
            <FastForward fill="currentColor" />,
            () => (speed = 3),
            speed === 3,
          )}
        </div>
        <div className="hud options">
          {button("Sound", s.sound ? <Volume2 /> : <VolumeX />, () => {
            s.sound = !s.sound;
            tone();
            save();
          })}
          {button("Settings", <Settings />, () => open("settings"))}
        </div>
      </header>
      {sandbox ? null : intro ? (
        <Guide reading={reading} />
      ) : (
        <div className="paper contract">
          <button className="heading" onClick={() => open("jobs")}>
            <ClipboardList size={19} />
            Active contract
            <ChevronRight size={19} />
          </button>
          <div className="row">
            <h2>{j[0]}</h2>
            <b className="reward">+{money(reward(job))}</b>
          </div>
          {!done && job === 6 && (
            <>
              <Sketch kind="ac" />
              <p>{primers[6]}</p>
              <p>
                Root mean square means the steady voltage that gives the same
                heat. Phase sets the wave’s starting point.
              </p>
            </>
          )}
          <p>{j[2]}</p>
          {!done && [4, 5].includes(job) && <TimerGoal cap={job === 4} />}

          {!done && job > 5 && job !== 6 && (
            <small>
              Build a fresh loop on spare ground. Your earlier circuits keep
              earning.
            </small>
          )}
          {!done && job > 1 && job !== 6 && (
            <details className="terms">
              <summary>What does this mean?</summary>
              <p>{primers[job]}</p>
            </details>
          )}
          {!done && job > 1 && labs.some((l) => l.level === job) && (
            <button
              className="list labLink"
              onClick={() =>
                study(job === 3 ? 34 : labs.findIndex((l) => l.level === job))
              }
            >
              Learn {j[1]} <BookOpen />
            </button>
          )}
          {!done && (job === 2 || job === 3) && <Extension level={job} />}
          {job === 1 && !done && (
            <>
              <div className="bar">
                <div style={{ width: progress + "%" }} />
              </div>
              <div className="row">
                <b>{num(reading)} mA</b>
                <span>10 mA</span>
              </div>
            </>
          )}
          {done ? (
            <button className="primary" onClick={() => open("research")}>
              <Check />{" "}
              {s.level < 14 ? "Next · " + jobs[s.level][0] : "Research"}
            </button>
          ) : solution ? (
            <button className="primary" onClick={claim}>
              Collect {money(reward(job))} <ArrowRight />
            </button>
          ) : (
            <div className="foot">
              <button onClick={() => open("hint")}>
                <Lightbulb size={17} />
                Hint
              </button>
              <button onClick={() => open("predict")} disabled={pred != null}>
                {pred == null ? "Predict +£75" : "Locked"}
              </button>
            </div>
          )}
        </div>
      )}
      <Sidebar />
      <div className="hud camera">
        {button("Zoom in", <Plus />, () => world.control("zoom", 1.18))}
        {button("Zoom out", <Minus />, () => world.control("zoom", 0.85))}
        <hr />
        {button("Rotate", <RotateCw />, () =>
          world.control("turn", Math.PI / 4),
        )}
        {button("Change angle", <Layers />, () => world.control("tilt", 0.18))}
        {button("Reset view", <Scan />, () => world.control("home"))}
      </div>
      <div
        className="hud voltage"
        style={{ display: intro && s.tutorial < 2 ? "none" : undefined }}
      >
        {s.elevation ? (
          <>
            <b>Height · voltage</b>
            <small>±{fmt(scale, "V")} · grey zero</small>
            <small style={{ color: "#ffcc71" }}>Gold · steady voltage</small>
            <i
              style={{
                background:
                  "linear-gradient(90deg,#35daf5,#a48aff,#ff789f,#72efa8,#35daf5)",
              }}
            />
            <div>
              0° <span>180°</span>360°
            </div>
            <small>Alternating phase</small>
          </>
        ) : (
          <>
            <div>
              <Zap size={15} /> Voltage
            </div>
            <i />
            <div>
              0 V<span>{fmt(scale / 2, "V")}</span>
              <span>{fmt(scale, "V")}</span>
            </div>
          </>
        )}{" "}
        {(!intro || s.tutorial >= 6) && <small>Moving dots = current</small>}
        {!s.elevation && ac.length > 0 && <small>Purple = negative</small>}
        <div
          className="wireRead"
          id={
            intro && (s.tutorial < 6 || (s.tutorial === 6 && (s.page || 0) < 4))
              ? "wireSilent"
              : "wireRead"
          }
          style={{ display: "none" }}
        ></div>
      </div>
      <footer>
        {!intro && (
          <div className="hud library">
            {!sandbox &&
              button("Research", <FlaskConical />, () => open("research"))}
            {button("Notebook", <BookOpen />, () => open("book"))}
            {button("Lessons", <GraduationCap />, () => study(-1))}
          </div>
        )}
        <div className="paper dock">
          {dock.map((k, i) => (
            <button
              disabled={!!coach()}
              key={k}
              title={
                k === "parts"
                  ? "More components"
                  : (names[k] || (k ? "Erase" : "Select")) +
                    " [" +
                    Object.keys(shortcuts)
                      .find((i) => shortcuts[i] === k)
                      ?.toUpperCase() +
                    "]" +
                    (names[k] && !sandbox ? " • " + money(cost[k]) : "")
              }
              className={
                tool === k
                  ? "chosen"
                  : intro && !coach() && lessons[s.tutorial][0] === k
                    ? "suggest"
                    : ""
              }
              onClick={() => (k === "parts" ? open(k) : choose(k))}
            >
              {i === 0 ? (
                <MousePointer2 fill="white" />
              ) : k === "parts" ? (
                <Grid2x2 />
              ) : k === "erase" ? (
                <Eraser color="#d4744f" />
              ) : (
                <img draggable={false} src={world.icons[k]} />
              )}
              <span>
                {names[k] ||
                  (k === "parts" ? "More" : k === "erase" ? "Erase" : "Select")}
              </span>
            </button>
          ))}
        </div>
        <div className="hud library right">
          {!intro && button("Undo", <Undo2 />, () => undo())}
          {!intro && button("Redo", <Redo2 />, () => undo(true))}
          {button("Field guide", <HelpCircle />, () => open("help"))}
        </div>
      </footer>
      {blocked || existing ? (
        <ShortWarning />
      ) : (
        (err || now < msgTime || (!intro && tool) || event || !speed) && (
          <div className="hud toast">
            {err ||
              (now < msgTime
                ? msg
                : tool
                  ? tool === "erase"
                    ? "Click a part or drag a box over wires • Esc exits"
                    : tool === "wire" && start
                      ? "Click the next dot • Esc ends this run"
                      : names[tool] +
                        " " +
                        (sandbox ? "" : money(cost[tool])) +
                        (tool === "wire"
                          ? " • Click dots to route • Esc to exit"
                          : " • Click between dots • Hold Shift to repeat")
                  : event || "Paused")}
          </div>
        )
      )}
    </>
  );
}
function draw() {
  map.dataset.erase = tool === "erase" ? "yes" : "";
  map.dataset.build = tool && tool !== "erase" ? tool : "";
  root.render(<App />);
}
const shortcuts: Record<string, string> = {
  e: "erase",
  w: "wire",
  b: "battery",
  l: "lamp",
  r: "r",
  c: "c",
  i: "l",
  m: "meter",
  g: "gen",
  s: "",
  o: "scope",
  a: "amp",
  f: "sweep",
  p: "rf",
  t: "piezo",
};
addEventListener("keydown", (e) => {
  if (
    ["INPUT", "SELECT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)
  )
    return;
  if (panel === "study") {
    if (e.key === "Escape") experiment >= 0 ? study(-1) : open();
    return;
  }
  if (menu) {
    if (e.key === "Escape") open();
    return;
  }
  if (!guided() && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const k = shortcuts[e.key.toLowerCase()];
    if (k !== undefined && (unlock[k] || 1) <= s.level) {
      choose(k);
      return;
    }
  }
  if (e.key === "Escape") {
    if (blocked) {
      blocked = undefined;
      draw();
      return;
    }
    if (start) {
      start = "";
      notify("Wire run ended");
      draw();
    } else choose("");
  }
  if (e.code === "Space") {
    e.preventDefault();
    speed = speed ? 0 : 1;
  }
  if ((e.metaKey || e.ctrlKey) && e.key === "z") {
    e.preventDefault();
    undo(e.shiftKey);
  }
});
let last = performance.now(),
  lastUI = 0,
  music = 0,
  note = 0;
let transientAccumulator = 0;
function loop(t: number) {
  if (panel === "study" && experiment >= 0) {
    last = t;
    updateAudio(s.sound, false, 0, 0);
    requestAnimationFrame(loop);
    return;
  }

  if (menu) {
    last = t;
    updateAudio(false, false, 0, 0);
    world.frame({}, 0, 0, 0, -1, "", 9, []);
    requestAnimationFrame(loop);
    return;
  }
  now = t;
  let dt = Math.min(0.08, (t - last) / 1000) * speed;
  last = t;
  time += dt;
  s.day += dt;
  if (dt && networks.some((c) => c.dynamic && c.steps < 600 && !c.fault)) {
    transientAccumulator += dt * 120;
    while (transientAccumulator >= 1) {
      run();

      transientAccumulator--;
    }
  }
  phase = (phase + dt * Math.PI * 1.35) % (Math.PI * 4);
  night = s.cycle
    ? Math.max(
        0,
        Math.min(1, (-Math.cos(((s.day - 60) * Math.PI) / 180) - 0.05) * 2),
      )
    : 0;
  if (!sandbox && !guided() && time > nextEvent) {
    event = Math.random() < 0.5 ? "Heatwave" : "Surge";
    eventTime = time + 18;
    nextEvent = time + 125 + Math.random() * 90;
    run(true);
    notify(
      event === "Surge"
        ? "Surge • Battery voltage +10%"
        : "Heatwave • Resistance +5%",
    );
  }
  if (event && time > eventTime) {
    event = "";
    run(true);
  }
  updateAudio(
    s.sound,
    !!speed,
    network(selected())?.hz || networks.find((c) => c.hz)?.hz || 0,
    night,
  );
  if (t - lastUI > 100) {
    lastUI = t;
    solution = sandbox ? undefined : match(networks, job);
    live = s.done.filter((n) => match(networks, n, true));
    rate = income(
      live.length,
      s.parts.filter(
        (p) =>
          p.k === "lamp" &&
          data[p.id]?.power > 0.001 &&
          data[p.id].power <= 0.5,
      ).length,
    );
    if (guided()) rate = 0;
    if (!sandbox && !guided() && time - lastPay >= 5) {
      s.money += rate;
      lastPay = time;
    }
    if (time - lastSave > 3) {
      save();
      lastSave = time;
    }
    draw();
  }
  world.frame(
    data,
    phase,
    dt,
    night * (1 - (s.brightness ?? 70) / 100),
    sel,
    start,
    scale,
    ac,
    s.elevation,
  );
  requestAnimationFrame(loop);
}
addEventListener("pagehide", save);
draw();
requestAnimationFrame(loop);
