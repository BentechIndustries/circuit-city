import React from "react";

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
