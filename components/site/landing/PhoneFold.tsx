"use client";

import { useState, type ReactNode } from "react";

/** Folded behind a button on phones, simply there on wider screens. */
export function PhoneFold({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lp-fold" data-open={open ? "" : undefined}>
      {!open && (
        <button type="button" className="btn btn-gold" onClick={() => setOpen(true)}>
          {label}
        </button>
      )}
      <div className="lp-fold-in">{children}</div>
    </div>
  );
}
