"use client";

import { useEffect, useRef, useState } from "react";
import type { PopupArt } from "@/lib/templates/types";

/**
 * A cover that is a real pop-up card, drawn live in 3D.
 *
 * The guest first sees the card closed. On the tap its front swings open, the
 * floor folds down and the paper pieces stand up from it: they are fixed to
 * the floor and stay parallel to the page behind, which is exactly how a paper
 * pop-up works, so nothing needs to be faked as it opens.
 *
 * The names are not in the 3D. They stay ordinary HTML (sharp, selectable,
 * read by screen readers, live in the editor) and are carried on the page
 * behind: every frame the text box is given the transform that lands its four
 * corners on that page's four corners.
 *
 * Like DepthScene, three.js loads here after mount and the still stays for
 * reduced motion, no WebGL or a phone with very little memory. A phone that
 * draws slowly drops to a lighter picture instead of stuttering.
 */

/** The card, in world units. */
const W = 2.3;
const H = 3.45;
const D = 1.75;
/** Where the words are printed on the page behind, unless the card says otherwise. */
const WORDS = { x: 0.67, y0: 1.66, y1: 3.1 };
/** The card stock: the page's edge, its printed line, and its unprinted sides. */
const STOCK = { page: "#FFF8E8", line: "#C9982E", back: "#EAD9B4", inside: "#FBF1DA" };
const OPEN_MS = 2900;

function canRun(): boolean {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem !== undefined && mem < 2) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 to 1 between two moments of the opening, eased at both ends. */
const part = (p: number, a: number, b: number) => {
  const x = clamp((p - a) / (b - a));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/** The CSS transform that lands a w×h box's corners on four screen points. */
function cornerPin(w: number, h: number, q: [number, number][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ];
  return `matrix3d(${m.map((n) => n.toFixed(7)).join(",")})`;
}

export function PopupScene({ popup: given, accent: accentHex }: { popup: PopupArt; accent?: string }) {
  // The editor hands over a fresh but equal object on every keystroke; only a
  // real change may rebuild the scene.
  const key = JSON.stringify(given);
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const header = canvas?.parentElement;
    if (!canvas || !header || !canRun()) return;
    const popup = JSON.parse(key) as PopupArt;
    const ZONE = popup.words ?? WORDS;
    const stock = { ...STOCK, ...popup.stock };
    const words = header.querySelector<HTMLElement>(".art-scene-text");
    const shell = canvas.closest<HTMLElement>(".inv-shell");
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;
      const loader = new THREE.TextureLoader();
      const sources = [popup.sky, popup.floor, popup.coverArt, ...popup.pieces.map((p) => p.src)];
      const textures = await Promise.all(sources.map((s) => loader.loadAsync(s))).catch(() => null);
      if (!textures || disposed) return;
      textures.forEach((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
      });
      const [sky, floorArt, coverArt, ...pieceArt] = textures;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      let ratio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(ratio);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 0.5, 0.1, 40);
      scene.add(new THREE.AmbientLight(0xffffff, 2.25));
      const sun = new THREE.DirectionalLight(0xfff0d6, 1.5);
      sun.position.set(-2.2, 5.4, 5);
      sun.target.position.set(0, 1.2, 0);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -3, near: 1, far: 12 });
      sun.shadow.radius = 5;
      sun.shadow.bias = -0.0012;
      scene.add(sun, sun.target);

      const card = new THREE.Group();
      scene.add(card);
      const paper = (color: string) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
      const sheet = (w: number, h: number, mat: InstanceType<typeof THREE.Material>) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      const canvasArt = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        draw(c.getContext("2d")!);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        textures.push(t);
        return t;
      };
      /** A printed page: cream paper with a gold line round the picture. */
      const printed = (img: CanvasImageSource, w: number, h: number) =>
        canvasArt(w, h, (g) => {
          g.fillStyle = stock.page;
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 26, 26, w - 52, h - 52);
          g.strokeStyle = stock.line;
          g.lineWidth = 4;
          g.strokeRect(34, 34, w - 68, h - 68);
        });

      // The page behind.
      const back = sheet(W, H, new THREE.MeshLambertMaterial({ map: printed(sky.image as CanvasImageSource, 900, 1350) }));
      back.position.y = H / 2;
      back.receiveShadow = true;
      card.add(back);
      const outside = sheet(W, H, paper(stock.back));
      outside.position.set(0, H / 2, -0.03);
      outside.castShadow = true;
      card.add(outside);

      // The floor, hinged where it meets the page.
      const floor = new THREE.Group();
      floor.position.z = 0.02;
      card.add(floor);
      const floorTop = sheet(W, D, new THREE.MeshLambertMaterial({
        map: canvasArt(900, 685, (g) => {
          g.fillStyle = "#F6D9A0";
          g.fillRect(0, 0, 900, 685);
          const img = floorArt.image as CanvasImageSource & { width: number; height: number };
          if (popup.floorFull) {
            // The painting covers the whole floor, a little squashed to fit.
            const over = Math.max(0, (img.height - img.width * 0.88) / 2);
            g.drawImage(img, 0, over, img.width, img.height - over * 2, 0, 0, 900, 685);
          } else g.drawImage(img, 60, -20, 780, 725);
          g.fillStyle = stock.page;
          for (const [x, y, w, h] of [[0, 0, 26, 685], [874, 0, 26, 685], [0, 659, 900, 26]]) g.fillRect(x, y, w, h);
          g.strokeStyle = stock.line;
          g.lineWidth = 4;
          g.strokeRect(34, -10, 832, 661);
        }),
      }));
      floorTop.rotation.x = -Math.PI / 2;
      floorTop.position.z = D / 2;
      floorTop.receiveShadow = true;
      const floorUnder = sheet(W, D, paper(popup.stock?.back ?? "#F3E4C4"));
      floorUnder.rotation.x = Math.PI / 2;
      floorUnder.position.set(0, -0.012, D / 2);
      floor.add(floorTop, floorUnder);

      // The front, hinged on the left, in the invitation's own colour.
      const accent = new THREE.Color(accentHex || popup.cover);
      const front = new THREE.Group();
      front.position.set(-W / 2, 0, 0.07);
      card.add(front);
      const frontArt = sheet(W, H, new THREE.MeshLambertMaterial({
        map: canvasArt(900, 1350, (g) => {
          // Cloth-bound: the accent, deepened, lighter where the light falls.
          // A pale card is ivory paper with only a breath of the accent.
          const [ink, deep, light] = popup.palePaper ? [popup.palePaper, 0.8, 0.94] : popup.coverInk ? [popup.coverInk, 0.98, 0.95] : ["#24060a", 0.62, 0.24];
          const dark = accent.clone().lerp(new THREE.Color(ink), deep).getHexString();
          const lit = accent.clone().lerp(new THREE.Color(ink), light).getHexString();
          const r = g.createRadialGradient(450, 560, 80, 450, 675, 900);
          r.addColorStop(0, `#${lit}`);
          r.addColorStop(1, `#${dark}`);
          g.fillStyle = r;
          g.fillRect(0, 0, 900, 1350);
          g.save();
          g.beginPath();
          g.rect(58, 58, 784, 1234);
          g.clip();
          if (popup.coverFull) g.drawImage(coverArt.image as CanvasImageSource, 0, 0, 900, 1350);
          else {
            g.globalAlpha = 0.6;
            g.drawImage(coverArt.image as CanvasImageSource, -165, 60, 1230, 1230);
          }
          g.restore();
          g.strokeStyle = popup.palePaper ? "#C9A24E" : "#E9C46A";
          g.lineWidth = 6;
          g.strokeRect(42, 42, 816, 1266);
          g.lineWidth = 2;
          g.strokeRect(58, 58, 784, 1234);
          // A gold star in each corner, the site's own.
          g.fillStyle = popup.palePaper ? "#C9A24E" : "#E9C46A";
          for (const [x, y] of [[110, 110], [790, 110], [110, 1240], [790, 1240]]) {
            g.beginPath();
            g.moveTo(x, y - 30);
            for (const [ax, ay] of [[30, 0], [0, 30], [-30, 0], [0, -30]]) g.quadraticCurveTo(x, y, x + ax, y + ay);
            g.fill();
          }
        }),
      }));
      frontArt.position.set(W / 2, H / 2, 0);
      frontArt.castShadow = true;
      const frontInside = sheet(W, H, paper(stock.inside));
      frontInside.rotation.y = Math.PI;
      frontInside.position.set(W / 2, H / 2, -0.012);
      front.add(frontArt, frontInside);
      for (const side of [frontArt, frontInside]) side.material.transparent = true; // It fades once open.

      // The paper pieces, furthest back drawn first.
      const pieces = popup.pieces
        .map((p, i) => {
          const tex = pieceArt[i];
          const img = tex.image as { width: number; height: number };
          const geo = new THREE.PlaneGeometry(p.w ?? (p.h * img.width) / img.height, p.h);
          geo.translate(0, p.hang ? -p.h / 2 : p.h / 2, 0);
          if (p.flip) geo.scale(-1, 1, 1);
          const mesh = new THREE.Mesh(
            geo,
            new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false }),
          );
          mesh.castShadow = true;
          mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
          card.add(mesh);
          return { mesh, p };
        })
        .sort((a, b) => a.p.z - b.p.z);
      pieces.forEach(({ mesh }, i) => (mesh.renderOrder = 2 + i * 2));

      // What the card stands on.
      const table = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ color: popup.shadow ?? "#6b3a14", opacity: popup.shadow ? 0.3 : 0.22 }));
      // The shadow melts away behind the card, rather than ending in a hard edge.
      table.material.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace("void main() {", "varying float vBehind;\nvoid main() {\n  vBehind = -(modelMatrix * vec4(position, 1.0)).z;");
        s.fragmentShader = s.fragmentShader
          .replace("void main() {", "varying float vBehind;\nvoid main() {")
          .replace("opacity * ( 1.0 - getShadowMask() )", "opacity * ( 1.0 - getShadowMask() ) * ( 1.0 - smoothstep( 0.0, 2.2, vBehind ) )");
      };
      table.rotation.x = -Math.PI / 2;
      table.position.y = -0.02;
      table.receiveShadow = true;
      scene.add(table);

      // Steam over the pot and the fire under it.
      const dot = canvasArt(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,1)");
        r.addColorStop(0.4, "rgba(255,255,255,.5)");
        r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      });
      const steam = popup.steam
        ? Array.from({ length: 14 }, (_, i) => {
            const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, opacity: 0, depthWrite: false }));
            s.renderOrder = 60;
            s.userData.seed = i / 14;
            card.add(s);
            return s;
          })
        : [];
      const fire = popup.fire
        ? new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xff8a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
        : null;
      if (fire && popup.fire) {
        fire.position.set(popup.fire.x, popup.fire.y, popup.fire.z + 0.02);
        fire.renderOrder = 59;
        card.add(fire);
      }

      // Fireflies, drifting in front of the page.
      const motes = popup.motes
        ? Array.from({ length: popup.motes.count }, (_, i) => {
            const s = new THREE.Sprite(
              new THREE.SpriteMaterial({ map: dot, color: popup.motes!.color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
            );
            s.renderOrder = 58;
            s.userData = { x: ((i * 0.618) % 1) * 2 - 1, y: (i * 0.377) % 1, z: (i * 0.731) % 1, seed: i * 2.4 };
            card.add(s);
            return s;
          })
        : [];

      // Petals thrown up as it opens.
      const PETALS = 34;
      const petal = canvasArt(48, 48, (g) => {
        g.fillStyle = "#fff";
        g.beginPath();
        g.moveTo(24, 2);
        g.bezierCurveTo(46, 14, 40, 40, 24, 46);
        g.bezierCurveTo(8, 40, 2, 14, 24, 2);
        g.fill();
      });
      const petals = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(0.075, 0.095),
        new THREE.MeshLambertMaterial({ map: petal, alphaTest: 0.5, side: THREE.DoubleSide }),
        PETALS,
      );
      petals.frustumCulled = false;
      petals.renderOrder = 70;
      const thrown = Array.from({ length: PETALS }, (_, i) => {
        petals.setColorAt(i, new THREE.Color(popup.petals[i % popup.petals.length]));
        return { x: Math.random() * 2 - 1, z: Math.random(), up: 1.6 + Math.random() * 1.5, s: Math.random() * 6.28, d: Math.random() * 0.25 };
      });
      card.add(petals);
      const hand = new THREE.Object3D();

      // Fit the card to the width, and the words to the page.
      let dist = 8;
      let box = { w: 1, h: 1 };
      const size = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const half = Math.tan((camera.fov * Math.PI) / 360);
        // Whichever runs out first: the card's width, or its height with the floor.
        dist = Math.max(W / 0.87 / 2 / (half * camera.aspect), 4.35 / 2 / half);
        camera.updateProjectionMatrix();
        if (words) {
          const px = h / 2 / half / dist;
          const bw = ZONE.x * 2 * px, bh = (ZONE.y1 - ZONE.y0) * px;
          words.style.width = `${bw}px`;
          words.style.height = "auto";
          words.style.bottom = "auto";
          // Long names print smaller, so the date and venue keep their size. If
          // that is not enough, a bigger box pinned to the same place shrinks it all.
          const names = words.querySelector("h1");
          const rule = words.querySelector<HTMLElement>(".art-scene-rule");
          rule?.style.removeProperty("display");
          const fit = (least: number) => {
            if (!names) return true;
            names.style.removeProperty("font-size");
            const full = parseFloat(getComputedStyle(names).fontSize);
            // A wrapped name is as wide as its box, rounded up: that is not too wide.
            const over = () => names.offsetWidth > bw + 1 || words.scrollHeight > bh + 1;
            for (let f = 0.95; f > least && over(); f -= 0.05) names.style.fontSize = `${full * f}px`;
            return !over();
          };
          // Tight for room: the little divider goes before the names get small.
          if (!fit(0.72)) {
            rule?.style.setProperty("display", "none", "important");
            fit(0.42);
          }
          const date = words.querySelector<HTMLElement>(".art-scene-date");
          const k = Math.max(1, words.scrollHeight / bh, (names?.offsetWidth ?? 0) / bw, (date?.offsetWidth ?? 0) / bw);
          box = { w: bw * k, h: bh * k };
          words.style.width = `${box.w}px`;
          words.style.height = `${box.h}px`;
        }
      };

      // A finger across the card turns it; let go and it comes back. Up and
      // down still scrolls the page (touch-action on the cover).
      const turn = { now: 0, aim: 0, from: 0, x: 0, held: false };
      const down = (e: PointerEvent) => {
        if (!openedAt || (e.target as Element).closest("button,a")) return;
        turn.held = true;
        turn.x = e.clientX;
        turn.from = turn.aim;
      };
      const move = (e: PointerEvent) => {
        if (!turn.held) return;
        const go = (e.clientX - turn.x) / header.clientWidth;
        turn.aim = Math.max(-0.62, Math.min(0.62, turn.from + go * 1.5));
        if (Math.abs(go) > 0.06) setHint(false);
      };
      const up = () => {
        turn.held = false;
        turn.aim = 0;
      };
      header.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);

      let openedAt = shell ? (shell.hasAttribute("data-open") ? -1e9 : 0) : -1e9;
      const timers: number[] = [];
      const mo = new MutationObserver(() => {
        if (!shell?.hasAttribute("data-open") || openedAt) return;
        openedAt = performance.now();
        timers.push(window.setTimeout(() => setHint(true), OPEN_MS + 700), window.setTimeout(() => setHint(false), OPEN_MS + 5200));
      });
      if (shell) mo.observe(shell, { attributes: true, attributeFilter: ["data-open"] });
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(canvas);
      const ro = new ResizeObserver(size);
      ro.observe(canvas);
      const wo = new MutationObserver(size); // The host is typing in the editor.
      if (words) wo.observe(words, { childList: true, subtree: true, characterData: true });
      size();

      const v = new THREE.Vector3();
      const corners = [[-1, 1], [1, 1], [1, 0], [-1, 0]].map(([x, y]) => new THREE.Vector3(x * ZONE.x, y ? ZONE.y1 : ZONE.y0, 0.004));
      let raf = 0;
      let drawn = 0;
      let last = 0;
      let slow = 0;
      const start = performance.now();
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - start) / 1000;
        const p = openedAt ? clamp((now - openedAt) / OPEN_MS) : 0;

        // The front swings wide; the floor folds down a moment after.
        front.rotation.y = -part(p, 0, 0.44) * 2.35;
        // Fully open, its work is done: it fades and leaves only the card.
        const gone = part(p, 0.44, 0.72);
        front.visible = gone < 1;
        frontArt.castShadow = gone < 0.5;
        for (const side of [frontArt, frontInside]) side.material.opacity = 1 - gone;
        const fold = part(p, 0.16, 0.74);
        const settle = Math.sin(clamp((p - 0.6) / 0.4) * Math.PI * 2) * (1 - p) * 0.09;
        const a = (Math.PI / 2) * (1 - fold) + settle; // 90° is folded up flat.
        floor.rotation.x = -a;
        for (const { mesh, p: q } of pieces) {
          mesh.visible = fold > 0.02;
          if (q.hang) {
            mesh.position.set(q.x, q.y ?? H, 0.03 + q.z * fold);
            mesh.rotation.z = Math.sin(t * 0.9) * 0.008;
          } else {
            // Fixed to the floor, always parallel to the page behind.
            mesh.position.set(q.x, Math.sin(a) * q.z + 0.004, 0.03 + Math.cos(a) * q.z);
            mesh.rotation.z = Math.sin(t * 0.8 + q.x * 4) * 0.006 * fold;
          }
        }

        if (!turn.held) turn.aim *= 0.94;
        turn.now += (turn.aim - turn.now) * 0.12;
        card.rotation.y = turn.now + Math.sin(t * 0.5) * 0.035 * (openedAt ? 1 : 0.6);

        const lift = part(p, 0.1, 0.9);
        const pitch = 0.05 + 0.2 * lift;
        const look = 1.72 - 0.36 * lift; // Up, clear of the action bar.
        const far = dist * (1.04 - 0.04 * lift) + 0.55 * lift;
        camera.position.set(0, look + Math.sin(pitch) * far, Math.cos(pitch) * far);
        camera.lookAt(0, look, 0);

        if (popup.steam) {
          for (const s of steam) {
            const life = (t * 0.17 + (s.userData.seed as number)) % 1;
            s.position.set(popup.steam.x + Math.sin(life * 5 + s.userData.seed * 20) * 0.09 * (0.3 + life), popup.steam.y + life * 0.62, popup.steam.z);
            s.scale.setScalar(0.12 + life * 0.42);
            s.material.opacity = Math.sin(life * Math.PI) * 0.26 * part(p, 0.8, 1);
          }
        }
        if (fire && popup.fire) {
          const f = 0.84 + Math.sin(t * 9.1) * 0.06 + Math.sin(t * 13.7) * 0.05;
          fire.scale.setScalar(popup.fire.r * f);
          fire.material.opacity = 0.75 * f * part(p, 0.7, 1);
        }

        for (const s of motes) {
          const q = s.userData as { x: number; y: number; z: number; seed: number };
          s.position.set(q.x * 0.98 + Math.sin(t * 0.34 + q.seed) * 0.12, 0.3 + q.y * 1.15 + Math.sin(t * 0.5 + q.seed * 1.7) * 0.1, 0.25 + q.z * 1.1);
          s.scale.setScalar(0.07 + 0.03 * Math.sin(q.seed));
          s.material.opacity = (0.45 + 0.45 * Math.sin(t * 1.3 + q.seed)) * part(p, 0.78, 1);
        }

        const flying = openedAt > 0 ? (now - openedAt) / 1000 - 1.05 : -1;
        petals.visible = flying > 0 && flying < 5;
        if (petals.visible) {
          thrown.forEach((q, i) => {
            const u = Math.max(0, flying - q.d);
            const out = 1 - Math.exp(-u * 2.4);
            hand.position.set(q.x * 1.25 * out + Math.sin(u * 2 + q.s) * 0.06, 0.6 + q.up * out - Math.max(0, u - 0.35) * 0.62, 0.7 + out * (0.3 + q.z * 0.8));
            hand.rotation.set(u * 2.1 + q.s, u * 1.4 + q.s, q.s);
            hand.scale.setScalar(clamp(u * 5) * clamp((4.6 - u) * 1.5) + 0.0001);
            hand.updateMatrix();
            petals.setMatrixAt(i, hand.matrix);
          });
          petals.instanceMatrix.needsUpdate = true;
        }

        renderer.render(scene, camera);

        if (words) {
          const cw = canvas.clientWidth, ch = canvas.clientHeight;
          const q = corners.map((c) => {
            v.copy(c).applyMatrix4(card.matrixWorld).project(camera);
            return [((v.x + 1) / 2) * cw, ((1 - v.y) / 2) * ch] as [number, number];
          });
          words.style.transform = cornerPin(box.w, box.h, q);
        }

        // Too slow to look good? Half the pixels, then no shadows.
        if (last && drawn > 5) {
          slow = now - last > 34 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 24) {
            slow = 0;
            if (ratio > 1) {
              ratio = 1;
              renderer.setPixelRatio(1);
              size();
            } else if (sun.castShadow) sun.castShadow = false;
          }
        }
        last = now;
        if (++drawn === 2) {
          header.setAttribute("data-live", "");
          shell?.setAttribute("data-live3d", "");
          size(); // The words are set larger on the live card.
          setReady(true);
        }
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        [mo, io, ro, wo].forEach((o) => o.disconnect());
        header.removeEventListener("pointerdown", down);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        header.removeAttribute("data-live");
        shell?.removeAttribute("data-live3d");
        words?.querySelector("h1")?.style.removeProperty("font-size");
        words?.querySelector<HTMLElement>(".art-scene-rule")?.style.removeProperty("display");
        if (words) for (const k of ["width", "height", "bottom", "transform"]) words.style.removeProperty(k);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          m.geometry?.dispose?.();
          (m.material as InstanceType<typeof THREE.Material> | undefined)?.dispose?.();
          m.customDepthMaterial?.dispose();
        });
        textures.forEach((x) => x.dispose());
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [key, accentHex]);

  return (
    <>
      <canvas
        ref={ref}
        className="art-popup"
        data-ready={ready || undefined}
        aria-hidden="true"
        style={given.ground && { background: `radial-gradient(90% 60% at 50% 42%,${given.ground.join(",")})` }}
      />
      <p className="art-popup-hint" data-on={hint || undefined} aria-hidden="true">
        <span>↔</span> Drag to look around
      </p>
    </>
  );
}
