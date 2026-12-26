/**
 * Selection state for pane 2, over markup the page already rendered.
 *
 * The component renders every project and every detail panel from the
 * `projects` prop, so the content is real DOM with or without this script.
 * This adds the interaction: a selected row (j/k, click), an open row (Enter,
 * click) whose panel is shown, and the listbox ARIA that goes with it.
 *
 * Expected markup, all inside `root`:
 *   [data-tmux-list]            the listbox, containing [data-tmux-option] rows
 *   [data-tmux-panel]           one per project, in the same order
 *   [data-tmux-count]           where "2/3" is written
 */

export interface ProjectList {
  readonly index: number;
  readonly count: number;
  move(delta: number): void;
  jump(to: "first" | "last"): void;
  openSelected(): void;
  destroy(): void;
}

export interface ProjectListOptions {
  onPreview?: (slug: string | null) => void;
}

export function createProjectList(root: HTMLElement, opts: ProjectListOptions = {}): ProjectList {
  const list = root.querySelector<HTMLElement>("[data-tmux-list]");
  const options = [...root.querySelectorAll<HTMLElement>("[data-tmux-option]")];
  const panels = [...root.querySelectorAll<HTMLElement>("[data-tmux-panel]")];
  const counter = root.querySelector<HTMLElement>("[data-tmux-count]");
  const last = Math.max(0, options.length - 1);
  let selected = 0;
  let open = 0;

  const slugOf = (i: number): string | null =>
    options[i]?.dataset.slug ?? options[i]?.dataset.href?.split("/").filter(Boolean).pop() ?? null;

  options.forEach((li, i) => {
    li.id ||= `tmux-opt-${i}`;
  });

  function paint(pop: boolean): void {
    options.forEach((li, i) => {
      li.setAttribute("aria-selected", String(i === selected));
      li.classList.toggle("open", i === open);
      const caret = li.querySelector("[data-tmux-caret]");
      if (caret) caret.textContent = i === open ? "▾" : "▸";
    });
    list?.setAttribute("aria-activedescendant", options[selected]?.id ?? "");
    panels.forEach((p, i) => {
      p.hidden = i !== open;
      if (pop && i === open) {
        p.classList.remove("pop");
        void p.offsetWidth; // restart the animation
        p.classList.add("pop");
      }
    });
    if (counter) counter.textContent = `${selected + 1}/${options.length}`;
  }

  // A row that links to the project's own page (data-href, set when embedded)
  // navigates instead of opening a detail panel. The row is a plain option, not
  // a link: a link inside role=option is nested-interactive.
  const follow = (i: number): boolean => {
    const href = options[i]?.dataset.href;
    if (href) location.assign(href);
    return Boolean(href);
  };

  const clickHandlers = options.map((_, i) => (): void => {
    selected = i;
    if (follow(i)) return;
    open = i;
    paint(true);
    opts.onPreview?.(slugOf(i));
  });
  const enterHandlers = options.map((_, i) => (): void => {
    opts.onPreview?.(slugOf(i));
  });
  const onLeave = (): void => {
    opts.onPreview?.(null);
  };
  options.forEach((li, i) => {
    li.addEventListener("click", clickHandlers[i]!);
    li.addEventListener("pointerenter", enterHandlers[i]!);
  });
  list?.addEventListener("pointerleave", onLeave);
  paint(false);

  return {
    get index() {
      return selected;
    },
    get count() {
      return options.length;
    },
    move(delta): void {
      selected = Math.min(last, Math.max(0, selected + delta));
      paint(false);
      opts.onPreview?.(slugOf(selected));
    },
    jump(to): void {
      selected = to === "first" ? 0 : last;
      paint(false);
      opts.onPreview?.(slugOf(selected));
    },
    openSelected(): void {
      if (follow(selected)) return;
      open = selected;
      paint(true);
      opts.onPreview?.(slugOf(selected));
    },
    destroy(): void {
      options.forEach((li, i) => {
        li.removeEventListener("click", clickHandlers[i]!);
        li.removeEventListener("pointerenter", enterHandlers[i]!);
      });
      list?.removeEventListener("pointerleave", onLeave);
    },
  };
}
