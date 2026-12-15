// A single printed surface for both renderers. All live geometry is separate.
let cached: HTMLCanvasElement;
export function substrate() {
  if (cached) return cached;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 2048;
  cached = cv;
  const c = cv.getContext("2d")!;
  let seed = 223;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let a = c.createImageData(2048, 2048);
  for (let y = 0, i = 0; y < 2048; y++) {
    const grain = rnd() * 3;
    for (let x = 0; x < 2048; x++, i += 4) {
      let tone =
        grain + rnd() * 9 + Math.sin(x * 0.004) * Math.sin(y * 0.006) * 3;
      a.data[i] = 39 + tone;
      a.data[i + 1] = 50 + tone;
      a.data[i + 2] = 62 + tone;
      a.data[i + 3] = 255;
    }
  }
  c.putImageData(a, 0, 0);
  const path = (pts: number[][], color: string, w: number) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    for (let [x, y] of pts) c.lineTo(x, y);
    c.stroke();
  };
  // Low contrast etched buses on the inner layer, with chamfered corners.
  for (let i = 0; i < 32; i++) {
    c.save();
    c.translate((i % 4) * 512 + 30, (Math.floor(i / 4) % 4) * 512 + 50);
    if (i > 15) {
      c.translate(486, 48);
      c.rotate(Math.PI / 2);
    }
    const size = Math.floor(rnd() * 7 + 3),
      length = 80 + Math.floor(rnd() * 100),
      rise = Math.round(42 + rnd() * 110);
    c.translate(0, i > 15 ? 0 : 200 * rnd());
    for (let j = 0; j < size; j++) {
      let y = j * 10,
        span = length - j * 4;
      const route = [
        [0, y],
        [span, y],
        [span + rise, y + rise],
        [span + rise + 95, y + rise],
      ];
      path(route, "#121e2e87", 5);
      path(route, "#78859368", 2.6);
      for (let [x, z] of [route[0], route[3]]) {
        c.beginPath();
        c.arc(x, z, 3.3, 0, 7);
        c.fillStyle = "#5a6773";
        c.fill();
        c.beginPath();
        c.arc(x, z, 1.8, 0, 7);
        c.fillStyle = "#192537";
        c.fill();
      }
    }
    c.restore();
  }
  for (let i = 0; i < 180; i++) {
    let x = 32 + Math.floor(rnd() * 61) * 32,
      y = 32 + Math.floor(rnd() * 61) * 32;
    path(
      [
        [x - 4, y],
        [x + 4, y],
      ],
      "#b4babe50",
      1.4,
    );
    path(
      [
        [x, y - 4],
        [x, y + 4],
      ],
      "#b4babe50",
      1.4,
    );
  }
  return cv;
}
export function plot(l: number) {
  let cv = document.createElement("canvas"),
    w = 4 + 2 * l,
    h = 3 + 2 * l,
    k = Math.min(350, 3072 / w);
  cv.width = w * k;
  cv.height = h * k;
  let c = cv.getContext("2d")!;
  c.scale(k, k);
  let fill = c.createLinearGradient(0, 0, w, h);
  fill.addColorStop(0, "#677988bd");
  fill.addColorStop(0.47, "#455465d9");
  fill.addColorStop(1, "#303d4bc9");
  c.fillStyle = fill;
  c.fillRect(0.04, 0.04, w - 0.08, h - 0.08);
  c.lineWidth = 0.006;
  c.strokeStyle = "#d3e1ed70";
  c.setLineDash([0.048, 0.028]);
  c.strokeRect(0.04, 0.04, w - 0.08, h - 0.08);
  c.setLineDash([]);
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      c.save();
      c.translate(0.5 + x, 0.5 + y);
      c.strokeStyle = "#bbcddb31";
      c.lineWidth = 0.005;
      c.beginPath();
      c.moveTo(-0.44, 0);
      c.lineTo(0.44, 0);
      c.moveTo(0, -0.44);
      c.lineTo(0, 0.44);
      c.stroke();
      for (let [r, col] of [
        [0.068, "#b4c6d9"],
        [0.062, "#2e3943"],
        [0.048, "#cb9860"],
        [0.039, "#f7d798"],
        [0.024, "#132030"],
      ] as const) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.fill();
      }
      c.restore();
    }
  for (let x of [0, w])
    for (let y of [0, h]) {
      c.save();
      c.translate(x, y);
      c.scale(x ? -1 : 1, y ? -1 : 1);
      c.strokeStyle = "#d4e2e6";
      c.lineWidth = 0.014;
      c.beginPath();
      c.moveTo(0.19, 0.04);
      c.lineTo(0.04, 0.04);
      c.lineTo(0.04, 0.19);
      c.stroke();
      c.restore();
    }
  c.font = "bold .064px monospace";
  c.fillStyle = "#e5eaefb3";
  c.fillText("A01   /   " + w + " × " + h, 0.16, h - 0.13);
  return cv;
}
