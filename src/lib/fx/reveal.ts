/**
 * Scan reveal and the section counter.
 *
 * Elements marked `data-fx-reveal` are revealed by a soft-edged left->right
 * sweep when they scroll into view (the animation is in fx.css). This module
 * only decides WHEN: it adds `is-in` on intersection and `is-done` once the
 * animation ends, at which point the mask is dropped entirely so nothing keeps
 * a compositing layer or clips a focus ring.
 *
 * Hidden-until-revealed is applied by CSS only when <html> has `fx-js`, which
 * FxHead sets. Without JS, or without FxHead, everything is simply visible.
 */

import { REVEAL_ATTR } from "./constants";
import { queryParams } from "./env";
import { motion } from "./motion";

const SELECTOR = `[${REVEAL_ATTR}]`;

export interface Reveal {
  /** Hide everything again and replay the sweep (used by demos). */
  replay(): void;
  destroy(): void;
}

export function initReveal(root: ParentNode = document): Reveal {
  const els = [...root.querySelectorAll<HTMLElement>(SELECTOR)];
  let io: IntersectionObserver | null = null;

  // Stagger by index among reveal siblings, so a row of cards sweeps in order.
  for (const el of els) {
    const sibs = [...(el.parentElement?.children ?? [])].filter((c) => c.hasAttribute(REVEAL_ATTR));
    el.style.setProperty("--fx-i", String(sibs.indexOf(el)));
  }

  const onEnd = (e: AnimationEvent): void => {
    if (e.animationName === "fx-scan" && e.target instanceof HTMLElement) e.target.classList.add("is-done");
  };
  document.addEventListener("animationend", onEnd);

  const showAll = (): void => els.forEach((el) => el.classList.add("is-in", "is-done"));

  function start(): void {
    io?.disconnect();
    // `still` skips the scroll trigger (headless browsers never fire
    // IntersectionObserver, so a screenshot would otherwise show nothing).
    if (motion.reduced() || queryParams().has("still") || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io?.unobserve(e.target);
        }
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io?.observe(el));
  }

  const unsub = motion.subscribe(() => {
    if (motion.reduced()) showAll();
  });
  start();

  return {
    replay(): void {
      els.forEach((el) => el.classList.remove("is-in", "is-done"));
      void document.body.offsetWidth; // restart the animation, not just re-add the class
      start();
    },
    destroy(): void {
      io?.disconnect();
      unsub();
      document.removeEventListener("animationend", onEnd);
    },
  };
}

/**
 * Writes `// 02 / 04` into `el`, tracking which `sections` is under the 45%
 * line of the viewport. The first section is 00, matching the labels.
 */
export function initSectionCounter(el: HTMLElement, sections: readonly Element[]): () => void {
  if (!sections.length) return () => {};
  const pad = (n: number): string => (n < 10 ? "0" : "") + n;
  let ticking = 0;
  const update = (): void => {
    let cur = 0;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = i;
    });
    el.innerHTML = `// <b>${pad(cur)}</b> / ${pad(sections.length - 1)}`;
  };
  const onScroll = (): void => {
    if (ticking) return;
    ticking = requestAnimationFrame(() => {
      ticking = 0;
      update();
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  update();
  return () => removeEventListener("scroll", onScroll);
}
