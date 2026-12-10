/**
 * Verification aids read from the URL.
 *
 *   ?freeze=<seconds>   render ONE deterministic frame at that simulation time
 *                       and do not start the loop.
 *
 * Headless browsers do not tick requestAnimationFrame before a screenshot, so a
 * canvas scene cannot be captured by waiting. `freeze` is the same code path as
 * the reduced-motion still frame, which means a screenshot also proves that
 * path works.
 */

export function queryParams(): URLSearchParams {
  return new URLSearchParams(typeof location === "undefined" ? "" : location.search);
}

export function freezeParam(): number | null {
  const raw = queryParams().get("freeze");
  if (raw === null) return null;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? Math.max(0, n) : null;
}
