import React from "react";
export function CircuitSketch({ n }: { n: number }) {
  const split = n === 3,
    cap = [4, 8, 9, 10, 14].includes(n),
    coil = [5, 7, 10].includes(n),
    gen = n >= 6,
    boost = n === 12 || n === 13;
  const path = (d: string) => (
    <path
      d={d}
      stroke="#64817e"
      strokeWidth="2.5"
      fill="none"
      strokeLinejoin="round"
    />
  );
  const zig = (x: number, y: number, angle = 0) => (
    <g transform={"translate(" + x + " " + y + ")rotate(" + angle + ")"}>
      {path("M0 0l5 -6 8 12 8 -12 8 12 8 -12 6 6")}
    </g>
  );
  const flux = (d: string, speed: number) => (
    <circle r="3.6" fill="#f99726">
      <animateMotion path={d} dur={speed + "s"} repeatCount="indefinite" />
    </circle>
  );
  const load = split ? "M132 16H220V87H132" : "M52 16H220V87H52";
  return (
    <svg
      className="sketch"
      viewBox="0 0 268 103"
      role="img"
      aria-label="Animated conceptual circuit"
    >
      {path("M38 39V16H75 M38 63V87H220V73 M220 30V16H118")}
      {gen ? (
        <>
          <circle
            cx="38"
            cy="51"
            r="13"
            fill="none"
            stroke="#64817e"
            strokeWidth="2"
          />
          {path("M28 51q5 -13 10 0t10 0")}
        </>
      ) : (
        <>{path("M38 39v8m-13 0h26m-20 8h14m-7 0v8")}</>
      )}
      {split ? (
        <>
          {path("M75 16H132V30 M132 73V87")}
          {zig(132, 30, 90)}
          {flux("M132 16V87", 1.4)}
        </>
      ) : boost ? (
        <>{path("M75 16H85L85 3L112 16L85 29V16 M112 16H118")}</>
      ) : (
        zig(75, 16)
      )}
      {cap ? (
        <>
          {path("M220 30V46M201 46H239 M201 56H239M220 56V73")}
          <rect x="201" y="47" height="8" width="38" fill="#f6ac33">
            <animate
              attributeName="opacity"
              values=".05;1;.05"
              dur="3s"
              repeatCount="indefinite"
            />
          </rect>
        </>
      ) : coil ? (
        <>
          {path("M220 30c25 0 25 14 0 14s-25 14 0 14s25 15 0 15")}
          <circle cx="220" cy="52" r="16" fill="none" stroke="#00afac">
            <animate
              attributeName="r"
              values="12;31;12"
              dur="2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="1;0;1"
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>
        </>
      ) : (
        zig(220, 30, 90)
      )}
      {cap ? (
        <>
          {flux("M38 39V16H220V43", 2)}
          {flux("M220 59V87H38V63", 2)}
        </>
      ) : gen ? (
        <>{flux("M38 39V16H220V87H38V63V87H220V16H38V39", 4)}</>
      ) : (
        <>
          {flux(load, split ? 3 : 2)}
          {flux("M132 87H38V63", 1.3)}
          {flux("M38 39V16H132", 1.3)}
        </>
      )}
      <text
        x={split ? 87 : 130}
        y="56"
        textAnchor="middle"
        fontSize="12"
        fontWeight="900"
        fill="#087e74"
      >
        {
          [
            "",
            "I = V / R",
            "V₁ + V₂",
            "I₁ + I₂",
            "Charge",
            "Field",
            "Sine wave",
            "Lag",
            "Low pass",
            "High pass",
            "Resonance",
            "Load",
            "Gain",
            "Power",
            "Piezo",
          ][n]
        }
      </text>
    </svg>
  );
}
