"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { Lightbox } from "@/components/templates/shared/Lightbox";

/** A vendor's photos and package flyers. A tap opens one, another makes it bigger. */
export function VendorGallery({ name, photos }: { name: string; photos: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="vnd-work" aria-labelledby="vnd-work">
      <h2 id="vnd-work">Photos and packages</h2>
      <p>Tap a picture to open it, then tap again to make it bigger.</p>
      <div className="vnd-gallery">
        {photos.map((url, i) => (
          <button key={url} type="button" onClick={() => setOpen(i)} aria-label={`Open picture ${i + 1} of ${photos.length}`}>
            <img src={url} alt={`${name}, picture ${i + 1}`} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      <Lightbox
        gallery={photos.map((url, order) => ({ url, caption: "", order }))}
        index={open}
        onClose={() => setOpen(null)}
        onMove={setOpen}
        zoomable
      />
    </section>
  );
}
