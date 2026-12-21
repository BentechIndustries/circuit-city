import { heights, signalColour } from "./heights";
import { buildable, riverX, scenery } from "./terrain";
import { CanvasBoard } from "./fallback";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { defaults, voltageColour, mag, arg, type Part, type Data } from "./sim";
const V = T.Vector3,
  pi = Math.PI;
const dark = 0x222a38,
  metal = 0xa9c5ce,
  gold = 0xc98144,
  white = 0xfff5d9,
  green = 0x627896;
const materials = new Map<any, T.Material>(),
  shapes = new Map<string, T.BufferGeometry>();
function mesh(
  g: T.Object3D,
  geo: T.BufferGeometry,
  c: any,
  x: number,
  y: number,
  z: number,
) {
  if (!c.isMaterial && !materials.has(c))
    materials.set(
      c,
      c.isMaterial
        ? c
        : new T.MeshStandardMaterial({
            color: c,
            roughness: [metal, gold, 0x566579, 0x36465c].includes(c)
              ? 0.31
              : 0.64,
            metalness: [metal, gold].includes(c) ? 0.24 : 0.04,
            flatShading: false,
          }),
    );
  let m = new T.Mesh(geo, c.isMaterial ? c : materials.get(c));
  m.position.set(x, y, z);
  g.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function box(
  g: T.Object3D,
  c: any,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  d: number,
  r = 0,
) {
  let key = [a, b, d, r].join();
  if (!shapes.has(key))
    shapes.set(
      key,
      r ? new RoundedBoxGeometry(a, b, d, 2, r) : new T.BoxGeometry(a, b, d),
    );
  return mesh(g, shapes.get(key)!, c, x, y, z);
}
function cyl(
  g: T.Object3D,
  c: any,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  rt = r,
  n = 32,
) {
  let key = "c" + [r, h, rt, n];
  if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(rt, r, h, n));
  return mesh(g, shapes.get(key)!, c, x, y, z);
}
const ball = new T.SphereGeometry(1, 28, 20);
function orb(
  g: T.Object3D,
  c: any,
  x: number,
  y: number,
  z: number,
  r: number,
) {
  let m = mesh(g, ball, c, x, y, z);
  m.scale.setScalar(r);
  return m;
}
function tex() {
  let cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  let ctx = cv.getContext("2d")!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "white");
  grad.addColorStop(0.35, "#ffffff8a");
  grad.addColorStop(1, "#ffffff00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(cv);
}
const blur = tex();
function glow(
  g: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  size: number,
) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: blur,
      color: c,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  g.add(s);
  return s;
}
function part(p: Part) {
  const g = new T.Group(),
    k = p.k;
  let lamp = new T.MeshBasicMaterial({ color: 0xffe577 }),
    shine = glow(g, 0xffae23, 0, 0.49, 0, 1.25);
  shine.visible = k === "lamp";
  const line = new T.MeshStandardMaterial({ color: gold, emissive: 0x281a0d });
  for (let s of [-1, 1]) {
    let x = 0.5 * s;
    const contact = s < 0 ? "leftPad" : "rightPad";
    cyl(g, dark, x, 0.04, 0, 0.082, 0.075).name = contact;
    cyl(g, 0xd58940, x, 0.085, 0, 0.069, 0.027).name = contact;
    cyl(g, white, x, 0.101, 0, 0.038, 0.009).name = contact;
    const len = k === "wire" ? 0.5 : k === "r" ? 0.085 : 0.15,
      mid = x - (s * len) / 2;
    box(g, dark, mid, 0.039, 0, len, 0.069, 0.097, 0.012);
    box(g, line, mid, 0.072, 0, len + 0.003, 0.032, 0.057, 0.009).name =
      s < 0 ? "a" : "b";
  }
  if (k === "r") {
    for (let sign of [-1, 1]) {
      box(g, dark, sign * 0.245, 0.047, 0, 0.127, 0.085, 0.31, 0.012);
      for (let z of [-0.13, 0.13])
        cyl(g, metal, sign * 0.245, 0.089, z, 0.018, 0.014);
    }
    for (const sign of [-1, 1])
      cyl(g, metal, sign * 0.35, 0.158, 0, 0.03, 0.14).rotation.z = pi / 2;
    for (let s of [-1, 1]) {
      cyl(g, metal, s * 0.415, 0.117, 0, 0.03, 0.093);
      orb(g, metal, s * 0.415, 0.158, 0, 0.03);
    }
    cyl(g, 0xd1b99c, 0, 0.16, 0, 0.122, 0.61).rotation.z = pi / 2;
    for (let x of [-0.259, 0.259])
      cyl(g, 0xe4ceb6, x, 0.16, 0, 0.137, 0.105).rotation.z = pi / 2;
    const colors = [
      0x191925, 0x762f23, 0xe34225, 0xff751b, 0xfec831, 0x19a365, 0x1361b2,
      0x893e9c, 0x888888, 0xffffff,
    ];
    let exp = Math.floor(Math.log10(p.v)) - 1,
      num = Math.round(p.v / 10 ** exp);
    [
      colors[Math.floor(num / 10)] || dark,
      colors[num % 10],
      colors[exp] || dark,
      p.q ? 0x804022 : gold,
    ].forEach(
      (c, i) =>
        (cyl(
          g,
          c,
          [-0.19, -0.088, 0.015, 0.174][i],
          0.16,
          0,
          0.124,
          0.05,
        ).rotation.z = pi / 2),
    );
  } else if (k === "l") {
    for (let i = 0; i < 10; i++) {
      let m = mesh(
        g,
        new T.TorusGeometry(0.15, 0.032, 10, 32),
        0xe87731,
        (i - 4.5) * 0.073,
        0.2,
        0,
      );
      m.rotation.y = pi / 2;
    }
  } else if (k !== "wire") {
    box(g, dark, 0, 0.082, 0, 0.75, 0.14, 0.57, 0.06);
    box(g, metal, 0, 0.158, 0, 0.69, 0.045, 0.51, 0.023);
    for (let x of [-0.29, 0.29])
      for (let z of [-0.2, 0.2]) cyl(g, dark, x, 0.185, z, 0.019, 0.015);
    // Glazed service level built into the component footing.
    for (let sign of [-1, 1]) {
      box(g, 0x121d29, 0, 0.099, sign * 0.286, 0.62, 0.065, 0.006);
      for (let i = 0; i < 10; i++)
        box(
          g,
          (i + sign) % 3 === 0 ? 0xffce80 : 0x526879,
          (i - 4.5) * 0.059,
          0.101,
          sign * 0.291,
          0.041,
          0.034,
          0.006,
        );
      for (let i = 0; i < 6; i++)
        box(
          g,
          i % 3 === 0 ? 0xffdd95 : 0x516477,
          sign * 0.375,
          0.1,
          (i - 2.5) * 0.072,
          0.008,
          0.043,
          0.049,
        );
      box(g, 0x8794a2, 0, 0.14, sign * 0.28, 0.72, 0.014, 0.035);
    }
    if (k === "lamp") {
      for (let i = 0; i < 5; i++)
        cyl(
          g,
          i % 2 ? dark : gold,
          0,
          0.204 + i * 0.038,
          0,
          0.204 - i * 0.013,
          0.045,
        );
      for (let j = 0; j < 12; j++) {
        let a = (j * pi) / 6;
        cyl(
          g,
          metal,
          0.18 * Math.cos(a),
          0.275,
          0.18 * Math.sin(a),
          0.009,
          0.17,
        );
      }
      cyl(g, lamp, 0, 0.408, 0, 0.127, 0.16, 0.21);
      orb(g, lamp, 0, 0.61, 0, 0.242);
      let glass = new T.MeshPhongMaterial({
        color: 0xffe77c,
        transparent: true,
        opacity: 0.22,
        shininess: 95,
      });
      orb(g, glass, 0, 0.61, 0, 0.26);
      orb(
        g,
        new T.MeshBasicMaterial({ color: 0xffffff }),
        -0.097,
        0.796,
        0.123,
        0.047,
      ).scale.x = 0.027;
    } else if (k === "battery") {
      for (let s of [-1, 1]) {
        let x = s * 0.158;
        cyl(g, dark, x, 0.435, 0, 0.156, 0.51);
        cyl(g, s === -1 ? 0x566579 : 0x36465c, x, 0.442, 0, 0.158, 0.38);
        for (let y of [0.253, 0.287, 0.59, 0.626])
          cyl(g, 0x9099a0, x, y, 0, 0.16, 0.009);
        for (let i = 0; i < 10; i++) {
          let a = (i * pi) / 5;
          cyl(
            g,
            metal,
            x + 0.125 * Math.cos(a),
            0.758,
            0.125 * Math.sin(a),
            0.008,
            0.024,
          );
        }
        cyl(g, gold, x, 0.678, 0, 0.16, 0.11);
        cyl(g, white, x, 0.738, 0, 0.126, 0.016);
        cyl(g, metal, x, 0.767, 0, 0.073, 0.052);
        box(g, dark, x, 0.796, 0, 0.073, 0.008, 0.015);
        if (s === -1) box(g, dark, x, 0.798, 0, 0.015, 0.008, 0.073);
        for (let z of [-1, 1]) {
          let shape = new T.Shape();
          shape.moveTo(0.02, 0.12);
          for (let [a, b] of [
            [-0.067, -0.01],
            [-0.008, -0.01],
            [-0.026, -0.118],
            [0.073, 0.015],
            [0.012, 0.015],
          ])
            shape.lineTo(a, b);
          mesh(
            g,
            new T.ShapeGeometry(shape),
            white,
            x,
            0.45,
            z * 0.161,
          ).rotation.y = z > 0 ? 0 : pi;
        }
      }
    } else if (k === "c") {
      for (const side of [-1, 1]) {
        const x = side * 0.14;
        box(g, metal, side * 0.255, 0.225, 0, 0.235, 0.072, 0.077, 0.01);
        box(g, dark, x, 0.42, 0, 0.103, 0.515, 0.49, 0.018);
        box(g, metal, x, 0.444, 0, 0.106, 0.465, 0.45, 0.012);
        box(
          g,
          side < 0 ? 0xffa640 : 0x4ca5ff,
          x,
          0.683,
          0,
          0.11,
          0.025,
          0.46,
          0.009,
        );
        box(
          g,
          side < 0 ? 0xffad47 : 0x369bff,
          x,
          0.25,
          0,
          0.112,
          0.04,
          0.408,
        ).name = "water";
      }
    } else if (k === "piezo") {
      cyl(g, dark, 0, 0.215, 0, 0.24, 0.07);
      cyl(g, metal, 0, 0.43, 0, 0.21, 0.39);
      cyl(g, 0x227bf1, 0, 0.25, 0, 0.215, 1).name = "water";
      cyl(g, dark, 0, 0.657, 0, 0.235, 0.08);
      cyl(g, white, 0, 0.702, 0, 0.181, 0.02);
      for (let i = 0; i < 3; i++)
        box(g, dark, 0, 0.715, 0, 0.26, 0.008, 0.014).rotation.y = (i * pi) / 3;
    } else {
      box(
        g,
        k === "gen" ? 0xe68030 : green,
        0,
        0.365,
        0,
        0.62,
        0.4,
        0.42,
        0.05,
      );
      box(g, dark, 0, 0.56, 0, 0.54, 0.042, 0.35, 0.015);
      for (let i = 0; i < 25; i++)
        box(
          g,
          0x92ffe6,
          (i - 12) * 0.018,
          0.586,
          0.082 * Math.sin(i * 0.46),
          0.018,
          0.012,
          0.028,
        );
      for (let x of [-0.17, 0, 0.17]) orb(g, white, x, 0.375, 0.21, 0.047);
    }
  }
  return g;
}
export const point = (s: string) => {
  let [x, z] = s.split(",").map(Number);
  return new V(x, 0, z);
};
function landscape(scene: T.Scene, land: number) {
  let group = new T.Group();
  scene.add(group);
  let seed = 725,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const batches = new Map<
    string,
    { geo: T.BufferGeometry; mat: T.Material; ms: T.Matrix4[]; cs: T.Color[] }
  >();
  const cube = new T.BoxGeometry(),
    stone = new T.DodecahedronGeometry(),
    cone = new T.CylinderGeometry(0.06, 1, 1, 8),
    trunk = new T.CylinderGeometry(1, 1, 1, 7),
    plane = new T.PlaneGeometry();
  let shadow = new T.MeshBasicMaterial({
    map: blur,
    transparent: true,
    opacity: 0.32,
    color: 0x183524,
    depthWrite: false,
  });
  let mat = new T.MeshStandardMaterial({ flatShading: true });
  function add(
    geo: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rot = 0,
    material: T.Material = mat,
  ) {
    let key = geo.uuid + material.uuid;
    if (!batches.has(key))
      batches.set(key, { geo, mat: material, ms: [], cs: [] });
    let b = batches.get(key)!;
    b.ms.push(
      new T.Matrix4().compose(
        new V(x, y, z),
        new T.Quaternion().setFromEuler(
          new T.Euler(geo === plane ? -pi / 2 : 0, rot, 0),
        ),
        new V(w, h, d),
      ),
    );
    b.cs.push(new T.Color(c));
  }
  let cv = document.createElement("canvas");
  cv.width = cv.height = 1024;
  let ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#87ad68";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 45000; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? "rgba(228,243,119,.088)" : "rgba(37,111,65,.068)";
    let r = i < 500 ? rand() * 90 : i < 3800 ? rand() * 20 : rand() * 3;
    ctx.beginPath();
    ctx.arc(rand() * 1024, rand() * 1024, r, 0, pi * 2);
    ctx.fill();
  }
  let tx = new T.CanvasTexture(cv);
  tx.colorSpace = T.SRGBColorSpace;
  tx.wrapS = tx.wrapT = T.RepeatWrapping;
  tx.repeat.set(9, 9);
  let ground = mesh(
    group,
    new T.PlaneGeometry(54, 54),
    new T.MeshStandardMaterial({ map: tx }),
    0,
    -0.006,
    0,
  );
  ground.rotation.x = -pi / 2;
  ground.castShadow = false;
  const river = (z: number) => riverX(z, land);
  let banks = [-0.15, -0.08, 0, 0.07, 0.17, 0.85, 0.95, 1, 1.08, 1.15],
    ys = [0.001, 0.028, 0.033, 0.009, 0.009, 0.009, 0.009, 0.033, 0.028, 0.001];
  for (let i = 0; i < banks.length - 1; i++) {
    let verts: number[] = [],
      idx: number[] = [];
    for (let t = 0; t < 301; t++) {
      let z = t / 10 - 15;
      for (let j of [i, i + 1])
        verts.push(
          river(z) + banks[j] + (j < 4 ? -0.028 : 0.028) * Math.sin(z * 17),
          ys[j],
          z,
        );
      let a = t * 2;
      if (t) idx.push(a - 2, a, a - 1, a, a + 1, a - 1);
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mesh(
      group,
      geo,
      [
        0x92be60, 0xe4d291, 0xaf9266, 0x64d5cb, 0x33b6c2, 0x64d5cb, 0xaf9266,
        0xe4d291, 0x92be60,
      ][i],
      0,
      0,
      0,
    );
  }
  for (let i = 0; i < 260; i++) {
    let z = rand() * 20 - 10;
    add(
      cube,
      0xa6efe0,
      river(z) + 0.15 + rand() * 0.68,
      0.012,
      z,
      0.024 + rand() * 0.1,
      0.004,
      0.009,
    );
  }
  for (let i = 0; i < 4200; i++) {
    let x = rand() * 24 - 12,
      z = rand() * 24 - 12,
      s = 0.12 + rand() ** 2 * 0.52,
      b = x - river(z);
    if (b > 0 && b < 1) continue;
    if (!scenery(x, z)) continue;
    if (
      i < 1700 &&
      Math.sin(x * 4 + z) + Math.cos(z * 4 - x) > -0.6 &&
      Math.abs(b - 0.5) > 0.63
    ) {
      add(plane, 0xffffff, x, 0.004, z, s * 1.4, s * 1.4, 1, 0, shadow);
      add(trunk, 0x825537, x, 0.16 * s, z, 0.058 * s, 0.35 * s, 0.058 * s);
      let c = [0x278259, 0x18725a, 0x419451, 0x3d935f, 0x298969][i % 5];
      for (let j = 0; j < 3; j++)
        add(
          cone,
          new T.Color(c).multiplyScalar(1 + j * 0.2).getHex(),
          x,
          (0.38 + j * 0.22) * s,
          z,
          (0.36 - j * 0.057) * s,
          s * 0.56,
          (0.36 - j * 0.057) * s,
          rand() * 4,
        );
    } else if (i % 4 === 0) {
      add(
        stone,
        i % 3 ? 0xaeb4a2 : 0x838e86,
        x,
        0.04 * s,
        z,
        s * 0.34,
        s * 0.28,
        s * 0.27,
        rand() * 4,
      );
    } else
      for (let j = 0; j < 5; j++) {
        let a = x + rand() * 0.16,
          h = z + rand() * 0.15;
        add(cone, 0x79af46, a, 0.016, h, 0.012, 0.055, 0.012);
        if (i % 3 === 0)
          add(
            stone,
            j % 3 ? 0xfffacd : 0xffba30,
            a,
            0.047,
            h,
            0.014,
            0.012,
            0.014,
          );
      }
  }
  for (let { geo, mat, ms, cs } of batches.values()) {
    let inst = new T.InstancedMesh(geo, mat, ms.length);
    ms.forEach((m, i) => {
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, cs[i]);
    });
    inst.castShadow = mat !== shadow;
    inst.receiveShadow = true;
    group.add(inst);
  }
  const lines: T.Vector3[] = [],
    dots = new T.InstancedMesh(
      new T.CylinderGeometry(0.042, 0.042, 0.012, 14),
      new T.MeshStandardMaterial({ color: 0xfff4d8 }),
      441,
    );
  let count = 0;
  for (let x = -10; x <= 10; x++)
    for (let z = -10; z <= 10; z++) {
      if (!buildable(x, z, x, z, land)) continue;
      dots.setMatrixAt(count++, new T.Matrix4().makeTranslation(x, 0.006, z));
      for (const [a, b] of [
        [x + 1, z],
        [x, z + 1],
      ])
        if (buildable(x, z, a, b, land))
          lines.push(new V(x, 0.005, z), new V(a, 0.005, b));
    }
  dots.count = count;
  group.add(
    dots,
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(lines),
      new T.LineBasicMaterial({
        color: 0xf6ffdb,
        transparent: true,
        opacity: 0.4,
      }),
    ),
  );
  return group;
}
export function createWorld(
  root: HTMLElement,
  onPick: (
    node: string,
    id?: number,
    from?: string,
    multi?: boolean,
    wires?: number[],
  ) => void,
) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.01, 90);
  let renderer: T.WebGLRenderer | CanvasBoard;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    renderer = new CanvasBoard();
  }
  const canvas = renderer.domElement;
  root.prepend(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const icons: Record<string, string> = {};
  let iconCam = new T.OrthographicCamera(-0.61, 0.61, 0.61, -0.61, 0.01, 20);
  let sun = new T.DirectionalLight(0xffedd5, 2.15),
    sky = new T.HemisphereLight(0xfffeff, 0xb1c0d9, 1.68);
  sun.position.set(-7, 6, 3);
  scene.add(sun, sky);
  renderer.setSize(100, 100);
  for (let k of [
    "battery",
    "r",
    "lamp",
    "wire",
    "gen",
    "meter",
    "l",
    "c",
    "piezo",
    "scope",
    "amp",
  ]) {
    let g = part({ id: 0, a: "", b: "", v: 600, k });
    scene.userData.icon = k;
    scene.add(g);
    iconCam.position.set(2, 2.9, 5);
    iconCam.lookAt(0, k === "wire" ? 0.05 : k === "r" ? 0.15 : 0.32, 0);
    renderer.render(scene, iconCam);
    icons[k] = canvas.toDataURL();
    scene.remove(g);
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 30,
  });
  sun.shadow.normalBias = 0.006;
  sun.shadow.bias = -0.00022;
  renderer.shadowMap.autoUpdate = false;
  let yaw = 0.49,
    tilt = 0.71,
    zoom = 1,
    target = new V(0.5, 0, 0),
    land = -1,
    ground: T.Group,
    models = new Map<number, T.Group>(),
    parts: Part[] = [];
  let cursor = new T.Group();
  scene.add(cursor);
  let ring = mesh(
    cursor,
    new T.TorusGeometry(0.094, 0.013, 8, 32),
    new T.MeshBasicMaterial({ color: 0xffffff }),
    0,
    0.107,
    0,
  );
  ring.rotation.x = pi / 2;
  cursor.visible = false;
  let line = box(
    scene,
    new T.MeshBasicMaterial({
      color: 0xfbffbf,
      transparent: true,
      opacity: 0.72,
    }),
    0,
    0.1,
    0,
    1,
    0.06,
    0.06,
  );
  line.visible = false;
  let down: any,
    ray = new T.Raycaster(),
    floor = new T.Plane(new V(0, 1, 0), 0);
  function camera() {
    let aspect = innerWidth / innerHeight,
      w = Math.max(6.7, 4.24 * aspect) / zoom;
    if (innerWidth < 750) w = 6.3 / zoom;
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = w / 2 / aspect;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    cam.position
      .set(
        Math.sin(yaw) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(yaw) * Math.cos(tilt),
      )
      .multiplyScalar(32)
      .add(target);
    cam.lookAt(target);
    cam.updateMatrixWorld();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera();
  }
  addEventListener("resize", resize);
  resize();
  function control(key: string, n = 1) {
    if (key === "home") {
      yaw = 0.49;
      tilt = 0.71;
      zoom = 1;
      target.set(0.5, 0, 0);
    }
    if (key === "zoom") zoom = Math.min(3, Math.max(0.3, zoom * n));
    if (key === "turn") yaw += n;
    if (key === "tilt") tilt = Math.min(1.55, Math.max(0.32, tilt + n));
    camera();
  }
  let levels = new Map<string, number>();
  function lift(g: T.Group, p: Part) {
    const a = levels.get(p.a) || 0,
      b = levels.get(p.b) || 0;
    g.position.y = (a + b) / 2;
    g.rotation.order = "YXZ";
    g.rotation.z = Math.atan(b - a);
    g.scale.x = Math.hypot(1, b - a);
  }
  function pick(e: PointerEvent) {
    ray.setFromCamera(
      new T.Vector2(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      ),
      cam,
    );
    let v = ray.ray.intersectPlane(floor, new V())!,
      id: number | undefined;
    let hit = ray
      .intersectObjects([...models.values()], true)
      .find((h) => !(h.object as any).isSprite && h.object.name !== "traffic");
    if (hit) {
      id = hit.object.parent?.userData.id;
      if (levels.size && id != null) {
        v.x = hit.point.x;
        v.z = hit.point.z;
      }
    }
    return { v, id, node: Math.round(v.x) + "," + Math.round(v.z) };
  }
  const preview = new T.Group();
  scene.add(preview);
  let previewPart: Part | undefined;
  const ghosts = new Map<string, T.Group>();
  function gap(h: ReturnType<typeof pick>) {
    const wire = parts.find((p) => p.id === h.id && p.k === "wire");
    let x = h.v.x,
      z = h.v.z;
    if (wire) {
      x = (point(wire.a).x + point(wire.b).x) / 2;
      z = (point(wire.a).z + point(wire.b).z) / 2;
    }
    const ix = Math.round(x),
      iz = Math.round(z),
      dx = Math.floor(x),
      dz = Math.floor(z);
    let options = [
      [dx, iz, dx + 1, iz],
      [ix, dz, ix, dz + 1],
    ].filter((q) => buildable(q[0], q[1], q[2], q[3], land));
    const dist = (q: number[]) =>
      Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - z);
    const best = options.sort((a, b) => dist(a) - dist(b))[0];
    if (!best) return null;
    return [best[0] + "," + best[1], best[2] + "," + best[3]];
  }
  function showGap(h: ReturnType<typeof pick>) {
    let k = root.dataset.build;
    const pair = gap(h);
    preview.visible = false;
    if (
      !pair ||
      !k ||
      k === "wire" ||
      parts.some(
        (p) => p.k !== "wire" && pair.includes(p.a) && pair.includes(p.b),
      )
    )
      return;
    previewPart = { id: -2, k, a: pair[0], b: pair[1], v: defaults[k] };
    if (!ghosts.has(k)) {
      const g = part(previewPart);
      g.traverse((obj: any) => {
        if (!obj.material) return;
        obj.castShadow = false;
        obj.material = obj.material.clone();
        obj.material.transparent = true;
        obj.material.opacity *= 0.72;
      });
      ghosts.set(k, g);
    }
    if (preview.children[0] !== ghosts.get(k)) {
      preview.clear();
      preview.add(ghosts.get(k)!);
    }
    const [a, b] = pair.map(point);
    preview.position.lerpVectors(a, b, 0.5);
    preview.rotation.y = Math.atan2(a.z - b.z, b.x - a.x);
    preview.visible = true;
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onwheel = (e) => {
    e.preventDefault();
    control("zoom", Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016)));
    showGap(pick(e as unknown as PointerEvent));
  };
  const boxSelect = document.createElement("div");
  boxSelect.className = "wireBox";
  document.body.appendChild(boxSelect);
  function dragWires(e: PointerEvent) {
    const x = Math.min(down.x, e.clientX),
      y = Math.min(down.y, e.clientY),
      w = Math.abs(down.x - e.clientX),
      h = Math.abs(down.y - e.clientY);
    Object.assign(boxSelect.style, {
      display: "block",
      left: x + "px",
      top: y + "px",
      width: w + "px",
      height: h + "px",
    });
    const selected: number[] = [];
    boxSelect.replaceChildren();
    for (const p of parts) {
      if (p.k !== "wire") continue;
      const v = point(p.a).lerp(point(p.b), 0.5);
      v.y = 0.09 + (models.get(p.id)?.position.y || 0);
      v.project(cam);
      const a = ((1 + v.x) * innerWidth) / 2,
        b = ((1 - v.y) * innerHeight) / 2;
      if (a < x - 5 || b < y - 5 || a > x + w + 5 || b > y + h + 5) continue;
      selected.push(p.id);
      const mark = document.createElement("i");
      mark.style.left = a - x + "px";
      mark.style.top = b - y + "px";
      boxSelect.appendChild(mark);
    }
    boxSelect.dataset.count = selected.length + " wires";
    return selected;
  }
  function cancel() {
    down = null;
    line.visible = false;
    boxSelect.style.display = "none";
  }
  canvas.onpointercancel = cancel;
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") cancel();
  });
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    down = {
      ...pick(e),
      x: e.clientX,
      y: e.clientY,
      rotate: e.button === 2 || (e.shiftKey && !root.dataset.build),
      erase: !!root.dataset.erase,
      build: !!root.dataset.build && e.button === 0,
    };
  };
  let hover: number | undefined,
    hx = 0,
    hy = 0;
  canvas.onpointermove = (e) => {
    let hit = pick(e);
    hover = hit.id;
    hx = e.clientX;
    hy = e.clientY;
    showGap(hit);
    cursor.visible = root.dataset.build === "wire";
    cursor.position.copy(point(hit.node));
    if (!down) return;
    let dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 4) down.drag = true;
    if (!down.drag) return;
    if (down.rotate) {
      control("turn", -dx * 0.007);
      control("tilt", dy * 0.006);
      down.x = e.clientX;
      down.y = e.clientY;
    } else if (down.erase) {
      dragWires(e);
    } else if (!down.build) {
      target.add(down.v.clone().sub(hit.v));
      target.x = T.MathUtils.clamp(target.x, -9, 9);
      target.z = T.MathUtils.clamp(target.z, -9, 9);
      camera();
    } else {
      let a = point(down.node),
        b = point(hit.node);
      line.position.lerpVectors(a, b, 0.5);
      line.position.y = 0.126;
      line.scale.x = a.distanceTo(b);
      line.rotation.y = Math.atan2(a.z - b.z, b.x - a.x);
      line.visible = true;
    }
  };
  canvas.onpointerleave = () => {
    cursor.visible = false;
    hover = undefined;
    preview.visible = false;
  };
  canvas.onpointerup = (e) => {
    let d = down;
    if (d?.erase && d.drag && !d.rotate) {
      const ids = dragWires(e);
      cancel();
      if (root.dataset.erase) onPick("", undefined, undefined, false, ids);
      return;
    }
    cancel();
    if (!d || d.rotate) return;
    let h = pick(e);
    if (root.dataset.build && root.dataset.build !== "wire" && !d.drag) {
      const pair = gap(h);
      if (pair) onPick(pair[1], h.id, pair[0], e.shiftKey);
      return;
    }
    if (!d.drag || d.build)
      onPick(h.node, h.id, d.drag ? d.node : undefined, e.shiftKey);
  };
  function rebuild(ps: Part[], l: number) {
    if (l !== land) {
      if (ground) scene.remove(ground);
      land = l;
      if (!(renderer instanceof CanvasBoard)) ground = landscape(scene, l);
    }
    parts = ps;
    for (let [id, m] of models)
      if (
        !ps.some((p) => p.id === id && JSON.stringify(p) === m.userData.key)
      ) {
        scene.remove(m);
        models.delete(id);
      }
    for (let p of parts)
      if (!models.has(p.id)) {
        let a = point(p.a),
          b = point(p.b),
          g = part(p);
        g.position.lerpVectors(a, b, 0.5);
        g.rotation.y = Math.atan2(a.z - b.z, b.x - a.x);
        g.userData = { id: p.id, key: JSON.stringify(p), t: 0 };
        if (p.k === "wire")
          for (let i = 0; i < 3; i++) {
            let dot = orb(
              g,
              new T.MeshBasicMaterial({ color: 0xfffed6 }),
              0,
              0.134,
              0,
              0.024,
            );
            dot.name = "traffic";
            glow(dot, 0xffe499, 0, 0, 0, 6);
          }
        if (p.k !== "wire") {
          const pad = new T.Mesh(
            new T.PlaneGeometry(1.52, 1.17),
            new T.MeshBasicMaterial({
              color: 0x050812,
              map: blur,
              depthWrite: false,
              transparent: true,
              opacity: 0.86,
            }),
          );
          pad.rotation.x = -pi / 2;
          pad.position.y = 0.002;
          pad.name = "shadow";
          pad.raycast = () => {};
          g.add(pad);
          if (p.k === "lamp") {
            const light = new T.Mesh(
              new T.PlaneGeometry(2, 2),
              new T.MeshBasicMaterial({
                color: 0xffad47,
                map: blur,
                depthWrite: false,
                transparent: true,
                opacity: 0.4,
                blending: T.AdditiveBlending,
              }),
            );
            light.name = "spill";
            light.rotation.x = -pi / 2;
            light.position.y = 0.003;
            light.raycast = () => {};
            g.add(light);
          }
        }
        scene.add(g);
        models.set(p.id, g);
      }
    const terminals = new Set<string>();
    for (const p of parts) {
      const group = models.get(p.id)!;
      for (const obj of group.children) {
        if (obj.name === "leftPad" || obj.name === "rightPad")
          obj.visible = !terminals.has(obj.name === "leftPad" ? p.a : p.b);
      }
      terminals.add(p.a);
      terminals.add(p.b);
    }
    renderer.shadowMap.needsUpdate = true;
  }
  const blue = new T.Color(0x1987ff),
    hot = new T.Color(0xff790d),
    cold = new T.Color(0x9453ff);
  function frame(
    data: Data,
    phase: number,
    dt: number,
    night: number,
    selected: number,
    start: string,
    scale: number,
    ac: Part[],
    elevated = false,
  ) {
    levels = elevated ? heights(parts, data, ac, phase, scale) : new Map();
    if (preview.visible && previewPart) lift(preview, previewPart);

    sky.intensity = 1.68 - night * 1.31;
    sun.intensity = 2.15 - night * 1.93;
    sky.color.setRGB(1 - night * 0.68, 1 - night * 0.49, 1);
    if (previewPart?.k !== root.dataset.build) preview.visible = false;
    if (!root.dataset.build) cursor.visible = false;
    if (start && !down) {
      cursor.visible = true;
      cursor.position.copy(point(start));
    }
    if (cursor.visible)
      cursor.position.y =
        levels.get(cursor.position.x + "," + cursor.position.z) || 0;
    const tip = document.getElementById("wireRead");
    if (tip) tip.style.display = "none";
    for (let p of parts) {
      const g = models.get(p.id)!,
        d = data[p.id],
        val = (z: number[]) =>
          ac.includes(p)
            ? z[0] * Math.cos(phase) - z[1] * Math.sin(phase)
            : z[0];
      lift(g, p);
      if (tip && p.k === "wire" && p.id === hover && d && !down) {
        tip.style.display = "block";
        tip.style.left = Math.min(innerWidth - 210, hx + 14) + "px";
        tip.style.top = Math.max(10, hy - 56) + "px";
        tip.textContent =
          Number(val(d.a).toPrecision(4)) +
          " V  •  " +
          (Math.abs(val(d.i)) < 1e-6
            ? "≈0"
            : Number((Math.abs(val(d.i)) * 1000).toPrecision(4))) +
          " mA";
      }
      let i = d ? val(d.i) : 0;
      g.visible = !(
        preview.visible &&
        previewPart &&
        p.k === "wire" &&
        [p.a, p.b].includes(previewPart.a) &&
        [p.a, p.b].includes(previewPart.b)
      );
      g.userData.t += dt * Math.sign(i) * Math.min(4, Math.abs(i) * 105);
      let count = 0;
      for (let m of g.children as any[]) {
        if (m.name === "traffic") {
          m.position.x = ((((g.userData.t + count++ / 3) % 1) + 1) % 1) - 0.5;
          m.visible = Math.abs(i) > 1e-9;
        }
        if (m.name === "a" || m.name === "b") {
          let v = d ? val(m.name === "a" ? d.a : d.b) : 0;
          if (
            m.name === "b" &&
            m.material === (g.getObjectByName("a") as any).material
          )
            m.material = m.material.clone();
          m.material.color.setHex(
            elevated
              ? signalColour(
                  d ? (m.name === "a" ? d.a : d.b) : [0, 0],
                  ac.includes(p),
                )
              : voltageColour(v, scale),
          );
          m.material.emissive
            .copy(m.material.color)
            .multiplyScalar(0.19 + night * 0.55);
        }
        if (m.name === "water") {
          const height =
            0.01 +
            0.39 * Math.min(1, Math.abs(d ? val(d.u) : 0) / (d?.full || scale));
          m.scale.y = height / (p.k === "c" ? 0.04 : 1);
          m.position.y = 0.25 + height / 2;
        }
        if (p.k === "lamp") {
          const light = d
            ? Math.sqrt(Math.min(1, Math.max(0, d.power) / 0.019))
            : 0;
          if (m.name === "shadow") continue;
          if (m.name === "spill") {
            m.material.opacity = light * (0.21 + night * 0.39);
            continue;
          }
          if (m.isSprite) m.material.opacity = light * 0.85;
          if (m.material?.isMeshBasicMaterial)
            m.material.color
              .set(0x778992)
              .lerp(new T.Color(0xffe4a7), Math.max(0, light));
        }
      }
      let label = document.getElementById("tag" + p.id);
      if (label) {
        let pos = g.position.clone();
        pos.y += p.k === "r" || p.k === "l" ? 0.39 : 0.91;
        pos.project(cam);
        label.style.transform =
          "translate(" +
          ((pos.x + 1) * innerWidth) / 2 +
          "px," +
          ((1 - pos.y) * innerHeight) / 2 +
          "px) translate(-50%,-100%)";
        label.style.display = zoom < 0.54 && selected !== p.id ? "none" : "";
      }
    }
    scene.userData = {
      parts:
        preview.visible && previewPart
          ? [...parts.filter((p) => models.get(p.id)?.visible), previewPart]
          : parts,
      data,
      land,
      night,
      phase,
      scale,
      start,
      models,
      levels,
      elevated,
      ac,
    };
    for (const el of document.querySelectorAll<HTMLElement>("[data-target]")) {
      const q = point(el.dataset.target!);
      q.y =
        Number(el.dataset.height || 0.09) +
        (levels.get(el.dataset.target!) || 0);
      q.project(cam);
      el.style.left = ((q.x + 1) * innerWidth) / 2 + "px";
      el.style.top = ((1 - q.y) * innerHeight) / 2 + "px";
    }
    const trace = document.querySelector<SVGPolylineElement>("[data-fault]");
    if (trace)
      trace.setAttribute(
        "points",
        trace.dataset
          .fault!.split(" ")
          .map((n) => {
            const v = point(n);
            v.y = 0.11 + (levels.get(n) || 0);
            v.project(cam);
            return [
              ((1 + v.x) * innerWidth) / 2,
              ((1 - v.y) * innerHeight) / 2,
            ].join(",");
          })
          .join(" "),
      );
    renderer.render(scene, cam);
  }
  return { icons, control, rebuild, frame };
}
