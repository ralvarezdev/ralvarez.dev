/**
 * Renders command output into pane 0's log.
 *
 * Takes the OutputLine descriptions that commands.ts returns and builds DOM
 * from them with textContent only (no innerHTML), so nothing a visitor types
 * can become markup.
 */

import type { LinkItem, OutputLine } from "./core";

export interface Terminal {
  print(lines: readonly OutputLine[]): void;
  clear(): void;
}

function anchor(item: LinkItem): HTMLAnchorElement {
  const a = document.createElement("a");
  a.className = "fx-link";
  a.href = item.href;
  a.textContent = item.text;
  if (item.external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

function lineElement(line: OutputLine): HTMLElement {
  const el = document.createElement("div");
  switch (line.kind) {
    case "echo":
      el.className = "line echo";
      el.textContent = line.text;
      break;
    case "row": {
      el.className = "line o";
      const k = document.createElement("span");
      const v = document.createElement("span");
      k.textContent = line.key;
      v.textContent = line.value;
      el.append(k, v);
      break;
    }
    case "text":
      el.className = `line${line.tone ? ` ${line.tone}` : ""}`;
      el.textContent = line.text;
      break;
    case "para": {
      el.className = "line";
      const p = document.createElement("p");
      p.textContent = line.text;
      el.append(p);
      break;
    }
    case "links":
      el.className = "line links";
      line.items.forEach((item) => el.append(anchor(item)));
      break;
  }
  return el;
}

/** `log` receives output; `scroller` is scrolled to the bottom after each print. */
export function createTerminal(log: HTMLElement, scroller: HTMLElement): Terminal {
  return {
    print(lines): void {
      if (!lines.length) return;
      log.append(...lines.map(lineElement));
      scroller.scrollTop = scroller.scrollHeight;
    },
    clear(): void {
      log.replaceChildren();
    },
  };
}
