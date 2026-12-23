"use client";

import { useEffect, useRef, useState } from "react";
import type { DepthArt, DepthLayer } from "@/lib/templates/types";

/**
 * A cover drawn live in 3D from cut-out layers.
 *
 * The still (`scene`) is already on the page underneath; this canvas fades in
 * over it only once every layer has loaded and the first frame is drawn, so a
 * slow phone never sees a blank cover. three.js is imported here, on the
 * client, after mount: it never reaches the server bundle or a design that has
 * no depth art.
 *
 * Every layer is placed so that, from the resting camera, it lands exactly
 * where the still has it (a layer further away is drawn bigger in proportion).
 * Depth changes only how it moves: the camera drifts and follows the phone's
 * tilt, and near layers slide against far ones.
 *
 * Opening "glide": until the guest taps, the camera waits further back with
 * the near layers drawn in across the middle; on the tap it glides forward
 * while they part to their places.
 *
 * Skipped entirely, leaving the still, when the guest asked for less motion,
 * when WebGL is missing, or on a phone with very little memory.
 */

const FRAME_W = 1080;
const FRAME_H = 1920;
/** Camera distance from the frame plane, in world units (1 unit = 1000 px). */
const CAM = 6;
const GLIDE_BACK = 1.6;
const GLIDE_MS = 2300;
const SETTLE_MS = 2600;

function canRun(): boolean {
  if (typeof window === "undefined") return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem !== undefined && mem < 2) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function DepthScene({ depth, glide }: { depth: DepthArt; glide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !canRun()) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(2 * Math.atan(FRAME_H / 2000 / CAM) * (180 / Math.PI), 9 / 16, 0.1, 100);

      const loader = new THREE.TextureLoader();
      const load = (src: string) =>
        new Promise<InstanceType<typeof THREE.Texture>>((res, rej) =>
          loader.load(src, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 4;
            res(t);
          }, undefined, rej),
        );

      /** The frame plane in world units: x right, y up, origin at the centre. */
      const wx = (px: number) => (px - FRAME_W / 2) / 1000;
      const wy = (py: number) => (FRAME_H / 2 - py) / 1000;
      /** How much bigger a thing at depth z is drawn to land where the still has it. */
      const k = (z: number) => (CAM - z) / CAM;

      type Placed = { mesh: InstanceType<typeof THREE.Mesh>; layer: DepthLayer; x: number; y: number };
      const placed: Placed[] = [];
      const layers = [...depth.layers].sort((a, b) => a.z - b.z);
      const textures = await Promise.all(layers.map((l) => load(l.src))).catch(() => null);
      if (!textures || disposed) {
        renderer.dispose();
        return;
      }
      layers.forEach((layer, i) => {
        const tex = textures[i];
        const img = tex.image as { width: number; height: number };
        const full = layer.cx === undefined;
        // A full-frame layer (the sky) is drawn a little oversize so the
        // drift never shows its edge.
        const over = full ? 1.08 : 1;
        const h = (layer.h ?? FRAME_H) * over;
        const w = (layer.w ?? (full ? FRAME_W : (h * img.width) / img.height)) * (full ? over : 1);
        const cx = layer.cx ?? FRAME_W / 2;
        const cy = (layer.bottom ?? FRAME_H) - (layer.h ?? FRAME_H) / 2;
        const s = k(layer.z);
        const geo = new THREE.PlaneGeometry((w / 1000) * s, (h / 1000) * s);
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
        if (layer.flip) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.repeat.x = -1;
        }
        const mesh = new THREE.Mesh(geo, mat);
        const x = wx(cx) * s;
        const y = wy(cy) * s;
        mesh.position.set(x, y, layer.z);
        mesh.renderOrder = i;
        scene.add(mesh);
        placed.push({ mesh, layer, x, y });
      });

      /** Drawn after everything behind it and before anything in front of it. */
      const orderAt = (z: number) => layers.filter((l) => l.z <= z).length - 0.5;

      // A soft round sprite for steam, glow and dust, drawn once.
      const dot = (() => {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const g = c.getContext("2d")!;
        const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(0.4, "rgba(255,255,255,.55)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })();

      // Steam: puffs rising, widening and thinning out over the pot.
      const steam: { s: InstanceType<typeof THREE.Sprite>; seed: number }[] = [];
      if (depth.steam) {
        const { x, y, spread, z } = depth.steam;
        for (let i = 0; i < 26; i++) {
          const m = new THREE.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(m);
          sp.renderOrder = orderAt(z);
          sp.userData = { x0: wx(x) * k(z), y0: wy(y) * k(z), spread: (spread / 1000) * k(z), z };
          scene.add(sp);
          steam.push({ s: sp, seed: i / 26 });
        }
      }

      const glows = (depth.glows ?? []).map((g) => {
        const m = new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(g.color), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
        const sp = new THREE.Sprite(m);
        sp.position.set(wx(g.x) * k(g.z), wy(g.y) * k(g.z), g.z + 0.01);
        const r = (g.r / 1000) * k(g.z);
        sp.scale.set(r, r, 1);
        sp.renderOrder = orderAt(g.z);
        scene.add(sp);
        return { sp, r };
      });

      const motes: { s: InstanceType<typeof THREE.Sprite>; x: number; y: number; z: number; v: number; p: number }[] = [];
      if (depth.motes) {
        for (let i = 0; i < depth.motes.count; i++) {
          const m = new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(depth.motes.color), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
          const sp = new THREE.Sprite(m);
          const z = -1 + Math.random() * 2.4;
          const r = 0.006 + Math.random() * 0.01;
          sp.scale.set(r, r, 1);
          sp.renderOrder = 40;
          scene.add(sp);
          motes.push({ s: sp, x: (Math.random() - 0.5) * 1.1 * k(z), y: (Math.random() - 0.5) * 1.9 * k(z), z, v: 0.004 + Math.random() * 0.01, p: Math.random() * 6.28 });
        }
      }

      // The canvas follows the cover's size; the frame is cropped at the sides
      // on a tall phone and at the foot on a wide one, as the still is.
      let anchor = 0;
      const size = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const visibleH = w / h > FRAME_W / FRAME_H ? FRAME_W / (w / h) : FRAME_H;
        // Keep the top of the frame at the top of the canvas, like the still.
        anchor = (FRAME_H - visibleH) / 2000;
        camera.fov = 2 * Math.atan(visibleH / 2000 / CAM) * (180 / Math.PI);
        camera.updateProjectionMatrix();
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(canvas);

      // Tilt and pointer pull the camera a little off centre.
      const aim = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        aim.x = ((e.clientX - r.left) / r.width - 0.5) * 0.12;
        aim.y = -((e.clientY - r.top) / r.height - 0.5) * 0.08;
      };
      const onTilt = (e: DeviceOrientationEvent) => {
        if (e.gamma == null || e.beta == null) return;
        aim.x = Math.max(-1, Math.min(1, e.gamma / 30)) * 0.07;
        aim.y = Math.max(-1, Math.min(1, (e.beta - 50) / 30)) * -0.05;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("deviceorientation", onTilt, { passive: true });

      // Watch the shell for the guest's tap.
      const shell = canvas.closest(".inv-shell");
      let openedAt = shell?.hasAttribute("data-open") ? -1e9 : 0;
      const mo = shell
        ? new MutationObserver(() => {
            if (shell.hasAttribute("data-open") && !openedAt) openedAt = performance.now();
          })
        : null;
      mo?.observe(shell!, { attributes: true, attributeFilter: ["data-open"] });
      if (!shell) openedAt = -1e9; // Outside a shell (a gallery card): already open.

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(canvas);

      const cam = { x: 0, y: 0 };
      let raf = 0;
      let first = true;
      const start = performance.now();
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - start) / 1000;

        // 0 = waiting for the tap, 1 = settled.
        const since = openedAt ? now - openedAt : 0;
        const p = openedAt ? ease(Math.min(1, since / (glide ? GLIDE_MS : SETTLE_MS))) : 0;
        const back = glide ? GLIDE_BACK * (1 - p) : 0.5 * (1 - p);

        cam.x += (aim.x - cam.x) * 0.04;
        cam.y += (aim.y - cam.y) * 0.04;
        const dx = cam.x + Math.sin(t * 0.23) * 0.025;
        const dy = cam.y + Math.sin(t * 0.17) * 0.018;
        camera.position.set(dx, dy + anchor, CAM + back);
        camera.lookAt(dx * 0.35, anchor + dy * 0.35, 0);

        // Near layers stand in across the middle until the glide parts them.
        for (const { mesh, layer, x, y } of placed) {
          const part = glide && layer.part ? (layer.part / 1000) * (1 - p) : 0;
          // The sky, and anything hung from the top edge, is held still on the
          // screen while the camera waits further back: otherwise the camera
          // would see past the sky's edge and where the strings are cut.
          const hold = layer.cx === undefined || layer.hang ? (CAM + back - layer.z) / (CAM - layer.z) : 1;
          mesh.scale.setScalar(hold);
          mesh.position.x = x * hold + (layer.cx !== undefined && layer.cx < FRAME_W / 2 ? part : -part);
          // Leaves and canes sway, a little, from their base.
          if (layer.z > 0 && !layer.hang && !layer.still) mesh.rotation.z = Math.sin(t * 0.7 + layer.z) * 0.006;
          mesh.position.y = (y - anchor) * hold + anchor;
        }

        for (const { s, seed } of steam) {
          const { x0, y0, spread, z } = s.userData as { x0: number; y0: number; spread: number; z: number };
          const life = (t * 0.16 + seed) % 1;
          const rise = life * 0.42 * k(z);
          s.position.set(x0 + Math.sin(life * 5 + seed * 20) * spread * (0.3 + life), y0 + rise, z + 0.02);
          const sc = (0.05 + life * 0.2) * k(z);
          s.scale.set(sc, sc, 1);
          (s.material as InstanceType<typeof THREE.SpriteMaterial>).opacity = Math.sin(life * Math.PI) * 0.22;
        }

        for (const { sp, r } of glows) {
          const f = 0.82 + Math.sin(t * 9.1) * 0.06 + Math.sin(t * 13.7) * 0.05 + Math.sin(t * 3.3) * 0.07;
          sp.scale.set(r * f, r * f, 1);
          (sp.material as InstanceType<typeof THREE.SpriteMaterial>).opacity = 0.55 + f * 0.3;
        }

        for (const m of motes) {
          m.p += 0.01;
          m.y += m.v * 0.06;
          if (m.y > 1.1 * k(m.z)) m.y = -1.1 * k(m.z);
          m.s.position.set(m.x + Math.sin(m.p) * 0.02, m.y, m.z);
          (m.s.material as InstanceType<typeof THREE.SpriteMaterial>).opacity = 0.25 + Math.sin(m.p * 1.7) * 0.2;
        }

        renderer.render(scene, camera);
        if (first) {
          first = false;
          setReady(true);
        }
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        mo?.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("deviceorientation", onTilt);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          m.geometry?.dispose?.();
          const mat = m.material as InstanceType<typeof THREE.Material> | undefined;
          mat?.dispose?.();
        });
        textures.forEach((t) => t.dispose());
        dot.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [depth, glide]);

  return <canvas ref={ref} className="art-depth" data-ready={ready || undefined} aria-hidden="true" />;
}
