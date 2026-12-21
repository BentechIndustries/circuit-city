import { signalColour } from "./heights";
import { buildable, riverX, scenery } from "./terrain";
// Canvas projection for browsers with hardware acceleration disabled.
import * as T from "three";
import { voltageColour, type Part, type Data, mag } from "./sim";
export class CanvasBoard {
  domElement = document.createElement("canvas");
  shadowMap: any = {};
  background = document.createElement("canvas");
  key = "";
  setPixelRatio() {}
  setSize(w: number, h: number) {
    this.domElement.width = w;
    this.domElement.height = h;
    this.key = "";
  }
  render(scene: T.Scene, cam: T.OrthographicCamera) {
    const cv = this.domElement,
      w = cv.width,
      h = cv.height,
      ctx = cv.getContext("2d")!,
      size = w / (cam.right - cam.left);
    let icon = w === 100;
    const proj = (x: number, z: number, y = 0) => {
      let q = new T.Vector3(x, y, z).project(cam);
      return [((q.x + 1) * w) / 2, ((1 - q.y) * h) / 2] as const;
    };
    let {
      parts = [],
      data = {},
      land = 0,
      night = 0,
      phase = 0,
      scale = 9,
      start = "",
      models,
    } = scene.userData;
    let key = cam.matrixWorld.elements.join() + [size, land];
    if (!icon && key !== this.key) {
      this.key = key;
      let b = this.background;
      b.width = w;
      b.height = h;
      let c = b.getContext("2d")!;
      c.fillStyle = "#88ad69";
      c.fillRect(0, 0, w, h);
      let seed = 55,
        r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      let trees: number[][] = [];
      const river = (z: number) => riverX(z, land);
      for (let i = 0; i < 22000; i++) {
        let x = (r() - 0.5) * 32,
          z = (r() - 0.5) * 32,
          [u, v] = proj(x, z),
          s = size * (0.09 + 0.49 * r());
        if (u < -s || u > w + s || v < -s || v > h + s) continue;
        c.fillStyle = i % 2 ? "#62984817" : "#fff0831f";
        c.beginPath();
        c.ellipse(u, v, s * 0.55, s * 0.4, 0, 0, 7);
        c.fill();
        if (!scenery(x, z)) continue;
        if (
          Math.abs(x - river(z) - 0.5) > 0.69 &&
          r() > 0.81 &&
          Math.cos(x * 4) + Math.sin(z * 3) > -0.55
        )
          trees.push([u, v, s]);
        else {
          c.fillStyle = i % 4 ? "#729d4f" : "#fff9ca";
          c.fillRect(u, v, size * 0.014, size * 0.017);
        }
      }
      for (let [color, width] of [
        ["#d7cb8f", 1.15],
        ["#7be3cf", 1],
        ["#3ebcc4", 0.81],
      ] as const) {
        c.strokeStyle = color;
        c.lineWidth = width * size;
        c.beginPath();
        for (let z = -20; z < 20; z += 0.1)
          c.lineTo(...proj(river(z) + 0.5, z));
        c.stroke();
      }
      c.lineWidth = 1;
      c.strokeStyle = "#fffff966";
      for (let i = -10; i <= 10; i++)
        for (let j = -10; j <= 10; j++) {
          if (!buildable(i, j, i, j, land)) continue;
          for (const [a, b] of [
            [i + 1, j],
            [i, j + 1],
          ])
            if (buildable(i, j, a, b, land)) {
              c.beginPath();
              c.moveTo(...proj(i, j));
              c.lineTo(...proj(a, b));
              c.stroke();
            }
          c.fillStyle = "#fffde5";
          c.beginPath();
          c.arc(...proj(i, j), 0.042 * size, 0, 7);
          c.fill();
        }
      trees
        .sort((a, b) => a[1] - b[1])
        .forEach(([u, v, s]) => {
          c.save();
          c.translate(u, v);
          c.scale(s, s);
          c.fillStyle = "#28563c50";
          c.beginPath();
          c.ellipse(0.11, 0, 0.42, 0.17, -0.42, 0, 7);
          c.fill();
          c.fillStyle = "#855b39";
          c.fillRect(-0.04, -0.28, 0.08, 0.28);
          for (let i = 0; i < 3; i++) {
            c.fillStyle = ["#186553", "#28805b", "#42a25e"][i];
            let a = 0.35 - 0.06 * i,
              y = -0.16 - i * 0.21;
            c.beginPath();
            c.moveTo(-a, y);
            c.lineTo(0, y - 0.55);
            c.lineTo(a, y);
            c.lineTo(0, y + 0.09);
            c.fill();
            c.fillStyle = "#ffff9c38";
            c.beginPath();
            c.moveTo(-a, y);
            c.lineTo(0, y - 0.55);
            c.lineTo(-0.05, y + 0.06);
            c.fill();
          }
          c.restore();
        });
    }
    if (!icon) {
      ctx.drawImage(this.background, 0, 0);
      ctx.fillStyle = "rgba(12,30,71," + night * 0.68 + ")";
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
      parts = [{ k: scene.userData.icon, a: "0,0", b: "1,0" }];
    }
    const xy = (n: string) => {
      let [x, z] = n.split(",").map(Number);
      return proj(x, z, scene.userData.levels?.get(n) || 0);
    };
    const circ = (x: number, y: number, r: number, color: string) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = color;
      ctx.fill();
    };
    const rect = (
      x: number,
      y: number,
      a: number,
      b: number,
      c: string,
      r = 0.025,
    ) => {
      ctx.beginPath();
      ctx.roundRect(x, y, a, b, r);
      ctx.fillStyle = c;
      ctx.fill();
    };
    const pads = new Set<string>();
    for (let p of parts as Part[]) {
      let [x, y] = xy(p.a),
        [a, b] = xy(p.b),
        d = data[p.id],
        v = d
          ? scene.userData.ac?.includes(p)
            ? d.a[0] * Math.cos(phase) - d.a[1] * Math.sin(phase)
            : d.a[0]
          : 0;
      ctx.save();
      if (p.id === -2) ctx.globalAlpha = 0.72;
      ctx.translate(icon ? 50 : (x + a) / 2, icon ? 58 : (y + b) / 2);
      ctx.rotate(icon ? 0.26 : Math.atan2(b - y, a - x));
      ctx.scale(icon ? 80 : Math.hypot(a - x, b - y), size);
      ctx.shadowColor = "#273e3977";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 4;
      if (p.k === "wire") {
        rect(-0.5, -0.055, 1, 0.11, "#253547");
        ctx.shadowColor = "transparent";
        rect(
          -0.51,
          -0.045,
          1.02,
          0.076,
          "#" +
            (scene.userData.elevated
              ? signalColour(d?.a || [0, 0], scene.userData.ac.includes(p))
              : voltageColour(v, scale)
            )
              .toString(16)
              .padStart(6, "0"),
        );
      } else {
        for (let x of [-0.5, 0.29]) rect(x, -0.024, 0.21, 0.048, "#bdc7ce");
      }
      if (p.k === "wire" && d && mag(d.i) > 1e-8)
        for (let i = 0; i < 3; i++)
          circ(
            ((((models.get(p.id).userData.t + i / 3) % 1) + 1) % 1) - 0.5,
            0,
            0.026,
            "#fffad7",
          );
      ctx.restore();
    }
    for (let p of parts as Part[]) {
      for (const node of [p.a, p.b]) {
        if (pads.has(node)) continue;
        pads.add(node);
        ctx.save();
        const [u, v] = xy(node);
        ctx.translate(
          icon ? (node === p.a ? 11 : 89) : u,
          icon ? (node === p.a ? 48 : 68) : v,
        );
        ctx.scale(size, size);
        circ(0, 0, 0.078, "#26384b");
        circ(0, 0, 0.064, "#de8c3c");
        circ(0, 0, 0.036, "#fff3be");
        ctx.restore();
      }
    }
    for (let p of parts as Part[]) {
      if (p.k === "wire") continue;
      let [x, y] = xy(p.a),
        [a, b] = xy(p.b);
      ctx.save();
      if (p.id === -2) ctx.globalAlpha = 0.72;
      ctx.translate(icon ? 50 : (x + a) / 2, icon ? 65 : (y + b) / 2);
      ctx.scale(size, size);
      ctx.shadowColor = "#030716ac";
      ctx.shadowOffsetY = 6;
      ctx.shadowOffsetX = size * 0.1;
      ctx.shadowBlur = 5;
      if (p.k === "c") {
        ctx.rotate(icon ? 0.28 : Math.atan2(b - y, a - x));
        const d = data[p.id],
          f = d ? Math.min(1, mag(d.u) / (d.full || scale)) : 0;
        for (const n of [-1, 1]) {
          rect(n * 0.25 - 0.105, -0.035, 0.21, 0.07, "#bccad8");
          rect(n * 0.13 - 0.061, -0.29, 0.122, 0.58, "#203952");
          rect(n * 0.13 - 0.046, -0.26, 0.092, 0.52, "#dae1e2");
          rect(
            n * 0.13 - 0.046,
            0.22 - 0.48 * f,
            0.092,
            0.04 + 0.48 * f,
            n < 0 ? "#ffad47" : "#369bff",
          );
        }
      } else if (["r", "l"].includes(p.k)) {
        ctx.rotate(icon ? 0.28 : Math.atan2(b - y, a - x));
        rect(-0.32, -0.17, 0.64, 0.32, "#bb8053", 0.09);
        ctx.shadowColor = "transparent";
        let ceramic = ctx.createLinearGradient(0, -0.19, 0, 0.1);
        ["#9e8063", "#ffe5bb", "#d5b591", "#7c5b46"].forEach((color, i) =>
          ceramic.addColorStop(i / 3, color),
        );
        rect(-0.32, -0.19, 0.64, 0.29, ceramic as any, 0.055);
        ["#793926", "#232432", "#dd4e23", "#eba839"].forEach((c, i) =>
          rect(-0.21 + i * 0.126, -0.19, 0.048, 0.301, c, 0.008),
        );
      } else {
        rect(-0.35, -0.21, 0.7, 0.46, "#1e3345", 0.08);
        ctx.shadowColor = "transparent";
        rect(-0.34, -0.25, 0.68, 0.4, "#48657a", 0.08);
        for (let i = 0; i < 9; i++)
          rect(
            -0.29 + i * 0.068,
            0.17,
            0.046,
            0.034,
            i % 3 ? "#7893a5" : "#ffcf74",
            0.002,
          );
        if (p.k === "battery")
          for (let x of [-0.147, 0.147]) {
            let steel = ctx.createLinearGradient(x - 0.14, 0, x + 0.14, 0);
            [
              "#182334",
              "#506580",
              "#8495aa",
              "#445770",
              "#263247",
              "#1c2430",
            ].forEach((col, i) => steel.addColorStop(i * 0.2, col));
            rect(x - 0.14, -0.55, 0.28, 0.6, steel as any, 0.052);
            for (let y of [-0.43, -0.407, -0.065, -0.04])
              rect(x - 0.138, y, 0.276, 0.008, "#b3bcc6", 0.004);
            let copper = ctx.createLinearGradient(x - 0.14, 0, x + 0.14, 0);
            ["#854119", "#ffce95", "#bc7538", "#683115"].forEach((col, i) =>
              copper.addColorStop(i / 3, col),
            );
            rect(x - 0.14, -0.58, 0.28, 0.14, copper as any, 0.045);
            ctx.fillStyle = "#c6ccce";
            ctx.beginPath();
            ctx.ellipse(x, -0.56, 0.128, 0.066, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#213449";
            ctx.font = "bold .16px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(x < 0 ? "+" : "−", x, -0.5);
            ctx.fillStyle = "white";
            ctx.beginPath();
            ctx.moveTo(x + 0.04, -0.34);
            ctx.lineTo(x - 0.075, -0.16);
            ctx.lineTo(x, -0.16);
            ctx.lineTo(x - 0.04, -0.04);
            ctx.lineTo(x + 0.078, -0.21);
            ctx.lineTo(x, -0.21);
            ctx.fill();
          }
        else if (p.k === "lamp") {
          let lit = icon || data[p.id]?.power > 0.0001;
          rect(-0.17, -0.3, 0.34, 0.35, "#91623b");
          for (let i = 0; i < 4; i++)
            rect(-0.17, -0.15 + i * 0.053, 0.34, 0.03, "#e1bc8b");
          for (let i = 0; i < 6; i++)
            rect(-0.16 + i * 0.06, -0.21, 0.016, 0.27, "#788692");

          ctx.shadowColor = lit ? "#ffce32" : "transparent";
          ctx.shadowBlur = size * 0.28;
          circ(0, -0.37, 0.255, lit ? "#edaa4b" : "#7894a5");
          let lens = ctx.createRadialGradient(
            -0.05,
            -0.43,
            0.04,
            0,
            -0.37,
            0.25,
          );
          lens.addColorStop(0, "#fffff3");
          lens.addColorStop(0.68, "#ffe5ab");
          lens.addColorStop(0.95, "#ffb959");
          lens.addColorStop(1, "#ffdf8b");
          circ(0, -0.37, 0.25, lit ? (lens as any) : "#91afb6");
          circ(-0.095, -0.49, 0.052, "white");
        } else {
          rect(
            -0.265,
            -0.51,
            0.53,
            0.53,
            p.k === "c" ? "#267de0" : "#475a6d",
            0.06,
          );
          rect(-0.2, -0.44, 0.4, 0.29, "#203847");
          ctx.strokeStyle = "#68e8c9";
          ctx.lineWidth = 0.02;
          ctx.beginPath();
          for (let i = 0; i < 30; i++)
            ctx.lineTo(-0.18 + 0.012 * i, -0.295 + 0.08 * Math.sin(i * 0.37));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (start) circ(...xy(start), size * 0.06, "white");
  }
}
