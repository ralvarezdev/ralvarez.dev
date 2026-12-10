/**
 * Motion preferences: the OS setting plus a site-level override.
 *
 * One source of truth, because every scene, the scan reveal and the route
 * transitions must agree on whether motion is allowed. "Reduced" means CANCEL,
 * not shorten: a scene renders one good still frame, and CSS animations that
 * use fill-mode: both would otherwise leave content stuck at its hidden
 * starting keyframe.
 *
 * The override lives on <html data-fx-reduce> so CSS can key off it directly;
 * FxHead sets it before first paint from localStorage.
 */

import {
  ATTR,
  clampSpeed,
  DEFAULT_ROUTE_EFFECT,
  isRouteEffect,
  type RouteEffect,
  SPEED_DEFAULT,
  STORE,
} from "./constants";
import { storage } from "./storage";

const REDUCE_ATTR = ATTR.reduce;

type Listener = () => void;
const listeners = new Set<Listener>();
let query: MediaQueryList | undefined;
let observer: MutationObserver | undefined;
let last: boolean | undefined;

function compute(): boolean {
  return Boolean(query?.matches) || document.documentElement.hasAttribute(REDUCE_ATTR);
}

function notify(): void {
  const now = compute();
  if (now === last) return;
  last = now;
  listeners.forEach((cb) => cb());
}

/** Lazy, so importing this module never touches window (SSR-safe). */
function ensure(): void {
  if (query) return;
  query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [REDUCE_ATTR] });
  last = compute();
}

export const motion = {
  /** True when the OS asks for reduced motion OR the site override is on. */
  reduced(): boolean {
    ensure();
    return compute();
  },

  /** Subscribe to changes of `reduced()`. Returns an unsubscribe function. */
  subscribe(cb: Listener): () => void {
    ensure();
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  /** Site-level override (the "reduce motion" checkbox). Persists. */
  setOverride(on: boolean): void {
    document.documentElement.toggleAttribute(REDUCE_ATTR, on);
    storage.set(STORE.reduce, on ? "1" : "");
  },

  /** Duration multiplier applied to every transition, from --fx-speed. */
  speed(): number {
    const v = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fx-speed"));
    return Number.isFinite(v) && v > 0 ? v : SPEED_DEFAULT;
  },

  setSpeed(v: number): void {
    const s = clampSpeed(v);
    document.documentElement.style.setProperty("--fx-speed", String(s));
    storage.set(STORE.speed, String(s));
  },

  /** Route transition style currently on <html>. */
  routeEffect(): RouteEffect {
    const v = document.documentElement.getAttribute(ATTR.routeEffect);
    return isRouteEffect(v) ? v : DEFAULT_ROUTE_EFFECT;
  },

  setRouteEffect(effect: RouteEffect): void {
    document.documentElement.setAttribute(ATTR.routeEffect, effect);
    storage.set(STORE.routeEffect, effect);
  },
};
