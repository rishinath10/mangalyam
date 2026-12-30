"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { MAX_VENDOR_PHOTOS } from "@/lib/vendors";

type Kind = "logo" | "cover" | "photo";

/** A vendor's logo, cover picture and gallery, each uploaded on its own. */
export function VendorImages({
  id,
  logoUrl,
  coverUrl,
  photos,
}: {
  id: string;
  logoUrl: string | null;
  coverUrl: string | null;
  photos: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<Kind | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(kind: Kind, files: FileList | null) {
    if (!files?.length) return;
    setBusy(kind);
    setError(null);
    // Gallery photos can go up several at once; each is its own request so
    // one bad file does not lose the rest.
    const list = kind === "photo" ? Array.from(files).slice(0, MAX_VENDOR_PHOTOS - photos.length) : [files[0]];
    for (const file of list) {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(`/api/admin/vendors/${id}/images?kind=${kind}`, { method: "POST", body });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setError(payload.error ?? "That upload did not go through.");
        break;
      }
    }
    router.refresh();
    setBusy(null);
  }

  async function remove(kind: Kind, url?: string) {
    setBusy(kind);
    setError(null);
    const q = url ? `&url=${encodeURIComponent(url)}` : "";
    await fetch(`/api/admin/vendors/${id}/images?kind=${kind}${q}`, { method: "DELETE" });
    router.refresh();
    setBusy(null);
  }

  const picker = (kind: Kind, label: string, multiple = false) => (
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
      multiple={multiple}
      disabled={busy !== null}
      className="filedrop filedrop-sm"
      aria-label={label}
      onChange={(e) => {
        upload(kind, e.target.files);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="vendor-imgs">
      {error && <p className="notice notice-bad" role="alert">{error}</p>}

      <div className="vendor-img-row">
        <span className="vendor-logo-chip">{logoUrl ? <img src={logoUrl} alt="Logo" /> : <i>Logo</i>}</span>
        <div>
          <b>Logo</b>
          <span className="dim">Square works best. Shown in a circle.</span>
          <div className="art-acts">
            {picker("logo", "Upload logo")}
            {logoUrl && (
              <Button type="button" variant="danger" size="sm" disabled={busy !== null} onClick={() => remove("logo")}>
                Remove
              </Button>
            )}
            {busy === "logo" && <span className="dim">Uploading…</span>}
          </div>
        </div>
      </div>

      <div className="vendor-img-row">
        <span className="vendor-cover-chip">{coverUrl ? <img src={coverUrl} alt="Cover" /> : <i>Cover</i>}</span>
        <div>
          <b>Cover picture</b>
          <span className="dim">The big picture on their card. Landscape, their best work.</span>
          <div className="art-acts">
            {picker("cover", "Upload cover picture")}
            {coverUrl && (
              <Button type="button" variant="danger" size="sm" disabled={busy !== null} onClick={() => remove("cover")}>
                Remove
              </Button>
            )}
            {busy === "cover" && <span className="dim">Uploading…</span>}
          </div>
        </div>
      </div>

      <div>
        <b>Photos and flyers</b>{" "}
        <span className="dim">
          {photos.length} of {MAX_VENDOR_PHOTOS}, on their own page.
        </span>
        <div className="vendor-photo-grid">
          {photos.map((url) => (
            <figure key={url}>
              <img src={url} alt="" />
              <button
                type="button"
                aria-label="Remove this photo"
                disabled={busy !== null}
                onClick={() => remove("photo", url)}
              >
                ×
              </button>
            </figure>
          ))}
        </div>
        {photos.length < MAX_VENDOR_PHOTOS && (
          <div className="art-acts" style={{ marginTop: ".7rem" }}>
            {picker("photo", "Upload photos", true)}
            {busy === "photo" && <span className="dim">Uploading…</span>}
          </div>
        )}
      </div>
    </div>
  );
}
