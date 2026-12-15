import React from "react";
import { labs, hit, primers, questions } from "./labs";
type Page = [string, string, string, string?, string?, string?];
export const pages: Record<number, Page[]> = {
  0: [
    [
      "Build a working city",
      "Your city is an electrical network. Customers pay for working connections. Your first customer needs a lamp. Build it here and keep this plot after the tutorial.",
      "How do I score?",
      "goal",
    ],
    [
      "Earn stars and money",
      "Stars are your score. Finish a research contract for one star. The first pays £200, plus bonuses for a simple, efficient build. Spend money on parts and research. Build anywhere on the dry grid. After training, working lamps also pay every five seconds.",
      "Meet your power source",
      "score",
    ],
    [
      "What makes charge move?",
      "Electric charge is a property of tiny particles in a wire. A battery creates an electrical push between its ends. We call that difference voltage and measure it in volts (V).",
      "Place my 9 volt battery",
      "volts",
    ],
  ],
  2: [
    [
      "Which end is which?",
      "We call the negative end zero volts and colour it blue. The positive end is 9 volts higher, shown in orange. A wire takes the colour of the end it touches.",
      "Connect the positive end",
      "volts",
    ],
  ],
  4: [
    [
      "Why is it still dark?",
      "The wire has voltage, but charge needs a complete path back to the battery to keep moving. Find the gap below the lamp.",
      "Build the way back",
      "gap",
    ],
  ],
  6: [
    [
      "Watch the dots",
      "The lamp lights because charge now flows around a closed loop. The amount of charge passing a point each second is called current. Faster dots mean more current.",
      "Look at the direction",
      "dc",
    ],
    [
      "Direct current (DC)",
      "Watch one side of the loop. The dots keep moving the same way. This is direct current. A battery keeps its positive and negative ends fixed.",
      "Compare another source",
      "dc",
    ],
    [
      "Alternating current (AC)",
      "A different source can reverse its push again and again. The dots then move back and forth. That is alternating current. Your actual lamp still runs on the battery.",
      "Back to my lamp",
      "ac",
    ],
    [
      "Measuring the flow",
      "Current is measured in amperes, or amps (A). A milliamp (mA) is one thousandth of an amp. Your lamp carries 0.03 amps. That is 30 milliamps.",
      "Check the reading",
      "units",
    ],
    [
      "Read the lamp",
      "The label says 30 mA. What is it measuring?",
      "Current",
      "units",
      "Voltage",
      "Volts measure the push. Milliamps measure how much charge passes each second.",
    ],
    [
      "What slows the flow?",
      "Materials oppose the movement of charge. We call this resistance. The lamp already has some. A resistor is a part designed to add more.",
      "Make a prediction",
      "slow",
    ],
    [
      "Predict first",
      "Keep the battery the same and add resistance. What will happen to the current?",
      "It will fall",
      "slow",
      "It will rise",
      "The battery pushes just as hard, but the path now offers more opposition. Watch the slower dots.",
    ],
    [
      "Measuring resistance",
      "We measure resistance in ohms, written Ω. Your lamp has 300 ohms. The new resistor adds 900 ohms in the same path. Together they make 1,200 ohms.",
      "Try the resistor",
      "series",
    ],
  ],
  7: [
    [
      "See the difference",
      "The lamp went from 30 to 7.5 milliamps. With four times the resistance, only a quarter as much charge passes per second.",
      "See the calculation",
      "compare",
    ],
    [
      "Ohm’s law",
      "Divide the battery voltage by the total resistance to get current in amps. Here 9 divided by 1,200 gives 0.0075 amps, or 7.5 milliamps.",
      "Try a new target",
      "formula",
    ],
    [
      "Your first contract",
      "The customer needs 10 milliamps. You have 7.5. Keep the battery fixed. Which change will bring more current through the lamp?",
      "Less resistance",
      "compare",
      "More resistance",
      "More resistance slows the flow further. Reduce the resistor value to let more charge through.",
    ],
  ],
};
export function Sketch({ kind }: { kind?: string }) {
  if (
    kind === "goal" ||
    kind === "score" ||
    kind === "series" ||
    kind === "formula" ||
    kind === "units" ||
    kind === "volts"
  )
    return (
      <div className="demoText">
        {
          {
            goal: "Battery  →  Wires  →  Lamp",
            score: "★ +1     ·     £200 + bonus",
            series: "300 Ω + 900 Ω = 1,200 Ω",
            formula: "9 V ÷ 1,200 Ω = 0.0075 A",
            units: "0.03 A = 30 mA",
            volts: "−  0 V   ▰▰▰   9 V  +",
          }[kind]
        }
      </div>
    );
  const alt = kind === "ac",
    two = kind === "slow" || kind === "compare";
  return (
    <svg
      viewBox="0 0 240 76"
      className="flowSketch"
      aria-label={
        alt
          ? "Charge moving back and forth"
          : two
            ? "Two different rates of flow"
            : "Charge moving along a wire"
      }
    >
      {[0, ...(two ? [1] : [])].map((i) => (
        <g key={i} transform={"translate(0 " + (two ? 20 + 36 * i : 38) + ")"}>
          <path
            d={kind === "gap" ? "M12 0H96 M144 0H225" : "M12 0H178"}
            stroke="#53728a"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {kind !== "gap" &&
            [0, 1, 2, 3].map((j) => (
              <circle key={j} r="4" fill="#ffe19e">
                <animate
                  attributeName="cx"
                  values={
                    alt
                      ? 14 + j * 37 + ";" + (48 + j * 37) + ";" + (14 + j * 37)
                      : "12;178"
                  }
                  dur={alt ? "2s" : i ? "8s" : "2s"}
                  begin={alt ? "0s" : -j * (i ? 2 : 0.5) + "s"}
                  repeatCount="indefinite"
                />
              </circle>
            ))}
          <text
            x={kind === "gap" ? 100 : 187}
            y="4"
            fill="#ebf5ff"
            fontSize="12"
          >
            {kind === "gap"
              ? "Gap"
              : kind === "compare"
                ? i
                  ? "7.5 mA"
                  : "30 mA"
                : two
                  ? i
                    ? "Slower"
                    : "Faster"
                  : alt
                    ? "↔"
                    : "→"}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function Experiment({
  id,
  finish,
  back,
}: {
  id: number;
  finish: () => void;
  back: () => void;
}) {
  const l = labs[id],
    [i, set] = React.useState(0);
  const [answer, respond] = React.useState("");
  const [q, right, b, c, why] = questions[id];
  const [options] = React.useState(() => {
    const choices = [b, c];
    choices.splice(Math.floor(Math.random() * 3), 0, right);
    return choices;
  });
  const vals = l.values.map(l.read),
    lo = Math.min(0, ...vals),
    hi = Math.max(...vals),
    x = (j: number) => 12 + (256 * j) / (vals.length - 1),
    y = (v: number) => 96 - (82 * (v - lo)) / (hi - lo);
  const fmt = (v: number) => Number(v.toPrecision(4));
  return (
    <>
      <button onClick={back}>← All lessons</button>
      <h3>{l.title}</h3>
      {labs.findIndex((t) => t.level === l.level) === id ? (
        <p>{primers[l.level]}</p>
      ) : (
        <details>
          <summary>Key terms</summary>
          <p>{primers[l.level]}</p>
        </details>
      )}
      {l.level === 6 && <Sketch kind="ac" />}
      <p>{l.text}</p>
      <section>
        <b>{l.formula}</b>
      </section>
      <b>{q}</b>
      {answer !== right ? (
        <>
          {options.map((x) => (
            <button
              key={x}
              className="choice"
              disabled={answer === x}
              onClick={() => {
                respond(x);
                if (x === right) {
                  set(l.values.findIndex((x) => hit(l, x)));
                  window.dispatchEvent(new Event("lesson-correct"));
                }
              }}
            >
              {x}
            </button>
          ))}
          {answer && <p role="status">Try again. {why}</p>}
        </>
      ) : (
        <>
          <section role="status">
            <b>Correct</b>
            <p>{why}</p>
          </section>
          <p>
            Explore the graph. The gold line marks {l.target} {l.out}.
          </p>
          <div className="graph">
            <div className="row">
              Output ({l.out})
              <b>
                {fmt(vals[i])} {l.out}
              </b>
            </div>
            <svg viewBox="0 0 280 116" aria-label="Output against slider value">
              <path d="M12 10V96H268" fill="none" stroke="#89a7bf" />
              <path
                d={"M12 " + y(l.target) + "h256"}
                stroke="#ffcf75"
                strokeDasharray="5 4"
              />
              <polyline
                fill="none"
                stroke="#7ce6f0"
                strokeWidth="2"
                points={vals.map((v, j) => x(j) + "," + y(v)).join(" ")}
              />
              <circle cx={x(i)} cy={y(vals[i])} r="5" fill="white" />
              <text x="12" y="111" fill="white" fontSize="11">
                {l.values[0]}
              </text>
              <text x="268" y="111" textAnchor="end" fill="white" fontSize="11">
                {fmt(l.values.at(-1)!)}
              </text>
            </svg>
            <small>White dot = your reading · Gold line = target</small>
          </div>
          <label>
            {l.control}
            <b>
              {fmt(l.values[i])} {l.unit}
            </b>
          </label>
          <input
            aria-label={l.control}
            type="range"
            min="0"
            max={vals.length - 1}
            value={i}
            onChange={(e) => set(+e.target.value)}
          />
          <button className="primary" onClick={finish}>
            Complete lesson ✓
          </button>
        </>
      )}
      <a
        href={"https://www.allaboutcircuits.com/textbook/" + l.path}
        target="_blank"
      >
        Read the textbook section ↗
      </a>
    </>
  );
}
