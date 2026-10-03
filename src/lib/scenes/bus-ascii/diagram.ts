/* ═══ the drawing ═══════════════════════════════════════════════════════════
 *
 * Built into a character grid, never hand-typed. Hand-aligned box diagrams rot
 * the moment a label changes length, and a drawing that is one column off is
 * worse than no drawing at all. Every cell here has a row, a column and a
 * semantic role; the HTML is emitted by walking runs of equal role, so colour
 * can never disagree with geometry, and the flow paths below can be expressed in
 * exactly the coordinates the glyphs were drawn at.
 *
 * This function is pure — no DOM, no globals. That is what lets
 * scripts/verify-ascii-arch.mjs print the grid headlessly and check the
 * alignment for real instead of assuming it.
 */

/** What a cell is, which decides its colour (see the k-* classes in BusScene). */
export type Kind = 'dim' | 'in' | 'core' | 'core2' | 'nats' | 'out' | 'wire' | 'bnd' | 'port';
/** [row, column] of a character cell. */
export type Point = [number, number];

export interface DiagramLine {
  text: string;
  html: string;
}

export interface Diagram {
  lines: DiagramLine[];
  /** Every inbound protocol to every interface, as the cells a packet crosses. */
  journeys: Point[][];
  busPath: Point[];
  W: number;
  H: number;
}

export function buildDiagram(): Diagram {
  /* ── geometry ───────────────────────────────────────────────────────────
   * One row per band, one column per character cell. Every number below is
   * meaningless without the row name next to it, so they are named.
   *
   *   col  2      18 20    22                     65 67    69      85
   *        ├───────┤  ┆                        ┆  ┤───────┤
   *      inbound  spine  application boundary  spine  outbound
   */
  const IN_C = 2,   IN_W = 17;        // inbound adapters,  cols 2..18
  const SPINE_L = 20;                 // convergence spine
  const BND_C = 22,  BND_W = 44;      // application boundary, cols 22..65
  const SPINE_R = 67;                 // fan-out spine
  const OUT_C = 69,  OUT_W = 17;      // outbound adapters, cols 69..85
  const W = 86, H = 11;

  const bL = BND_C,             bR = BND_C + BND_W - 1;   // 22, 65
  const contentL = BND_C + 2;            // 24, the left edge of the core

  const AD1_C = contentL,        AD_W = 13;               // 24..36
  const DOM_C = AD1_C + AD_W + 1, DOM_W = 12;             // 38..49
  const AD2_C = DOM_C + DOM_W + 1;                        // 51..63
  const tap1 = AD1_C + 6,         tap2 = AD2_C + 6;       // bus taps, 30 and 57

  const R_HDR = 0;      // column headings
  const R_PORT = 1;     // port captions, above the boundary
  const R_TOP = 2;      // top borders
  const R_A = 3;        // OPC UA / MCP
  const R_MID = 4;      // inbound separator, core box tops
  const R_MAIN = 5;     // Modbus / REST — the pipe lane everything travels
  const R_LBL = 6;      // inbound separator, core box labels
  const R_C = 7;        // MQTT / gRPC, core box bottoms
  const R_BOT = 8;      // stack bottoms, verticals dropping to the bus
  const R_BUS = 9;      // the NATS bus
  const R_END = 10;     // boundary bottom

  const CH: string[][] = [];
  const KD: (Kind | null)[][] = [];
  for (let r = 0; r < H; r++) {
    CH.push(new Array(W).fill(' '));
    KD.push(new Array(W).fill(null));
  }
  // Refusing out-of-bounds is not defensive noise. It caught a real off-by-one
  // in the first draft of this file, where box walls were placed at c0+w
  // instead of c0+w-1 — a bug whose only symptom would have been a ragged right
  // edge that looks like a deliberate design choice.
  const set = (r: number, c: number, ch: string, k: Kind): void => {
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r >= H || c < 0 || c >= W) {
      throw new Error(`cell out of bounds: row ${r} col ${c}`);
    }
    CH[r][c] = ch; KD[r][c] = k;
  };
  const hline = (r: number, c0: number, c1: number, ch: string, k: Kind): void => { for (let c = c0; c <= c1; c++) set(r, c, ch, k); };
  const vline = (c: number, r0: number, r1: number, ch: string, k: Kind): void => { for (let r = r0; r <= r1; r++) set(r, c, ch, k); };
  const label = (r: number, c: number, s: string, k: Kind): number => {
    for (let i = 0; i < s.length; i++) set(r, c + i, s[i], k);
    return c + s.length;
  };

  /* ── the two adapter stacks ───────────────────────────────────────────
   * Drawn by a loop because they are the same shape, and a loop cannot get one
   * of them out of step with the other. */
  const drawStack = (c0: number, w: number, names: string[], kind: Kind, wallCol: number): void => {
    const cR = c0 + w - 1;
    // top border, one separator between each pair of names, bottom border
    const borders = [R_TOP, R_A + 1, R_MAIN + 1, R_BOT];
    borders.forEach((r, i) => {
      const [l, g] = (i === 0 ? ['┌', '┐'] : i === borders.length - 1 ? ['└', '┘'] : ['├', '┤']) as [string, string];
      set(r, c0, l, kind);
      set(r, cR, g, kind);
      for (let c = c0 + 1; c < cR; c++) set(r, c, '─', kind);
    });
    [R_A, R_MAIN, R_C].forEach((r, i) => {
      label(r, c0 + 2, names[i], kind);
      // the wall the wire meets becomes a tee, so the junction reads as a
      // connection rather than as two lines that happen to touch
      set(r, wallCol, wallCol === c0 ? '┤' : '├', kind);
    });
  };
  drawStack(IN_C, IN_W, ['▸ OPC UA', '▸ Modbus', '▸ MQTT'], 'in', IN_C + IN_W - 1);
  drawStack(OUT_C, OUT_W, ['MCP', 'REST', 'gRPC'], 'out', OUT_C);

  /* ── the application boundary ──────────────────────────────────────────
   * Dashed on all four sides, and that is the one piece of the drawing doing
   * conceptual work rather than describing hardware. In hexagonal architecture
   * the hexagon is a logical boundary, not a deployable process, so it is drawn
   * as a broken line while everything inside it is solid. Drawn solid, it would
   * assert that the core is a box — the exact misreading the pattern exists to
   * prevent. */
  const dashedBox = (c0: number, c1: number, r0: number, r1: number, kind: Kind): void => {
    for (const [r, l, g] of [[r0, '┌', '┐'], [r1, '└', '┘']] as [number, string, string][]) {
      set(r, c0, l, kind); set(r, c1, g, kind);
      for (let c = c0 + 1; c < c1; c++) set(r, c, '┄', kind);
    }
    vline(c0, r0 + 1, r1 - 1, '┆', kind);
    vline(c1, r0 + 1, r1 - 1, '┆', kind);
  };
  dashedBox(bL, bR, R_TOP, R_END, 'bnd');

  label(R_HDR, IN_C, 'field bus', 'dim');
  label(R_HDR, bL, '⬡ application boundary · hexagonal', 'bnd');
  label(R_HDR, OUT_C, 'consumers', 'dim');
  // Captioned above the boundary rather than beside a row. Sitting them on the
  // OPC UA row implied the port was on that row; it is the one crossing, and
  // the arrow is there to say which.
  label(R_PORT, AD1_C + 1, 'inbound port ↓', 'port');
  label(R_PORT, AD2_C - 1, 'outbound port ↑', 'port');

  /* ── core: adapter → domain → adapter, hung off the NATS bus ───────────
   * The labels sit on their own row with empty rows above and below. That is not
   * styling, it is the reason the flow works at all: the packets travel the
   * main row, and because that row is empty inside every box, a packet crosses
   * the entire core without ever covering a single letter. */
  const solidBox = (c0: number, w: number, r0: number, r1: number, kind: Kind): void => {
    const cR = c0 + w - 1;
    for (const [r, l, g] of [[r0, '┌', '┐'], [r1, '└', '┘']] as [number, string, string][]) {
      set(r, c0, l, kind); set(r, cR, g, kind);
      for (let c = c0 + 1; c < cR; c++) set(r, c, '─', kind);
    }
    vline(c0, r0 + 1, r1 - 1, '│', kind);
    vline(cR, r0 + 1, r1 - 1, '│', kind);
  };
  solidBox(AD1_C, AD_W, R_MID, R_C, 'core');
  solidBox(DOM_C, DOM_W, R_MID, R_C, 'core');
  solidBox(AD2_C, AD_W, R_MID, R_C, 'core');

  // the pipe between the boxes, on the main row only
  set(R_MAIN, DOM_C - 1, '─', 'core2');
  set(R_MAIN, AD2_C - 1, '─', 'core2');

  const centre = (c0: number, w: number, s: string): number => label(R_LBL, c0 + Math.max(1, Math.floor((w - s.length) / 2)), s, 'core');
  centre(AD1_C, AD_W, 'ADAPTER');
  centre(DOM_C, DOM_W, 'DOMAIN');
  centre(AD2_C, AD_W, 'ADAPTER');

  // the bus: both adapters tap down into it, which is what a bus is for
  set(R_C, tap1, '┬', 'nats');
  set(R_C, tap2, '┬', 'nats');
  vline(tap1, R_C, R_BUS, '│', 'nats');
  vline(tap2, R_C, R_BUS, '│', 'nats');
  set(R_BUS, tap1, '└', 'nats');
  set(R_BUS, tap2, '┘', 'nats');
  hline(R_BUS, tap1 + 1, tap2 - 1, '─', 'nats');
  // The label goes on the row ABOVE the bus, inside the bracket the two adapters
  // hang from. It was originally on the bus line itself, which meant the bus
  // packets travelled straight over the word NATS — a packet obscuring the one
  // label that names the thesis's headline technology. The verifier catches
  // that class of bug as "a path cell sits on a letter"; it is worth the row.
  label(R_BUS - 1, Math.round((tap1 + tap2) / 2) - 2, 'NATS', 'nats');

  /* ── wiring ────────────────────────────────────────────────────────────
   * Each wire runs to a shared spine, so "three protocols, one port" is drawn
   * as a tee rather than asserted in a caption. */
  for (const r of [R_A, R_MAIN, R_C]) {
    hline(r, IN_C + IN_W, SPINE_L, '─', 'wire');
    // stops one short of OUT_C: the stack's own wall is already a tee, and
    // overwriting it with a plain rule is what turned the right-hand fan-out
    // into three lines that merely touch a box instead of three connections
    hline(r, SPINE_R, OUT_C - 1, '─', 'wire');
  }
  hline(R_MAIN, SPINE_L, bL, '─', 'wire');
  hline(R_MAIN, bR, SPINE_R, '─', 'wire');
  vline(SPINE_L, R_A, R_C, '│', 'wire');
  vline(SPINE_R, R_A, R_C, '│', 'wire');
  set(R_A, SPINE_L, '┐', 'wire');      // arrives from the left, turns down
  set(R_C, SPINE_L, '┘', 'wire');
  set(R_A, SPINE_R, '└', 'wire');      // arrives from the left, turns up
  set(R_C, SPINE_R, '┌', 'wire');

  // Crossings are painted LAST, after every rule that runs through them. They
  // were painted before the main-row horizontals in the first working version,
  // which quietly erased them: both spines rendered as a plain dash on the one
  // row that matters, so the convergence looked severed. No geometry check
  // catches that — the path was still contiguous. Only reading the glyphs did.
  set(R_MAIN, SPINE_L, '┼', 'wire');
  set(R_MAIN, SPINE_R, '┼', 'wire');

  // The boundary is crossed on exactly one row, and the crossing is a full
  // cross, so the port reads as a hole in the wall rather than a butt joint.
  // These are the two seams of the whole architecture and they are the only
  // glyphs in accent: everything else in the drawing is a component.
  set(R_MAIN, bL, '┼', 'port');
  set(R_MAIN, bR, '┼', 'port');

  /* ── flow paths ────────────────────────────────────────────────────────
   * Waypoints in the same coordinates as the glyphs. A journey is one inbound
   * protocol, across the core, out to one interface. All nine combinations are
   * drawn, because the convergence is the claim and only drawing every pairing
   * actually shows it. */
  const expand = (pts: Point[]): Point[] => {
    const out: Point[] = [[pts[0]![0], pts[0]![1]]];
    for (let i = 1; i < pts.length; i++) {
      const [pr, pc] = pts[i - 1]!;
      const [tr, tc] = pts[i]!;
      const dr = Math.sign(tr - pr);
      const dc = Math.sign(tc - pc);
      if (dr !== 0 && dc !== 0) throw new Error(`diagonal segment ${pr},${pc} -> ${tr},${tc}`);
      let r = pr, c = pc;
      while (r !== tr || c !== tc) { r += dr; c += dc; out.push([r, c]); }
    }
    return out;
  };
  const spineRows = [R_A, R_MAIN, R_C];
  const journeys: Point[][] = [];
  for (const a of spineRows) {
    for (const b of spineRows) {
      journeys.push(expand([
        [a, IN_C + IN_W - 1], a === R_MAIN ? null : [a, SPINE_L],
        [R_MAIN, SPINE_L], [R_MAIN, bL], [R_MAIN, bR], [R_MAIN, SPINE_R],
        b === R_MAIN ? null : [b, SPINE_R], [b, OUT_C],
      ].filter((p): p is Point => p !== null)));
    }
  }
  const busPath = expand([[R_BUS, tap1], [R_BUS, tap2]]);

  /* ── emit ──────────────────────────────────────────────────────────────
   * Runs of equal role share one span, so the DOM is a few dozen nodes instead
   * of one per cell, and a role can never be split across two elements. */
  const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const lines = CH.map((row, r) => {
    let html = '';
    let run = '';
    let role: Kind | null = null;
    for (let c = 0; c < W; c++) {
      if (KD[r][c] !== role) {
        if (run) html += role ? `<span class="k-${role}">${esc(run)}</span>` : esc(run);
        run = ''; role = KD[r][c];
      }
      run += row[c];
    }
    if (run) html += role ? `<span class="k-${role}">${esc(run)}</span>` : esc(run);
    return { text: row.join(''), html };
  });
  while (lines.length && !lines[lines.length - 1]!.text.trim()) lines.pop();

  return { lines, journeys, busPath, W, H };
}
