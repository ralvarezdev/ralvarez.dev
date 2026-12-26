/**
 * The boot sequence: a few lines typed over a blank screen, then gone. Any key
 * or a click skips it. Reduced motion shows the lines at once and leaves
 * quickly. Used on the first visit of a session and by the console's `play boot`.
 */

import { motion } from "./motion";

/** The lines the sequence types, from the live palette and the site's pages. */
export function bootLines(
  themes: readonly { id: string; label: string }[],
  routes: readonly { label: string }[],
): string[] {
  const theme = themes.find((t) => t.id === document.documentElement.getAttribute("data-theme"))?.label ?? "unknown";
  return [
    "> ralvarez.dev",
    `> palette : ${theme}`,
    `> routes  : ${routes.map((r) => r.label).join(" · ")}`,
    "> console : press ` or Ctrl+K",
    "> ready",
  ];
}

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export function runBoot(lines: readonly string[]): Promise<void> {
  const scaled = (ms: number): number => ms * motion.speed();
  const el = document.createElement("div");
  el.className = "fxb";
  el.setAttribute("role", "presentation");
  const pre = document.createElement("pre");
  const skip = document.createElement("span");
  skip.className = "fxb-skip";
  skip.textContent = "any key to skip";
  el.append(pre, skip);
  document.body.append(el);

  let done = false;
  let leave: () => void = () => {};
  const finished = new Promise<void>((resolve) => {
    leave = (): void => {
      if (done) return;
      done = true;
      removeEventListener("keydown", leave);
      el.classList.add("out");
      setTimeout(() => {
        el.remove();
        resolve();
      }, scaled(200));
    };
  });
  addEventListener("keydown", leave);
  el.addEventListener("click", leave);

  void (async () => {
    if (motion.reduced()) {
      pre.textContent = lines.join("\n");
      await wait(scaled(350));
      leave();
      return;
    }
    for (let li = 0; li < lines.length && !done; li++) {
      const line = lines[li]!;
      for (let ci = 1; ci <= line.length && !done; ci++) {
        pre.textContent = `${lines.slice(0, li).join("\n")}${li ? "\n" : ""}${line.slice(0, ci)}`;
        await wait(scaled(5));
      }
      await wait(scaled(45));
    }
    await wait(scaled(120));
    leave();
  })();

  return finished;
}
