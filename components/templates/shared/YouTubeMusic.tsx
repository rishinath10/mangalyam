"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/** The handle the invitation shell uses for any kind of background music. */
export interface MusicHandle {
  play(): void;
  pause(): void;
  isPaused(): boolean;
}

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  getPlayerState(): number;
  destroy(): void;
};
type YTNamespace = {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number; BUFFERING: number };
};
type YTWindow = Window & { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void };

let apiPromise: Promise<YTNamespace> | null = null;

/** Loads YouTube's player script once per page. */
function loadApi(): Promise<YTNamespace> {
  const w = window as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(w.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

/**
 * A YouTube video played as background music: the player is there, but too
 * small and faint to see, so guests hear the song and never the video.
 *
 * It is built as soon as the invitation loads so that it is ready when the
 * guest taps to open — a play() that has to wait for a script download has
 * lost the tap, and phones then refuse to start sound. The privacy-enhanced
 * youtube-nocookie host is used, which sets no cookies until the song plays.
 */
export const YouTubeMusic = forwardRef<
  MusicHandle,
  { id: string; start: number | null; onPlaying: (playing: boolean) => void }
>(function YouTubeMusic({ id, start, onPlaying }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const wanted = useRef(false);
  const playingRef = useRef(false);
  const onPlayingRef = useRef(onPlaying);
  onPlayingRef.current = onPlaying;

  useEffect(() => {
    let cancelled = false;
    const mount = document.createElement("div");
    host.current?.appendChild(mount);
    loadApi().then((YT) => {
      if (cancelled) return;
      player.current = new YT.Player(mount, {
        host: "https://www.youtube-nocookie.com",
        videoId: id,
        width: 2,
        height: 2,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          playsinline: 1,
          loop: 1,
          playlist: id, // looping a single video needs it listed as its own playlist
          start: start ?? 0,
          origin: location.origin,
        },
        events: {
          onReady: () => {
            ready.current = true;
            if (wanted.current) player.current?.playVideo();
          },
          onStateChange: (e: { data: number }) => {
            // Buffering counts as playing: the guest asked for music and it is
            // on its way, so the button should not flash back to "Muted".
            const now = e.data === YT.PlayerState.PLAYING || e.data === YT.PlayerState.BUFFERING;
            playingRef.current = now;
            onPlayingRef.current(now);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      try {
        player.current?.destroy();
      } catch {
        // already gone
      }
      player.current = null;
      ready.current = false;
      mount.remove();
    };
  }, [id, start]);

  useImperativeHandle(ref, () => ({
    play() {
      wanted.current = true;
      if (ready.current) player.current?.playVideo();
    },
    pause() {
      wanted.current = false;
      if (ready.current) player.current?.pauseVideo();
    },
    isPaused: () => !playingRef.current,
  }));

  return (
    <div
      ref={host}
      aria-hidden="true"
      style={{ position: "fixed", left: 0, bottom: 0, width: 2, height: 2, opacity: 0.01, pointerEvents: "none", overflow: "hidden", zIndex: -1 }}
    />
  );
});
