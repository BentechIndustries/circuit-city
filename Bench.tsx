import React, { useState } from "react";
import { ArrowLeft, RotateCcw, Zap, Check, Plus, Power, X } from "lucide-react";
import { builds, measure } from "./builds";
import { labs } from "./labs";
import "./bench.css";
type Reading = ReturnType<typeof measure>;
const mint = "#67ead0",
  gold = "#ffca70";
const round = (n: number) => Number(n.toPrecision(3));
function Results({ r, id }: { r: Reading; id: number }) {
  const max = Math.max(0.00001, ...r.a.map(Math.abs), ...r.b.map(Math.abs));
  const pos = (v: number) => 72 - (61 * v) / max;
  const path = (vs: number[]) =>
    vs.map((v, j) => 10 + (320 * j) / 160 + "," + pos(v)).join(" ");
  const bars =
    r.axis === "Power" || r.axis === "Voltage" || r.axis === "Current";
  const scale =
    id === 34 ? 15 : id === 27 ? 70 : id === 33 ? 900 : id === 32 ? 35 : 9;
  return (
    <div className="benchScope">
      <div className="benchLegend">
        <span style={{ color: mint }}>● {r.first}</span>
        <span style={{ color: gold }}>● {r.second}</span>
      </div>
      {bars ? (
        <div className="benchBars">
          {[r.a, r.b].map((arr, n) => (
            <div key={n}>
              <b>
                {round(arr[0])}{" "}
                {r.axis === "Power" ? "mW" : r.axis === "Current" ? "mA" : "V"}
              </b>
              <div>
                <i
                  style={{
                    width: (100 * arr[0]) / scale + "%",
                    background: n ? gold : mint,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <svg
          viewBox="0 0 340 145"
          role="img"
          aria-label={r.first + " and " + r.second}
        >
          {Array.from({ length: 9 }, (_, j) => (
            <path key={j} stroke="#355267" d={"M" + (10 + j * 40) + " 6v132"} />
          ))}
          {[12, 42, 72, 102, 132].map((j) => (
            <path
              key={j}
              stroke={j === 72 ? "#87a1b3" : "#355267"}
              d={"M10 " + j + "h320"}
            />
          ))}
          {r.axis === "Vector" ? (
            <>
              <path d="M110 72h90" stroke={mint} strokeWidth="4" />
              <path
                d={"M200 72v" + -r.b[0] * 15}
                stroke={gold}
                strokeWidth="4"
              />
              <path
                d={"M110 72L200 " + (72 - r.b[0] * 15)}
                stroke="white"
                strokeDasharray="4 4"
                strokeWidth="2"
              />
              <circle cx="200" cy={72 - r.b[0] * 15} r="5" fill="white" />
            </>
          ) : (
            <>
              {[r.a, r.b].map((arr, j) => (
                <g key={j}>
                  <polyline
                    points={path(arr)}
                    stroke={j ? gold : mint}
                    fill="none"
                    strokeWidth="2.6"
                  />
                  <circle r="4" fill={j ? gold : mint}>
                    <animateMotion
                      dur="4s"
                      repeatCount="indefinite"
                      path={"M" + path(arr).replaceAll(" ", " L")}
                    />
                  </circle>
                </g>
              ))}
            </>
          )}
        </svg>
      )}
      {!bars && (
        <small>
          {r.axis === "Vector"
            ? "White line · combined opposition"
            : r.axis + " →"}
        </small>
      )}
    </div>
  );
}
function icon(label: string) {
  if (/lamp|flow|load|speaker/i.test(label)) return "lamp";
  if (/battery/i.test(label)) return "battery";
  if (/coil|transformer|turns|tuned/i.test(label)) return "l";
  if (/capacitor|plates|gap|store|series|parallel|plate pair/i.test(label))
    return "c";
  if (/meter|tap/i.test(label)) return "meter";
  if (/scope/i.test(label)) return "scope";
  if (/amplifier|stage/i.test(label)) return "amp";
  if (/wire/i.test(label)) return "wire";
  if (
    /resist|arm|loss|feedback|loop|pair|divider|chain|upper|lower/i.test(label)
  )
    return "r";
  return "gen";
}
export function Bench({
  id,
  icons,
  back,
  close,
  finish,
  sound,
}: {
  id: number;
  icons: Record<string, string>;
  back: () => void;
  close: () => void;
  finish: () => void;
  sound: (kind: string) => void;
}) {
  const task = builds[id],
    lab = labs[id];
  const [slots, place] = useState([-1, -1, -1]),
    [seen, record] = useState<number[]>([]),
    [active, select] = useState(-1),
    [live, run] = useState(false),
    [message, tell] = useState("");
  const variant = slots[task.change],
    complete = seen.length === 3,
    ready = slots.every((v) => v >= 0),
    r = live ? measure(id, variant) : null;
  const kit = task.kit.flatMap((name, socket) =>
    (socket === task.change ? task.variants : [name]).map((label, v) => ({
      label,
      socket,
      v,
      key: socket * 3 + v,
    })),
  );
  const partIcon = (s: number, l: string) =>
    id === 14 && s === 0 && l !== "Battery"
      ? "gen"
      : id === 16 && l === "Plain wire"
        ? "wire"
        : id === 34 && s === 2
          ? "lamp"
          : id === 11 && s === 2
            ? "l"
            : id === 29 && s === 0
              ? "gen"
              : id === 33 && s === 0
                ? "battery"
                : id === 27 && s === 2
                  ? "lamp"
                  : id === 3 && s > 0
                    ? "lamp"
                    : icon(l);
  function fit(n: number, key: number) {
    const item = kit.find((x) => x.key === key);
    if (!item) {
      if (slots[n] !== -1) {
        place(slots.map((v, j) => (j === n ? -1 : v)));
        run(false);
        sound("salvage");
      } else tell("Choose a part below, then tap its socket.");
      return;
    }
    if (item.socket !== n) {
      tell(
        "Fit " +
          item.label.toLowerCase() +
          " in the " +
          task.kit[item.socket].toLowerCase() +
          " socket.",
      );
      return;
    }
    place(slots.map((v, j) => (n === j ? item.v : v)));
    select(-1);
    tell("");
    run(false);
    sound("build");
  }
  function test() {
    if (!ready) return;
    run(!live);
    tell("");
    select(-1);
    if (live) return;
    if (!seen.includes(variant)) {
      record([...seen, variant]);
      if (seen.length === 2) {
        sound("success");
        return;
      }
    }
    sound(
      [4, 5, 6, 7, 8].includes(id)
        ? "charge"
        : id === 33 && variant === 2
          ? "heat"
          : "build",
    );
  }
  const parallel = id === 24,
    chain = [2, 10, 13, 14, 15, 22, 23, 28, 29, 30, 31, 32].includes(id);
  const path =
    id === 34
      ? "M90 112V47H510V177H90ZM388 47V177"
      : chain
        ? "M90 112H510"
        : parallel
          ? "M90 112V28H510V196H90ZM300 28V196"
          : "M90 112V47H510V177H90Z";
  const max = Math.max(
    ...[0, 1, 2].map((i) => Math.abs(measure(id, i).value)),
    0.001,
  );
  const next = task.kit[slots.indexOf(-1)];
  return (
    <main className="workshop">
      <section className="bench">
        <header>
          <button onClick={back}>
            <ArrowLeft size={17} /> Lessons
          </button>
          <b>BUILD LAB</b>
          <button aria-label="Close lab" onClick={close}>
            <X size={18} />
          </button>
        </header>
        <div className="labLayout">
          <div className="benchLeft">
            <h1>{lab.title}</h1>
            <p>{task.goal}</p>
            <div className="benchBoard">
              <svg viewBox="0 0 600 224" preserveAspectRatio="none">
                <path
                  d={path}
                  stroke="#071828"
                  strokeWidth="12"
                  fill="none"
                  strokeLinejoin="round"
                />
                <path
                  d={path}
                  stroke={live ? "#5dccff" : "#527189"}
                  strokeWidth="5"
                  fill="none"
                  strokeLinejoin="round"
                />
                {live && r?.flow !== 0 && id !== 34 && (
                  <path
                    d={path}
                    stroke="#fff3ac"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="1 35"
                    fill="none"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      values={
                        chain || [0, 1, 2, 3, 27, 33].includes(id)
                          ? "0;-36"
                          : "0;-18;0"
                      }
                      dur={(r?.flow ? Math.min(3, 0.24 / r.flow) : 1.6) + "s"}
                      repeatCount="indefinite"
                    />
                  </path>
                )}
              </svg>
              {id === 34 && (
                <div
                  className="fixedLamp"
                  style={{
                    filter: r
                      ? "brightness(" +
                        (0.45 + r.a[0] / 14) +
                        ") drop-shadow(0 0 7px gold)"
                      : "",
                  }}
                >
                  <img src={icons.lamp} alt="First lamp" />
                </div>
              )}
              {task.kit.map((name, n) => {
                const item = kit.find(
                  (t) => t.socket === n && t.v === slots[n],
                );
                const label = item?.label || name,
                  k = partIcon(n, label);
                const hot =
                  r &&
                  ((id === 27 && n === 1 && variant === 0) ||
                    (id === 33 && n === 2 && variant === 2));
                return (
                  <button
                    key={n}
                    className={
                      "socket " +
                      (item ? "fitted " : "") +
                      (active >= 0 && Math.floor(active / 3) === n
                        ? "targetSocket"
                        : "")
                    }
                    style={{
                      left: (id === 34 ? [15, 40, 86] : [15, 50, 85])[n] + "%",
                      top: n === 1 && !parallel && !chain ? "21%" : "50%",
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      fit(n, Number(e.dataTransfer.getData("text/plain")));
                    }}
                    onClick={() => fit(n, active)}
                    aria-label={name + " socket"}
                  >
                    {item ? (
                      <img
                        alt=""
                        style={{
                          filter: hot
                            ? "drop-shadow(0 0 16px #ff5f32)"
                            : k === "lamp" && r
                              ? "brightness(" +
                                (0.6 + (id === 34 ? r.b[0] / 14 : r.glow)) +
                                ") drop-shadow(0 0 " +
                                r.glow * 24 +
                                "px #ffd451)"
                              : "",
                        }}
                        src={icons[k]}
                      />
                    ) : (
                      <Plus />
                    )}
                    <span>{label}</span>
                    {hot && <em>Hot</em>}
                  </button>
                );
              })}
              {!chain && !parallel && (
                <div className="benchReturn">
                  {live ? "Connected" : "Switch open"}
                </div>
              )}
            </div>
            <div className="benchActions">
              <button
                onClick={() => {
                  place([-1, -1, -1]);
                  record([]);
                  run(false);
                  tell("");
                  select(-1);
                }}
                title="Start over"
              >
                <RotateCcw size={16} /> Reset
              </button>
              <button className="runBench" onClick={test} disabled={!ready}>
                <Power size={17} />
                {live ? "Switch off" : "Switch on"}
              </button>
            </div>
            <b className="benchPrompt" aria-live="polite">
              {message ||
                (active >= 0
                  ? "Tap the highlighted socket."
                  : !ready
                    ? "Drag a part to a socket, or tap the part then its socket."
                    : !live
                      ? "Switch on to test your build."
                      : complete
                        ? "Keep experimenting or finish the build."
                        : "Swap the " +
                          task.kit[task.change].toLowerCase() +
                          " and switch on again.")}
            </b>
            <div className="kit">
              {kit.map((t) => (
                <button
                  key={t.key}
                  draggable
                  className={active === t.key ? "picked" : ""}
                  aria-pressed={active === t.key}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(t.key));
                    select(t.key);
                  }}
                  onClick={() => {
                    select(active === t.key ? -1 : t.key);
                    tell("");
                  }}
                >
                  <img
                    draggable={false}
                    src={icons[partIcon(t.socket, t.label)]}
                    alt=""
                  />
                  {t.label}
                  {t.socket === task.change && seen.includes(t.v) && (
                    <Check size={14} />
                  )}
                </button>
              ))}
            </div>
          </div>
          <aside>
            <div className="benchTitle">
              <b>{task.metric}</b>
              <span>{seen.length} / 3 tested</span>
            </div>
            {r ? (
              <Results key={variant} id={id} r={r} />
            ) : (
              <div className="benchEmpty">
                <Zap size={30} />
                {ready ? "Ready to test" : "Waiting for your build"}
              </div>
            )}
            <p aria-live="polite">
              {r
                ? task.explain[variant]
                : ready
                  ? "Watch what changes when you connect the circuit."
                  : "Fit the " +
                    next.toLowerCase() +
                    ". The lab has its own parts and leaves your city untouched."}
            </p>
            <div className="trials">
              {task.variants.map((label, i) => {
                const result = measure(id, i),
                  tested = seen.includes(i);
                return (
                  <div
                    key={label}
                    className={live && variant === i ? "now" : ""}
                  >
                    <span>{label}</span>
                    <div>
                      <i
                        style={{
                          width: tested
                            ? (100 * Math.abs(result.value)) / max + "%"
                            : "0%",
                        }}
                      />
                    </div>
                    <b>
                      {tested ? round(result.value) + " " + result.unit : "—"}
                    </b>
                  </div>
                );
              })}
            </div>
            {complete && (
              <>
                <p className="takeaway">{task.takeaway}</p>
                <button className="runBench" onClick={finish}>
                  <Check size={18} />
                  Finish build
                </button>
              </>
            )}
            <details>
              <summary>Explore the maths</summary>
              <p>
                {id === 27
                  ? "The 2 V battery has 50 Ω of internal resistance. The three lamps are 5, 50 and 500 Ω. Each lamp’s power is its voltage multiplied by its current."
                  : id === 34
                    ? "A 9 V battery feeds 425 Ω, then splits between a 50 Ω lamp and a 25, 50 or 100 Ω lamp."
                    : ""}
              </p>
              <p>{lab.formula}</p>
              <a
                href={"https://www.allaboutcircuits.com/textbook/" + lab.path}
                target="_blank"
                rel="noreferrer"
              >
                Read the textbook ↗
              </a>
            </details>
          </aside>
        </div>
      </section>
    </main>
  );
}
