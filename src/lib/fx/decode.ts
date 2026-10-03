/**
 * Text that resolves from noise, left to right.
 *
 * Used for the name in the home's headline. The real text stays the element's
 * accessible name throughout (aria-label), so a screen reader never meets the
 * scramble, and the final frame is always exactly the original text.
 */

import { hash } from './math';
import { motion } from './motion';

const NOISE = '█▓▒░#%&@$+=<>/\\|{}[]0123456789';

export interface DecodeOptions {
  /** Time (ms, before the speed multiplier) for the last character to lock. */
  duration?: number;
  /** Characters still scrambling behind the locked part. */
  band?: number;
}

export function decodeText(el: HTMLElement, opts: DecodeOptions = {}): Promise<void> {
  const text = el.textContent ?? '';
  if (!text || motion.reduced()) return Promise.resolve();
  const { duration = 900, band = 5 } = opts;
  const total = duration * motion.speed();
  const chars = [...text];

  const hadLabel = el.hasAttribute('aria-label');
  if (!hadLabel) el.setAttribute('aria-label', text);

  return new Promise((resolve) => {
    const t0 = performance.now();
    const frame = (now: number): void => {
      const p = Math.min(1, (now - t0) / total);
      const locked = Math.floor(p * (chars.length + band));
      const tick = Math.floor((now - t0) / 40);
      el.textContent = chars
        .map((ch, i) => {
          if (ch === ' ' || i < locked - band) return ch;
          if (i >= locked) return ' ';
          return NOISE[Math.floor(hash(i, tick) * NOISE.length)]!;
        })
        .join('');
      if (p < 1) {
        requestAnimationFrame(frame);
        return;
      }
      el.textContent = text;
      if (!hadLabel) el.removeAttribute('aria-label');
      resolve();
    };
    requestAnimationFrame(frame);
  });
}
