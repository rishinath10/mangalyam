"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { DEFAULT_COVER_FOCUS, coverImgStyle } from "@/lib/cover";

type Focus = { x: number; y: number; zoom: number };

/**
 * "Adjust photo": the cover in a phone-shaped frame, exactly as guests see it
 * behind the opening, with the seal and the door seam marked. The host drags
 * the photo (and zooms) until the faces sit clear of both, then saves.
 *
 * Only the framing is kept — the point of the photo held in view and the zoom
 * — never a re-cut image, so the original stays at full quality and can be
 * re-framed at any time.
 */
export function CoverAdjust({ src, value, onSave, onClose }: { src: string; value: Focus; onSave: (f: Focus) => void; onClose: () => void }) {
  const [f, setF] = useState<Focus>(value);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; f: Focus } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  /** How far, in frame pixels, the photo can travel in each direction at this zoom. */
  function travel() {
    const box = frame.current?.getBoundingClientRect();
    if (!box || !natural) return { tx: 1, ty: 1 };
    const s = Math.max(box.width / natural.w, box.height / natural.h);
    const tx = natural.w * s - box.width + box.width * (f.zoom - 1);
    const ty = natural.h * s - box.height + box.height * (f.zoom - 1);
    return { tx: Math.max(tx, 1), ty: Math.max(ty, 1) };
  }

  const clamp = (v: number) => Math.min(100, Math.max(0, v));

  // Rendered on <body>: inside the editor an ancestor's transform would make
  // "position: fixed" relative to it, and the window would open off-screen.
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="cadj" role="dialog" aria-modal="true" aria-label="Adjust cover photo">
      <div className="cadj-card">
        <h3>Adjust your photo</h3>
        <p className="dim">Drag the photo so faces sit clear of the seal and the door line. This is exactly what guests see.</p>

        <div
          ref={frame}
          className="cadj-frame"
          onPointerDown={(e) => {
            (e.target as Element).setPointerCapture?.(e.pointerId);
            drag.current = { px: e.clientX, py: e.clientY, f };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const { tx, ty } = travel();
            setF({ ...d.f, x: clamp(d.f.x - ((e.clientX - d.px) / tx) * 100), y: clamp(d.f.y - ((e.clientY - d.py) / ty) * 100) });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" draggable={false} style={coverImgStyle(f)}
            onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
          <span className="cadj-seam" aria-hidden="true" />
          <span className="cadj-seal" aria-hidden="true"><b>Your names</b><i>Tap to open</i></span>
          <span className="cadj-hint" aria-hidden="true">✥ Drag to move</span>
        </div>

        <label className="cadj-zoom">
          <span>Zoom</span>
          <input type="range" min={1} max={3} step={0.05} value={f.zoom} onChange={(e) => setF({ ...f, zoom: Number(e.target.value) })} aria-label="Zoom" />
        </label>

        <div className="cadj-actions">
          <Button type="button" variant="line" size="sm" onClick={() => setF({ ...DEFAULT_COVER_FOCUS })}>Reset</Button>
          <span style={{ flex: 1 }} />
          <Button type="button" variant="line" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" onClick={() => onSave({ x: Math.round(f.x), y: Math.round(f.y), zoom: Math.round(f.zoom * 100) / 100 })}>Save position</Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
