// All audio starts from a user gesture. Dynamic effects follow the simulation.
let ctx: AudioContext,
  bus: GainNode,
  hum: OscillatorNode,
  hg: GainNode,
  echo: DelayNode,
  air: GainNode;
export function initialise() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  preloadEdits();
  bus = ctx.createGain();
  bus.gain.value = 0.78;
  bus.connect(ctx.destination);
  echo = ctx.createDelay();
  echo.delayTime.value = 0.36;
  let wet = ctx.createGain();
  wet.gain.value = 0.19;
  echo.connect(wet);
  wet.connect(bus);
  wet.connect(echo);
  hum = ctx.createOscillator();
  hg = ctx.createGain();
  hg.gain.value = 0;
  hum.connect(hg).connect(bus);
  hum.start();
  let wind = ctx.createBufferSource(),
    noise = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    let a = noise.getChannelData(c);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  wind.buffer = noise;
  wind.loop = true;
  let filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 780;
  air = ctx.createGain();
  air.gain.value = 0.025;
  wind.connect(filter).connect(air).connect(bus);
  wind.start();
}
export function tone(f = 560, len = 0.1, vol = 0.05, delay = 0, pan = 0) {
  initialise();
  let t = ctx.currentTime + delay;
  let p = ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(bus);
  p.connect(echo);
  for (let h of [1, 2.002, 3.98]) {
    let a = ctx.createOscillator(),
      g = ctx.createGain();
    a.frequency.value = f * h;
    a.connect(g).connect(p);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.exponentialRampToValueAtTime(vol / h ** 2, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.00001, t + len / Math.sqrt(h));
    a.start(t);
    a.stop(t + len + 0.05);
  }
}
let bar = 0,
  next = 0;
const harmony = [
  [130.81, 196, 329.63, 392, 493.88, 587.33],
  [110, 164.81, 261.63, 329.63, 392, 493.88],
  [87.31, 130.81, 261.63, 329.63, 392, 440],
  [98, 146.83, 246.94, 293.66, 392, 440],
];
export function updateAudio(
  on: boolean,
  playing: boolean,
  hz: number,
  night: number,
) {
  if (!ctx) return;
  let t = ctx.currentTime;
  bus.gain.setTargetAtTime(on ? 0.78 : 0, t, 0.05);
  air.gain.setTargetAtTime(0.018 + 0.008 * Math.sin(t * 0.4), t, 0.12);
  hg.gain.setTargetAtTime(hz && playing ? 0.015 : 0, t, 0.09);
  hum.frequency.setTargetAtTime(70 + 35 * Math.log10(1 + hz), t, 0.09);
  if (on && playing && t > next) {
    next = t + 5.4;
    let notes = harmony[bar++ % 4];
    [0, 1, 2, 4, 3, 5].forEach((n, i) => {
      if (i > 2 && Math.random() < 0.27) return;
      tone(
        notes[n],
        i < 2 ? 4.8 : 3.2,
        0.027 - i * 0.002,
        i * 0.6,
        (i - 2.5) * 0.18,
      );
    });
    if (night < 0.35 && Math.random() < 0.48) {
      for (let i = 0; i < 3; i++)
        tone([1710, 2180, 1970][i], 0.18, 0.003, 3.94 + i * 0.1, 0.66);
    }
  }
}

const clips = new Map<string, AudioBuffer>();
function preloadEdits() {
  for (const key of ["build", "salvage", "charge", "discharge", "heat"]) {
    fetch("/" + key + ".wav")
      .then((r) => r.arrayBuffer())
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((clip) => clips.set(key, clip))
      .catch(() => {});
  }
}
export function editSound(
  key: "build" | "salvage" | "charge" | "discharge" | "heat",
) {
  initialise();
  const buffer = clips.get(key);
  if (!buffer) {
    tone(key === "build" ? 860 : 390, 0.1);
    return;
  }
  const src = ctx.createBufferSource(),
    level = ctx.createGain();
  src.buffer = buffer;
  level.gain.value = 0.42;
  src.connect(level).connect(bus);
  src.start();
}
