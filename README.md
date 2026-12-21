# Circuit City

A browser-based electronics city builder with 14 contracts, guided experiments and an unlimited sandbox. Built with React, TypeScript, Three.js and Vite.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm test
npx vite
```

Run `npm run build` to produce a static site in `dist`. Serve at the domain root. Sandbox and campaign saves are separate and stored locally in your browser.

## Try an amplifier

Open Sandbox. Place a generator (G) on spare ground and set its peak voltage to 0.001 V. Place an amplifier (A) and a lamp (L) on opposite edges of a square. Connect the remaining edges with wires (W). Select the amplifier and choose the generator under Signal source. With gain 10 the lamp should show 10 mV peak. Switch polarity to invert the waveform.

The operational amplifier is an ideal closed-loop voltage source with implicit power and feedback. It has no separate feedback pins, clipping or bandwidth limit. The ultrasound finale is an educational electrical model.

## Visual controls

Drag with Select to pan, Shift-drag to rotate and scroll to zoom. Enable Voltage elevation in Settings to see instantaneous node voltage as height. Steady nonzero voltages are gold. Alternating voltage colour tracks phase. Moving dots follow conventional current.
