"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/Field";
import { formatClock, MAX_AUDIO_BYTES, musicKind, parseClock, youtubeId } from "@/lib/music";

type Music = { musicUrl: string | null; musicTitle?: string | null; musicStart?: number | null };
type Patch = Partial<Music> & { musicEnabled?: boolean };

type Check =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "ok"; title: string; thumbnail: string }
  | { state: "error"; message: string; blocking: boolean };

/**
 * Where the background music comes from: a song file the host uploads, or a
 * YouTube link. A YouTube link is checked with YouTube as it is pasted, so a
 * video that refuses to play on other sites is caught here, in front of the
 * host, rather than discovered by their guests.
 *
 * Without an invitationId (the create wizard, before there is an account)
 * only YouTube is offered; a file can be uploaded from the editor later.
 */
export function MusicPicker({ invitationId, value, onChange }: { invitationId?: string; value: Music; onChange: (p: Patch) => void }) {
  const kind = musicKind(value.musicUrl);
  const [mode, setMode] = useState<"upload" | "youtube">(kind === "youtube" || !invitationId ? "youtube" : "upload");
  const [link, setLink] = useState(kind === "youtube" ? value.musicUrl ?? "" : "");
  const [startText, setStartText] = useState(formatClock(value.musicStart));
  const [check, setCheck] = useState<Check>(
    kind === "youtube" && value.musicTitle
      ? { state: "ok", title: value.musicTitle, thumbnail: `https://i.ytimg.com/vi/${youtubeId(value.musicUrl)}/hqdefault.jpg` }
      : { state: "idle" },
  );
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastChecked = useRef(kind === "youtube" ? value.musicUrl : null);

  // Check a pasted YouTube link a moment after typing stops.
  useEffect(() => {
    if (mode !== "youtube") return;
    const trimmed = link.trim();
    if (!trimmed) {
      setCheck({ state: "idle" });
      return;
    }
    if (trimmed === lastChecked.current) return;
    const id = youtubeId(trimmed);
    if (!id) {
      setCheck({ state: "error", message: "That doesn’t look like a YouTube video link.", blocking: true });
      return;
    }
    setCheck({ state: "checking" });
    const t = setTimeout(async () => {
      lastChecked.current = trimmed;
      const canonical = `https://www.youtube.com/watch?v=${id}`;
      try {
        const res = await fetch(`/api/public/youtube?url=${encodeURIComponent(trimmed)}`);
        const body = await res.json();
        if (body.ok) {
          setCheck({ state: "ok", title: body.title, thumbnail: body.thumbnail });
          const start = body.start ?? parseClock(startText) ?? null;
          if (body.start) setStartText(formatClock(body.start));
          onChange({ musicEnabled: true, musicUrl: canonical, musicTitle: body.title, musicStart: start });
        } else if (body.reason === "unavailable") {
          // YouTube could not be asked; the link is still well-formed, so keep it.
          setCheck({ state: "error", message: body.message, blocking: false });
          onChange({ musicEnabled: true, musicUrl: canonical, musicTitle: null });
        } else {
          setCheck({ state: "error", message: body.message, blocking: true });
        }
      } catch {
        setCheck({ state: "error", message: "Couldn’t check the link. You can still save it.", blocking: false });
        onChange({ musicEnabled: true, musicUrl: canonical, musicTitle: null });
      }
    }, 450);
    return () => clearTimeout(t);
    // onChange and startText are read at the moment of the check on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, mode]);

  async function upload(file: File) {
    if (!invitationId) return;
    setUploadError(null);
    if (file.size > MAX_AUDIO_BYTES) {
      setUploadError(`Songs must be under ${Math.round(MAX_AUDIO_BYTES / 1024 / 1024)} MB.`);
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`/api/invitations/${invitationId}/music`, { method: "POST", body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "That song could not be uploaded.");
      onChange({ musicEnabled: true, musicUrl: body.musicUrl, musicTitle: body.musicTitle, musicStart: null });
      setLink("");
      setCheck({ state: "idle" });
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "That song could not be uploaded.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function remove() {
    if (invitationId && kind === "file") {
      setBusy(true);
      await fetch(`/api/invitations/${invitationId}/music`, { method: "DELETE" }).catch(() => {});
      setBusy(false);
    }
    onChange({ musicUrl: null, musicTitle: null, musicStart: null });
    setLink("");
    setStartText("");
    setCheck({ state: "idle" });
    lastChecked.current = null;
  }

  const fileName = value.musicTitle || (value.musicUrl ? value.musicUrl.split("/").pop() : "");

  return (
    <div className="music-pick">
      {invitationId && (
        <div className="music-modes" role="tablist" aria-label="Where the music comes from">
          <button type="button" role="tab" aria-selected={mode === "upload"} onClick={() => setMode("upload")}>🎵 Upload a song</button>
          <button type="button" role="tab" aria-selected={mode === "youtube"} onClick={() => setMode("youtube")}>▶ YouTube link</button>
        </div>
      )}

      {mode === "upload" && invitationId && (
        <div className="music-box">
          {kind === "file" && value.musicUrl ? (
            <div className="music-current">
              <b>{fileName}</b>
              <audio controls preload="none" src={value.musicUrl} />
              <div className="music-actions">
                <button type="button" className="btn btn-line btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>Replace</button>
                <button type="button" className="btn btn-line btn-sm" disabled={busy} onClick={remove}>Remove</button>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn-gold" disabled={busy} onClick={() => fileRef.current?.click()}>
              {busy ? "Uploading…" : "Choose a song from your phone"}
            </button>
          )}
          <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,.mp3,.m4a,.aac" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
          <p className="hint">MP3 or M4A, up to {Math.round(MAX_AUDIO_BYTES / 1024 / 1024)} MB.</p>
          {uploadError && <p className="notice notice-bad">{uploadError}</p>}
        </div>
      )}

      {mode === "youtube" && (
        <div className="music-box">
          <Input id="musicYoutube" label="YouTube link" type="url" inputMode="url" placeholder="https://youtu.be/…"
            value={link} onChange={(e) => setLink(e.target.value)} />
          {check.state === "checking" && <p className="hint">Checking with YouTube…</p>}
          {check.state === "ok" && (
            <div className="music-yt">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={check.thumbnail} alt="" width={96} height={72} />
              <div><b>{check.title}</b><span>✓ Plays on your invitation</span></div>
            </div>
          )}
          {check.state === "error" && <p className={`notice ${check.blocking ? "notice-bad" : "notice-warn"}`}>{check.message}</p>}
          {kind === "youtube" && (
            <Input id="musicStart" label="Start at (optional)" inputMode="numeric" placeholder="0:45" value={startText}
              hint="Skip a long intro: the song starts here and loops."
              onChange={(e) => {
                setStartText(e.target.value);
                const sec = parseClock(e.target.value);
                if (e.target.value.trim() === "" || sec !== null) onChange({ musicStart: sec });
              }} />
          )}
          {kind === "youtube" && (
            <button type="button" className="btn btn-line btn-sm" style={{ justifySelf: "start" }} onClick={remove}>Remove music</button>
          )}
          {!invitationId && <p className="hint">You can also upload your own song file from the editor after saving.</p>}
        </div>
      )}

      {kind === "file" && mode === "youtube" && value.musicUrl && (
        <p className="hint">Currently playing your uploaded song: <b>{fileName}</b>. Pasting a YouTube link replaces it.</p>
      )}
      <p className="hint">Use music you have the right to share.</p>
    </div>
  );
}
