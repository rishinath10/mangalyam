"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Splits the text of every [data-split] element into words, each wrapped so
 * it can rise into place on its own. Done in the browser, after the page has
 * rendered, so the server's HTML (what Google reads) stays plain text.
 */
function splitWords(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-split]:not([data-split-done])").forEach((el) => {
    let i = 0;
    const walk = (node: Node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = (child.textContent ?? "").split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const part of parts) {
            if (!part) continue;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              continue;
            }
            const outer = document.createElement("span");
            outer.className = "w";
            const inner = document.createElement("span");
            inner.textContent = part;
            inner.style.setProperty("--i", String(i++));
            outer.appendChild(inner);
            frag.appendChild(outer);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      }
    };
    walk(el);
    el.setAttribute("data-split-done", "");
  });
}

/** Counts a number up from zero the first time it is seen ("RM 45" → 0…45). */
function countUp(el: HTMLElement) {
  const text = el.textContent ?? "";
  const m = text.match(/(\d[\d,]*)/);
  if (!m) return;
  const target = Number(m[1].replace(/,/g, ""));
  if (!target) return;
  const start = performance.now();
  const dur = 900;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = text.replace(m[1], Math.round(target * eased).toLocaleString("en-MY"));
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = text;
  };
  requestAnimationFrame(tick);
}

/**
 * Page motion for the marketing pages: smooth scrolling on mouse and
 * trackpad, word-by-word headings, cards that arrive one after another, a
 * count-up on prices. All of it is skipped for
 * anyone who has asked their device for less motion.
 */
export function Motion() {
  useEffect(() => {
    if (reduced()) return;
    const root = document.documentElement;
    root.classList.add("motion-on");

    // 1. Word-by-word headings.
    splitWords(document);

    // 2. Cards in a group arrive one after another rather than together.
    const groups = new Map<Element, HTMLElement[]>();
    document.querySelectorAll<HTMLElement>(".rv").forEach((el) => {
      if (el.dataset.delay || !el.parentElement) return;
      const list = groups.get(el.parentElement) ?? [];
      list.push(el);
      groups.set(el.parentElement, list);
    });
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      list.forEach((el, i) => (el.style.transitionDelay = `${Math.min(i, 6) * 80}ms`));
    }

    // 3. Count-ups, once, when first seen.
    const counters = document.querySelectorAll<HTMLElement>("[data-countup]");
    const cio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          countUp(e.target as HTMLElement);
          cio.unobserve(e.target);
        }
      },
      { threshold: 0.6 },
    );
    counters.forEach((c) => cio.observe(c));

    // Moving pieces rest while they are off screen.
    const sleepers = document.querySelectorAll<HTMLElement>(".lp-stage, .lp-line, .lp-story-phone, .lp-bento");
    const sio = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.target as HTMLElement).toggleAttribute("data-asleep", !e.isIntersecting)),
      { rootMargin: "80px" },
    );
    sleepers.forEach((el) => sio.observe(el));

    // 4. The hero plays once the page is ready.
    const hero = document.querySelector(".hero");
    const heroRaf = requestAnimationFrame(() => hero?.classList.add("hero-go"));

    // 5. Smooth scrolling — mouse and trackpad only. Touch screens already
    //    scroll smoothly, and taking that over feels laggy on a phone.
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lenis = fine
      ? new Lenis({ lerp: 0.1, wheelMultiplier: 1, allowNestedScroll: true, prevent: (node) => Boolean(node.closest?.(".phone-scroll, .nav-sheet, .nav-occ-menu, [data-lenis-prevent]")) })
      : null;

    // Links to a section on this page ("/#pricing", "#how") glide there and
    // stop just below the floating header. Handled here, before Next's own
    // link handling, so the two do not fight over the scroll.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      history.pushState(null, "", url.hash);
      if (lenis) {
        // Images further down can load during the glide and move the target,
        // so aim again when it lands, up to twice.
        // No offset here: Lenis already honours each section's scroll-margin-top,
        // which keeps the section clear of the floating header.
        const go = (tries: number) =>
          lenis.scrollTo(target, {
            onComplete: () => {
              if (tries > 0 && Math.abs(target.getBoundingClientRect().top - 112) > 24) go(tries - 1);
            },
          });
        go(2);
      }
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.addEventListener("click", onClick, true);

    // Smooth scrolling runs on the browser's animation frames.
    let raf = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(heroRaf);
      cio.disconnect();
      sio.disconnect();
      document.removeEventListener("click", onClick, true);
      lenis?.destroy();
      root.classList.remove("motion-on");
    };
  }, []);

  return null;
}
