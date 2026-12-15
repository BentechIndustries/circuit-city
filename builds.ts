import { solve, mag, arg, type Part } from "./sim";
export type Build = {
  goal: string;
  kit: string[];
  change: number;
  variants: string[];
  metric: string;
  explain: string[];
  takeaway: string;
};
const builds: Build[] = [];
function add(
  goal: string,
  kit: string,
  change: number,
  variants: string,
  metric: string,
  explain: string,
  takeaway: string,
) {
  builds.push({
    goal,
    kit: kit.split("|"),
    change,
    variants: variants.split("|"),
    metric,
    explain: explain.split("|"),
    takeaway,
  });
}
export { builds };
const lamp = "Battery|Resistor|Lamp",
  divider = "Battery|Upper resistor|Lower resistor",
  cap = "Battery|Resistor|Capacitor",
  coil = "Battery|Resistor|Coil",
  signal = "Generator|Resistor|Scope",
  filter = "Generator|Resistor|Capacitor",
  tuned = "Generator|Coil|Capacitor",
  amp = "Signal|Amplifier|Scope",
  speed = "Slow wave|Middle wave|Fast wave",
  strength = "Weak battery|Mid battery|Strong battery";
add(
  "Dim a lamp without changing its battery. Fit each resistor and watch the flow.",
  lamp,
  1,
  "Small resistor|Mid resistor|Large resistor",
  "Current",
  "Charge flows quickly. The lamp shines brightly.|More of the push is used by the resistor. Less current reaches the lamp.|The whole loop slows down, including the wire before the resistor.",
  "Resistance limits the flow everywhere in a single loop. The lamp dims because it receives less power.",
);
add(
  "Feed a delicate device from the junction of two resistors. Change the upper one.",
  divider,
  1,
  "Small resistor|Equal resistor|Large resistor",
  "Tap voltage",
  "Most voltage appears on the lower resistor.|Identical resistors split the available voltage evenly.|The upper resistor takes most of the voltage.",
  "The tap sits partway between the battery terminals in voltage. Its position depends on the balance of resistance.",
);
add(
  "Build a resistor chain and move a meter probe up the chain.",
  "Battery|Resistor chain|Meter",
  2,
  "Low tap|Middle tap|High tap",
  "Meter voltage",
  "Only one section separates the probe from the return.|The probe spans two identical sections.|The probe spans three sections. Its reading is larger.",
  "A voltage reading compares two places. The meter reads more as you include more of the chain, even though the current stays the same.",
);
add(
  "Keep one lamp fixed. Swap its neighbour and follow both voltage drops.",
  "Battery|Second lamp|First lamp",
  1,
  "Low resistance|Equal lamps|High resistance",
  "First lamp drop",
  "The second lamp takes little of the rise.|Each lamp accounts for half the battery rise.|The second lamp takes most of the rise.",
  "Follow the loop home. Every volt gained at the battery is accounted for by the drops across the lamps.",
);
add(
  "Charge two plates. Swap the battery and watch how much charge gathers.",
  cap,
  0,
  strength,
  "Stored charge",
  "A small voltage separates a little charge.|More electrons move from one plate to the other through the outside circuit.|More charge builds a stronger electric field in the gap.",
  "An insulating gap keeps the charges apart. The electric field stores energy even after current stops.",
);
add(
  "Build a charge store. Try three plate gaps with the same battery.",
  cap,
  2,
  "Close plates|Mid gap|Wide gap",
  "Stored charge",
  "Close opposite charges attract strongly, so more fit at this voltage.|A larger gap reduces storage.|Widely separated plates store the least charge.",
  "Closer or larger plates store more charge at the same voltage. The insulating material matters too.",
);
add(
  "Build a timer and connect a second identical capacitor in two different ways.",
  cap,
  2,
  "Single plate pair|Two in series|Two in parallel",
  "Charging time",
  "One capacitor sets the baseline.|End to end, the pair shares the voltage and fills sooner.|Side by side, each sees the full voltage. More charge must move.",
  "Capacitors in parallel add storage. In series the pair stores less charge per volt than either alone.",
);
add(
  "Make a temporary current pulse. Try each resistance and watch the plates fill.",
  cap,
  1,
  "Small resistor|Mid resistor|Large resistor",
  "Initial current",
  "Current starts high and quickly fades.|The plates push back as they charge. Current falls as voltage rises.|A narrow trickle keeps flowing for longer.",
  "Current is strongest when the plates are empty. Once they reach battery voltage, there is no push left across the resistor.",
);
add(
  "Build a delay for a light sensor. Swap the capacitor and compare the rise times.",
  cap,
  2,
  "Small store|Mid store|Large store",
  "Time to 63%",
  "Little charge is needed, so voltage rises quickly.|Twice the storage takes twice as long.|The largest store takes longest to reach the same fraction.",
  "The time constant marks about two thirds of the rise. Both resistance and storage stretch the delay.",
);
add(
  "Build an electromagnet. Change the battery and watch the energy in the field.",
  coil,
  0,
  strength,
  "Field energy",
  "A small current creates a weak field.|Twice the current stores four times the energy.|The largest current builds the strongest field.",
  "A coil stores energy in a magnetic field while current flows. The field releases energy when current falls.",
);
add(
  "Drive a coil with a rising, steady or falling current. Watch for reversed voltage.",
  "Current driver|Coil|Scope",
  0,
  "Rising current|Steady current|Falling current",
  "Coil voltage",
  "The growing field absorbs energy.|The field is steady. An ideal coil needs no voltage to hold the current.|Voltage flips as the field returns energy.",
  "A coil reacts to how quickly current changes. A large steady current can have zero coil voltage.",
);
add(
  "Build a magnetic delay. Compare one coil with two uncoupled coils.",
  coil,
  2,
  "One coil|Two in series|Two in parallel",
  "Rise time",
  "A single field slows the rise.|Both coils oppose the same change, stretching the delay.|The branches share the current change. The total rises faster.",
  "Independent coils add inductance in series. In parallel they act like a smaller coil.",
);
add(
  "Start a coil from rest. Change its size and compare the current traces.",
  coil,
  2,
  "Small coil|Mid coil|Large coil",
  "Time to 63%",
  "The field builds quickly.|A larger field takes longer to establish.|The current builds slowly but heads for the same final value.",
  "A coil resists changes in current. The resistor determines where current settles.",
);
add(
  "Power a speaker. Compare a steady push with two rhythms of back-and-forth motion.",
  "Source|Speaker|Scope",
  0,
  "Battery|Slow wave|Fast wave",
  "Cycles per second",
  "The cone moves once and stays displaced.|Reversing the push makes the cone vibrate.|Faster reversals create a higher pitch.",
  "Direct current flows one way. Alternating current reverses, driving repeated movement in speakers and ultrasound transducers.",
);
add(
  "Heat the same lamp with a battery and two alternating signals.",
  "Source|Lamp|Scope",
  0,
  "Battery|Equal peak|Taller wave",
  "Lamp heat",
  "A steady push heats continuously.|The wave only touches that peak briefly. It heats less.|A taller wave delivers the same average heat as the battery.",
  "Root mean square measures the steady voltage that would produce the same heating. Equal peaks can give different heating.",
);
add(
  "Combine two waves. Change the timing of the second signal.",
  "First signal|Second signal|Scope",
  1,
  "In step|Quarter late|Half late",
  "Combined peak",
  "The peaks reinforce each other.|One wave peaks while the other crosses zero.|Each push is cancelled by an equal pull.",
  "Phase describes relative timing within a cycle. It can change the combined signal without changing either wave’s height.",
);
add(
  "Build a series circuit and change its energy storage. Watch how the voltage arrow turns.",
  "Generator|Resistor|Storage",
  2,
  "Capacitor|Plain wire|Coil",
  "Impedance",
  "The capacitor contributes a downward arrow. Current leads.|Only resistance remains. Voltage and current align.|The coil contributes an upward arrow. Current lags.",
  "A complex number keeps both length and direction. Resistance points right. Reactance points up or down. Their combined length measures opposition.",
);
add(
  "Send three rhythms through a coil. Find which is most strongly opposed.",
  "Generator|Resistor|Coil",
  0,
  speed,
  "Current peak",
  "Slow changes give current time to grow.|The coil increasingly matters.|Current barely builds before the push reverses.",
  "Inductive reactance increases with frequency. Current reaches its peak after the coil voltage.",
);
add(
  "Feed three rhythms into a capacitor and compare moving charge.",
  filter,
  0,
  speed,
  "Current peak",
  "The plates have time to fill. Flow slows.|The plates repeatedly fill and empty.|Rapid reversals keep more charge moving each second.",
  "Capacitive reactance falls as frequency rises. Current peaks before capacitor voltage.",
);
add(
  "Separate slow motion from fast noise. Test both outputs of a filter.",
  "Generator|Resistor|Capacitor",
  0,
  speed,
  "Capacitor signal",
  "The slow signal mostly appears across the capacitor.|Both outputs have equal amplitude at the crossover.|The resistor receives most of this fast signal.",
  "A filter favours some frequencies. Which frequencies pass depends on where you listen.",
);
add(
  "Build a noise smoother. Take the output across the capacitor.",
  filter,
  0,
  speed,
  "Output peak",
  "The plates follow slow changes.|At cutoff the output is about seven tenths of the input.|The plates cannot charge much before the signal flips.",
  "Across the capacitor you keep slow changes and suppress high-frequency noise.",
);
add(
  "Build a treble channel. Take the output across the resistor.",
  filter,
  0,
  speed,
  "Output peak",
  "Little current flows, so little voltage appears across the resistor.|At cutoff the output is about seven tenths of the input.|Rapid changes drive current through the resistor.",
  "Across the resistor you keep fast fluctuations and suppress steady offsets.",
);
add(
  "Build a signal chain. Add identical doubling stages and compare each step.",
  amp,
  1,
  "One stage|Two stages|Three stages",
  "Voltage gain",
  "One stage doubles the wave height.|A second doubling makes four times the original height.|A third makes eight times the height.",
  "Each doubling adds about six decibels. Equal steps on this scale represent equal multiplication.",
);
add(
  "Connect a charged capacitor to a coil. Change the coil to slow the energy exchange.",
  "Charged plates|Coil|Scope",
  1,
  "Small coil|Mid coil|Large coil",
  "Swing period",
  "Energy swings rapidly between fields.|The electric field fades as the magnetic field grows.|The larger coil stretches each swing.",
  "Like a pendulum, energy trades forms. The coil keeps current going and charges the plates in reverse.",
);
add(
  "Put a coil and capacitor side by side. Find where the supply does the least work moving charge.",
  tuned,
  0,
  speed,
  "Supply current",
  "The coil branch draws more current.|Opposite branch currents cancel at the source. A small loss remains.|The capacitor branch dominates.",
  "At parallel resonance energy circulates between branches. The source sees high impedance and supplies little current.",
);
add(
  "Put the coil and capacitor end to end. Find the strongest flow.",
  tuned,
  0,
  speed,
  "Supply current",
  "The capacitor limits current.|The two reactive voltage drops cancel. Only resistance limits flow.|The coil limits current.",
  "Series resonance gives minimum impedance and maximum current. Individual component voltages can still be large.",
);
add(
  "Build a radio tuner. Swap loss resistors to compare the width of the response.",
  "Generator|Loss resistor|Tuned pair",
  1,
  "Low loss|Mid loss|High loss",
  "Bandwidth",
  "Only a narrow band passes strongly.|More loss spreads the response.|Heavy damping makes the tuner less selective.",
  "A high quality factor means low loss and a narrow band. The graph compares each peak with its own maximum.",
);
add(
  "Light a lamp through a source that wastes some energy as heat. Try three lamps and watch where the power goes.",
  "Battery|Source resistance|Lamp",
  2,
  "Low resistance|Mid resistance|High resistance",
  "Lamp power",
  "Plenty of current flows, but most voltage is lost inside the source. The source runs hot.|The lamp now gets enough voltage and current together. It shines brightest.|The lamp gets almost all the voltage but hardly any current. It dims again.",
  "The brightest lamp matches the source resistance. This delivers the most power to the lamp, even though half still heats the source.",
);
add(
  "Feed a tiny signal into an amplifier. Increase the input until the output flattens.",
  amp,
  0,
  "Small input|Mid input|Large input",
  "Output peak",
  "The small wave is enlarged faithfully.|The output approaches its supply limit.|The peaks flatten against the supply rails. Detail is lost.",
  "An operational amplifier uses power from its supply. It cannot make a wave taller than those limits.",
);
add(
  "Build a difference amplifier. Add the same interference to both inputs.",
  "Input pair|Amplifier|Scope",
  0,
  "Clean pair|Shared noise|One noisy input",
  "Output peak",
  "The amplifier responds to the difference.|Both inputs move together. The interference cancels.|Noise on just one input appears in the output.",
  "A differential measurement rejects shared motion. A single-ended measurement against ground would include it.",
);
add(
  "Build an amplifier and return some output to its negative input.",
  "Signal|Amplifier|Return path",
  2,
  "Open loop|Light feedback|More feedback",
  "Output peak",
  "With no correction the wave clips.|Returning a little output reduces the error and restores the shape.|More correction reduces gain further.",
  "Negative feedback pushes back against output changes. You trade raw gain for a more predictable response.",
);
add(
  "Set the gain of a non-inverting amplifier with a feedback divider.",
  "Signal|Amplifier|Divider",
  2,
  "Equal pair|Long upper arm|Longest arm",
  "Output peak",
  "Half the output returns. The amplifier doubles the signal.|Less output returns, so the amplifier works harder.|The smallest returned fraction gives the largest gain.",
  "The amplifier raises its output until the divided signal follows the input. The two waves keep the same polarity.",
);
add(
  "Drive a high-resistance load through a transformer. Change the winding ratio.",
  "Generator|Transformer|Load",
  1,
  "Equal turns|Double output turns|Fourfold turns",
  "Load power",
  "The source sees too much resistance.|The transformer makes the load look just right.|Too much transformation now makes it look too small.",
  "A matching network changes what the source sees. A coil and capacitor can also do this over a narrow range of frequencies.",
);
add(
  "Brighten a lamp safely by changing the battery. Watch the heating as you go.",
  lamp,
  0,
  strength,
  "Lamp power",
  "The lamp receives little energy each second.|Doubling voltage quadruples heating.|The lamp crosses its heat rating. Reduce voltage to protect it.",
  "Power is energy delivered each second. Raising voltage also raises current, so heating increases especially quickly.",
);
add(
  "Light two lamps from one battery. Change the second lamp and watch how current splits.",
  "Battery|Shared resistor|Second lamp",
  2,
  "Easy second path|Equal lamps|Hard second path",
  "Battery current",
  "The easier second path carries more of the flow. Even the first lamp changes because the shared resistor carries both currents.|The two lamps share equally. Each gets 10 milliamps, while the common resistor carries 20.|The second path takes less current. The first lamp now receives more voltage.",
  "Parallel paths share voltage. The shared resistor carries the total current and uses most of the battery voltage, so even correctly wired lamps can look dim.",
);
const trace = (fn: (x: number) => number) =>
  Array.from({ length: 161 }, (_, i) => fn(i / 160));
const wave = (x: number, n = 2) => Math.sin(x * Math.PI * 2 * n);
const line = (v: number) => trace(() => v);
export function measure(id: number, i: number) {
  const pick = (a: number, b: number, c: number) => [a, b, c][i];
  const output = (
    value: number,
    unit: string,
    first: string,
    a: number[],
    second: string,
    b: number[],
    axis = "Time",
    glow = 0,
    flow = 0,
    heat = 0,
  ) => ({ value, unit, first, a, second, b, axis, glow, flow, heat });
  const dc = (v: number, r: number, l: number) => {
    const ps: Part[] = [
      { id: 0, k: "battery", v, a: "a", b: "g" },
      { id: 1, k: "r", v: r, a: "a", b: "b" },
      { id: 2, k: "lamp", v: l, a: "b", b: "g" },
    ];
    const d = solve(ps);
    return {
      load: d[2].power,
      loss: d[1].power,
      current: mag(d[1].i),
      drop: mag(d[2].u),
    };
  };
  if (id === 34) {
    const d = solve([
      { id: 0, k: "battery", a: "p", b: "g", v: 9 },
      { id: 1, k: "r", a: "p", b: "x", v: 425 },
      { id: 2, k: "lamp", a: "x", b: "g", v: 50 },
      { id: 3, k: "lamp", a: "x", b: "g", v: pick(25, 50, 100) },
    ]);
    return output(
      mag(d[0].i) * 1000,
      "mA",
      "First lamp",
      line(mag(d[2].i) * 1000),
      "Second lamp",
      line(mag(d[3].i) * 1000),
      "Current",
      1,
      1,
    );
  }
  if ([0, 1, 2, 3, 27, 33].includes(id)) {
    const volts = id === 27 ? 2 : id === 33 ? pick(2, 4, 8) : 9;
    const r =
      id === 27
        ? 50
        : id === 33
          ? 10
          : id === 2
            ? pick(300, 200, 100)
            : pick(100, 300, 900);
    const l =
      id === 27
        ? pick(5, 50, 500)
        : id === 33
          ? 50
          : id === 2
            ? pick(100, 200, 300)
            : 300;
    const { load, loss, current, drop } = dc(volts, r, l);
    if (id === 27 || id === 33)
      return output(
        load * 1000,
        "mW",
        "Lamp",
        line(load * 1000),
        "Source resistor",
        line(loss * 1000),
        "Power",
        load / (id === 27 ? 0.02 : 1),
        current / 0.04,
        loss,
      );
    return output(
      id === 0 ? current * 1000 : drop,
      id === 0 ? "mA" : "V",
      id === 0 ? "Lamp" : "Lower section",
      line(drop),
      "Rest of loop",
      line(volts - drop),
      "Voltage",
      id === 0 || id === 3 ? load / 0.152 : 0,
      current / 0.023,
    );
  }
  if (id >= 4 && id <= 12) {
    if (id === 10) {
      const slope = pick(1, 0, -1);
      return output(
        10 * slope,
        "mV",
        "Current",
        trace((x) => 0.5 + slope * (x - 0.5)),
        "Coil voltage",
        line(slope),
      );
    }
    const isCap = id < 9,
      v = [4, 9].includes(id) ? pick(1, 2, 4) : 3;
    const r = id === 7 ? pick(500, 1000, 2000) : isCap ? 1000 : 10;
    const size =
      id === 5
        ? pick(20, 10, 5)
        : id === 6
          ? pick(10, 5, 20)
          : id === 11
            ? pick(10, 20, 5)
            : [8, 12].includes(id)
              ? pick(5, 10, 20)
              : 10;
    const tau = isCap ? (r * size) / 1000 : size / r;
    const rising = trace((x) => 1 - Math.exp((-x * (isCap ? 60 : 6)) / tau)),
      falling = rising.map((y) => 1 - y);
    const value =
      id === 4 || id === 5
        ? size * v
        : id === 7
          ? (1000 * v) / r
          : id === 9
            ? 0.5 * size * (v / r) ** 2
            : tau;
    return output(
      value,
      id === 4 || id === 5 ? "µC" : id === 7 ? "mA" : id === 9 ? "mJ" : "ms",
      isCap ? "Plate voltage" : "Current",
      rising,
      isCap ? "Current" : "Coil voltage",
      falling,
      isCap ? "0 → 60 ms" : "0 → 6 ms",
    );
  }
  if (id === 13 || id === 14) {
    const a = trace((x) =>
      i === 0
        ? 1
        : wave(x, id === 13 ? pick(0, 1, 4) : 2) *
          (i === 2 && id === 14 ? Math.SQRT2 : 1),
    );
    return output(
      id === 13 ? pick(0, 1, 4) : pick(10, 5, 10),
      id === 13 ? "Hz" : "mW",
      "Drive",
      a,
      "Zero",
      line(0),
      id === 13 ? "One second" : "Time",
      id === 14 ? pick(1, 0.5, 1) : 0,
    );
  }
  if (id === 15) {
    const a = trace((x) => wave(x)),
      b = trace((x) => wave(x - i / 8));
    return output(
      pick(2, Math.SQRT2, 0),
      "V",
      "First input",
      a,
      "Second input",
      b,
    );
  }
  if (id === 16) {
    const react = pick(-4, 0, 4);
    return output(
      Math.hypot(3, react),
      "Ω",
      "Resistance",
      line(3),
      "Reactance",
      line(react),
      "Vector",
    );
  }
  if ([17, 18, 19, 20, 21, 24, 25].includes(id)) {
    const f = pick(100, 1000, 10000),
      w = 2 * Math.PI * 1000;
    const parallel = id === 24,
      rlc = id >= 24;
    const ps: Part[] = [
      { id: 0, k: "gen", v: 1, a: "s", b: "g" },
      {
        id: 1,
        k: "r",
        v: parallel ? 1000 : rlc ? 10 : 100,
        a: "s",
        b: parallel ? "g" : "a",
      },
    ];
    if (rlc || id === 17)
      ps.push({
        id: 2,
        k: "l",
        v: 1e5 / w,
        a: parallel ? "s" : "a",
        b: id === 25 ? "b" : "g",
      });
    if (id !== 17)
      ps.push({
        id: 3,
        k: "c",
        v: 1e4 / w,
        a: parallel ? "s" : id === 25 ? "b" : "a",
        b: "g",
      });
    const d = solve(ps, f),
      current = mag(d[0].i) * 1000;
    const sample = (z: number[]) =>
      trace((x) => mag(z) * Math.sin(4 * Math.PI * x + arg(z)));
    if (rlc)
      return output(
        current,
        "mA",
        parallel ? "Coil current" : "Coil voltage",
        sample(parallel ? d[2].i : d[2].u),
        parallel ? "Plate current" : "Plate voltage",
        sample(parallel ? d[3].i : d[3].u),
        "Two cycles",
      );
    if (id <= 18)
      return output(
        current,
        "mA",
        "Voltage",
        sample(d[id === 17 ? 2 : 3].u),
        "Current × 100",
        sample(d[1].u),
        "Two cycles",
      );
    return output(
      mag(d[id === 21 ? 1 : 3].u),
      "V",
      "Capacitor",
      sample(d[3].u),
      "Resistor",
      sample(d[1].u),
      "Two cycles",
    );
  }
  if (id === 23) {
    const period = pick(1, 2, 4);
    const a = trace((x) => Math.cos((Math.PI * 8 * x) / period) ** 2);
    return output(
      period,
      "ms",
      "Electric energy",
      a,
      "Magnetic energy",
      a.map((x) => 1 - x),
      "0 → 4 ms",
    );
  }
  if (id === 26) {
    const width = pick(100, 250, 500);
    return output(
      width,
      "Hz",
      "Response",
      trace((x) => {
        const f = 500 + 1000 * x;
        return 1 / Math.hypot(1, (f - 1e6 / f) / width);
      }),
      "Half-power level",
      line(Math.SQRT1_2),
      "500 → 1,500 Hz",
    );
  }
  if (id === 32) {
    const n = pick(1, 0.5, 0.25),
      { load, loss, current } = dc(2, 50, n * n * 200);
    return output(
      load * 500,
      "mW",
      "Load",
      line(load * 500),
      "Source resistor",
      line(loss * 500),
      "Power",
      load / 0.02,
      current / 0.04,
    );
  }
  const gain =
    id === 22
      ? 2 ** (i + 1)
      : id === 28
        ? 1000
        : id === 29
          ? 10
          : id === 30
            ? 100 / (1 + 100 * pick(0, 0.04, 0.09))
            : pick(2, 5, 10);
  const input = trace(
    (x) =>
      wave(x) * (id === 28 ? pick(0.002, 0.005, 0.01) : 0.1) +
      (id === 29 && i > 0 ? 0.12 * wave(x, 6) : 0),
  );
  const out = input.map((v, j) =>
    Math.min(
      5,
      Math.max(
        -5,
        gain * (v - (id === 29 && i === 1 ? 0.12 * wave(j / 160, 6) : 0)),
      ),
    ),
  );
  return output(
    id === 22 ? 20 * Math.log10(gain) : Math.max(...out),
    id === 22 ? "dB" : "V",
    "Input",
    input,
    "Output",
    out,
  );
}
