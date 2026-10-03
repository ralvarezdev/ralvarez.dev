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

const REDUCE_ATTR = 'data-fx-reduce';
const STORE_REDUCE = 'fx-reduce';
const STORE_SPEED = 'fx-speed';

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
  query = matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', notify);
  observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [REDUCE_ATTR] });
  last = compute();
}

const safeStore = {
  get: (k: string): string | null => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string): void => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode: the setting simply does not persist */
    }
  },
};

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
    safeStore.set(STORE_REDUCE, on ? '1' : '');
  },

  /** Duration multiplier applied to every transition, from --fx-speed. */
  speed(): number {
    const v = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fx-speed'));
    return Number.isFinite(v) && v > 0 ? v : 1;
  },

  setSpeed(v: number): void {
    const s = Math.min(3, Math.max(0.25, v));
    document.documentElement.style.setProperty('--fx-speed', String(s));
    safeStore.set(STORE_SPEED, String(s));
  },
};
