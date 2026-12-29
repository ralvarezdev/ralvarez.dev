/**
 * Orbit controls for a `Camera` (projection.ts): drag to rotate with inertia,
 * wheel and two-finger pinch to zoom within limits, arrow keys to rotate,
 * `+`/`-` to zoom, `0` or double-click to reset.
 *
 * It knows nothing about any scene. Hand it the element that receives input
 * and the camera to drive; call `update(dt)` every frame (or from a small pump
 * while the scene is a still frame) and `apply()` writes the result to the
 * camera.
 *
 * The file is split in two on purpose. The top half is pure arithmetic with no
 * DOM: clamping, exponential inertia, shortest-way-round angles, wheel and
 * pinch to distance. Those are the parts worth testing and they can be run
 * without a browser. The bottom half is the thin layer that turns pointer,
 * wheel and key events into calls on them.
 *
 * Conventions: yaw increasing swings the front of the scene to the right (drag
 * right, yaw up); pitch increasing raises the camera (drag down, pitch up).
 * Yaw is free; pitch and distance are clamped.
 */

import { clamp, damp } from "./math";
import type { Camera } from "./projection";

/* pure part */

export interface OrbitView {
  yaw: number;
  pitch: number;
  dist: number;
}

export interface OrbitLimits {
  minPitch: number;
  maxPitch: number;
  minDist: number;
  maxDist: number;
}

/** Everything that moves: the view, its velocities and the distance being eased toward. */
export interface OrbitState extends OrbitView {
  /** rad/s */
  vYaw: number;
  vPitch: number;
  /** Where `dist` is easing to. Wheel, pinch and keys set this, not `dist`. */
  distTarget: number;
}

export interface OrbitTuning {
  /** rad per px of drag */
  dragYaw: number;
  dragPitch: number;
  /** 1/s. Velocity falls by e^(-decay * dt) after release. */
  inertiaDecay: number;
  /** Speeds below this snap to zero, so the loop can go idle. */
  stopBelow: number;
  /** Cap on rotation speed (rad/s): a key held down or a flick cannot run away. */
  maxSpeed: number;
  /** A pause longer than this (ms) between the last move and release means no inertia. */
  holdMs: number;
  /** rad/s added per arrow key press. */
  keyYaw: number;
  keyPitch: number;
  /** Zoom factor per `+` / `-` press. */
  keyZoom: number;
  /** Per px of wheel delta (log distance). Trackpad pinch arrives as ctrl+wheel and is boosted. */
  wheelZoom: number;
  pinchWheelBoost: number;
  /** 1/s: how quickly `dist` eases to its target, and the reset eases to home. */
  zoomEase: number;
  resetEase: number;
  /** Movement (px) under which a press-and-release counts as a tap. */
  tapSlop: number;
}

export const DEFAULT_TUNING: OrbitTuning = {
  dragYaw: 0.006,
  dragPitch: 0.005,
  inertiaDecay: 3.2,
  stopBelow: 1e-3,
  maxSpeed: 3,
  holdMs: 90,
  keyYaw: 1.1,
  keyPitch: 0.8,
  keyZoom: 1.15,
  wheelZoom: 0.0015,
  pinchWheelBoost: 6,
  zoomEase: 9,
  resetEase: 6,
  tapSlop: 6,
};

const TAU = Math.PI * 2;

/** Wraps an angle into [-PI, PI]. */
export const wrapAngle = (a: number): number => a - TAU * Math.round(a / TAU);

/** The signed angle to add to `from` to reach `to` the short way round. */
export const shortestAngle = (from: number, to: number): number => wrapAngle(to - from);

export const clampPitch = (pitch: number, lim: OrbitLimits): number => clamp(pitch, lim.minPitch, lim.maxPitch);
export const clampDist = (dist: number, lim: OrbitLimits): number => clamp(dist, lim.minDist, lim.maxDist);

/**
 * Advances yaw and pitch by their velocities for `dt` seconds and decays the
 * velocities. Exact for exponential decay: the distance covered is the integral
 * v0 * (1 - e^(-k dt)) / k, so the result does not depend on the frame rate
 * (one 100 ms step and ten 10 ms steps agree). Mutates `s`.
 */
export function integrateInertia(
  s: OrbitState,
  dt: number,
  tuning: Pick<OrbitTuning, "inertiaDecay" | "stopBelow">,
): void {
  if (dt <= 0) return;
  const k = tuning.inertiaDecay;
  const keep = Math.exp(-k * dt);
  const travel = (1 - keep) / k;
  s.yaw += s.vYaw * travel;
  s.pitch += s.vPitch * travel;
  s.vYaw *= keep;
  s.vPitch *= keep;
  if (Math.abs(s.vYaw) < tuning.stopBelow) s.vYaw = 0;
  if (Math.abs(s.vPitch) < tuning.stopBelow) s.vPitch = 0;
}

/**
 * Keeps pitch and distance inside the limits. A velocity pushing into a pitch
 * limit is cancelled so it does not sit there fighting the clamp. Mutates `s`.
 */
export function clampState(s: OrbitState, lim: OrbitLimits): void {
  const p = clampPitch(s.pitch, lim);
  if (p !== s.pitch) {
    if ((p === lim.minPitch && s.vPitch < 0) || (p === lim.maxPitch && s.vPitch > 0)) s.vPitch = 0;
    s.pitch = p;
  }
  s.dist = clampDist(s.dist, lim);
  s.distTarget = clampDist(s.distTarget, lim);
}

/** A new velocity sample blended into the old one, capped. `delta` is the angle moved in `dtSec`. */
export function blendVelocity(prev: number, delta: number, dtSec: number, maxSpeed: number, mix = 0.4): number {
  const instant = delta / Math.max(dtSec, 0.004);
  return clamp(prev * (1 - mix) + instant * mix, -maxSpeed, maxSpeed);
}

/** Adds a key impulse to a velocity, capped so holding a key cannot run away. */
export const addImpulse = (v: number, impulse: number, maxSpeed: number): number =>
  clamp(v + impulse, -maxSpeed, maxSpeed);

/** Wheel delta in pixels whatever the device reports (lines and pages are converted). */
export function wheelPixels(deltaY: number, deltaMode: number, pageHeight: number): number {
  return deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * pageHeight : deltaY;
}

/**
 * Scroll down (positive delta) moves away, scroll up comes closer. Exponential, so it
 * never crosses zero; the exponent is capped so one absurd delta cannot underflow to 0 or overflow.
 */
export const distFromWheel = (dist: number, deltaPx: number, sensitivity: number): number =>
  dist * Math.exp(clamp(deltaPx * sensitivity, -4, 4));

/** Fingers moving apart (span grows) bring the camera closer. */
export const distFromPinch = (startDist: number, startSpan: number, span: number): number =>
  startSpan > 0 && span > 0 ? startDist * (startSpan / span) : startDist;

/** Eases a distance toward a target in log space, so a zoom feels the same near and far. */
export const easeDist = (dist: number, target: number, k: number, dt: number): number =>
  Math.exp(damp(Math.log(dist), Math.log(target), k, dt));

/* controller */

export interface SwayOptions {
  /** Peak swing either side of the resting yaw, rad. */
  amplitude: number;
  /** Phase speed, rad/s. */
  rate: number;
  /** Seconds without input before swaying starts. */
  idleAfter: number;
  /** 1/s: how quickly the sway follows its target. */
  ease?: number;
}

export interface OrbitOptions {
  limits: OrbitLimits;
  /** The view reset returns to. Default: the camera as it is when the controller is created. */
  home?: OrbitView;
  tuning?: Partial<OrbitTuning>;
  /** A slow pendulum around wherever the user left the view, while idle. */
  sway?: SwayOptions;
  /**
   * 'always' captures every wheel event over the element. 'focused' only zooms while the
   * element has focus or ctrl/cmd is held (trackpad pinch), so scrolling the page past the
   * element still works.
   */
  wheel?: "always" | "focused";
  /** CSS touch-action for the element. 'none' gives full control; 'pan-y' lets a vertical swipe scroll the page. */
  touchAction?: string;
  /** Called whenever input changed the state: wake a loop that is asleep. */
  onChange?(): void;
  /** Mouse moved over the element with no button down. Coordinates are CSS px from the element's top-left. */
  onHover?(x: number, y: number): void;
  onHoverEnd?(): void;
  /** Press and release without dragging (also fires for touch). */
  onTap?(x: number, y: number, e: PointerEvent): void;
}

export interface Orbit {
  readonly state: Readonly<OrbitState>;
  /** The yaw the camera is actually at: resting yaw plus sway. */
  readonly yaw: number;
  readonly dragging: boolean;
  /** Advance by `dt` seconds. Returns true while it still needs frames (moving, easing, resetting, swaying). */
  update(dt: number, opts?: { sway?: boolean }): boolean;
  /** Write the current view to the camera. */
  apply(): void;
  /** Ease back to the home view, the short way round. */
  reset(): void;
  /** Smoothly ease the camera to a preset or partial view the short way round. */
  goTo(view: Partial<OrbitView>): void;
  /** Forget the sway so a replay from t = 0 starts it again. Does not touch the user's view. */
  rewindIdle(): void;
  destroy(): void;
}

interface Pointer {
  x: number;
  y: number;
}

export function createOrbit(el: HTMLElement, camera: Camera, opts: OrbitOptions): Orbit {
  const tuning: OrbitTuning = { ...DEFAULT_TUNING, ...opts.tuning };
  const limits = opts.limits;
  const home: OrbitView = opts.home ?? { yaw: camera.yaw, pitch: camera.pitch, dist: camera.dist };
  const s: OrbitState = {
    yaw: camera.yaw,
    pitch: camera.pitch,
    dist: camera.dist,
    vYaw: 0,
    vPitch: 0,
    distTarget: camera.dist,
  };
  clampState(s, limits);

  const pointers = new Map<number, Pointer>();
  let dragging = false;
  let resetting = false;
  let moved = 0;
  let pinched = false;
  let pinchSpan = 0;
  let pinchDist = 0;
  let lastMoveT = 0;
  let clock = 0;
  let lastInputAt = Number.NEGATIVE_INFINITY;
  let sway = 0;
  let phase = 0;
  let targetView: OrbitView = { ...home };

  const touch = (): void => {
    lastInputAt = clock;
    resetting = false;
  };
  const changed = (): void => opts.onChange?.();
  const local = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = el.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const span = (): number => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const previousTouchAction = el.style.touchAction;
  el.style.touchAction = opts.touchAction ?? "none";
  const ac = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
    o: AddEventListenerOptions = {},
  ): void => el.addEventListener(type, fn, { ...o, signal: ac.signal });

  on("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* a synthetic or already-released pointer: dragging still works without capture */
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.pointerType === "mouse") opts.onHoverEnd?.(); // a drag is not a hover
    touch();
    if (pointers.size === 1) {
      moved = 0;
      pinched = false;
      dragging = true;
      s.vYaw = s.vPitch = 0;
      lastMoveT = e.timeStamp;
    } else if (pointers.size === 2) {
      pinched = true;
      s.vYaw = s.vPitch = 0;
      pinchSpan = span();
      pinchDist = s.distTarget;
    }
    changed();
  });

  on("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) {
      if (e.pointerType === "mouse" && e.buttons === 0) opts.onHover?.(...local(e));
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    touch();
    if (pointers.size >= 2) {
      s.distTarget = clampDist(distFromPinch(pinchDist, pinchSpan, span()), limits);
      changed();
      return;
    }
    const dtSec = (e.timeStamp - lastMoveT) / 1000;
    lastMoveT = e.timeStamp;
    const dYaw = dx * tuning.dragYaw;
    const dPitch = dy * tuning.dragPitch;
    s.yaw += dYaw;
    s.pitch += dPitch;
    s.vYaw = blendVelocity(s.vYaw, dYaw, dtSec, tuning.maxSpeed);
    s.vPitch = blendVelocity(s.vPitch, dPitch, dtSec, tuning.maxSpeed);
    clampState(s, limits);
    changed();
  });

  const release = (e: PointerEvent): void => {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size === 0) {
      dragging = false;
      // No inertia after a pinch, or after holding still before letting go.
      if (pinched || e.type === "pointercancel" || e.timeStamp - lastMoveT > tuning.holdMs) s.vYaw = s.vPitch = 0;
      if (e.type === "pointerup" && !pinched && moved < tuning.tapSlop) opts.onTap?.(...local(e), e);
    } else {
      // One finger of a pinch lifted: the other carries on as a drag, from rest.
      s.vYaw = s.vPitch = 0;
      lastMoveT = e.timeStamp;
    }
    touch();
    changed();
  };
  on("pointerup", release);
  on("pointercancel", release);
  on("pointerleave", (e) => {
    if (e.pointerType === "mouse") opts.onHoverEnd?.();
  });

  on(
    "wheel",
    (e) => {
      const zoomGesture = e.ctrlKey || e.metaKey; // trackpad pinch arrives as ctrl+wheel
      if (opts.wheel === "focused" && !zoomGesture && !el.contains(document.activeElement)) return;
      e.preventDefault();
      touch();
      const px = wheelPixels(e.deltaY, e.deltaMode, el.clientHeight || 800);
      s.distTarget = clampDist(
        distFromWheel(s.distTarget, px, tuning.wheelZoom * (e.ctrlKey ? tuning.pinchWheelBoost : 1)),
        limits,
      );
      changed();
    },
    { passive: false },
  );

  const goTo = (view: Partial<OrbitView>): void => {
    targetView = {
      yaw: view.yaw ?? home.yaw,
      pitch: clampPitch(view.pitch ?? home.pitch, limits),
      dist: clampDist(view.dist ?? home.dist, limits),
    };
    // Normalise first so the way back is the short way, not several turns.
    s.yaw = targetView.yaw + shortestAngle(targetView.yaw, s.yaw);
    s.vYaw = s.vPitch = 0;
    s.distTarget = targetView.dist;
    resetting = true;
    lastInputAt = Number.NEGATIVE_INFINITY;
    changed();
  };
  const reset = (): void => goTo(home);
  on("dblclick", reset);

  on("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const m = tuning.maxSpeed;
    switch (e.key) {
      case "ArrowLeft":
        s.vYaw = addImpulse(s.vYaw, -tuning.keyYaw, m);
        break;
      case "ArrowRight":
        s.vYaw = addImpulse(s.vYaw, tuning.keyYaw, m);
        break;
      case "ArrowUp":
        s.vPitch = addImpulse(s.vPitch, -tuning.keyPitch, m);
        break;
      case "ArrowDown":
        s.vPitch = addImpulse(s.vPitch, tuning.keyPitch, m);
        break;
      case "+":
      case "=":
        s.distTarget = clampDist(s.distTarget / tuning.keyZoom, limits);
        break;
      case "-":
      case "_":
        s.distTarget = clampDist(s.distTarget * tuning.keyZoom, limits);
        break;
      case "0":
      case "Home":
        e.preventDefault();
        reset();
        return;
      default:
        return;
    }
    e.preventDefault();
    touch();
    changed();
  });

  const swayCfg = opts.sway;

  function update(dt: number, flags: { sway?: boolean } = {}): boolean {
    clock += dt;
    const settled = (): boolean =>
      s.vYaw === 0 && s.vPitch === 0 && Math.abs(Math.log(s.dist / s.distTarget)) < 1e-3 && !dragging;

    if (resetting) {
      s.yaw = damp(s.yaw, targetView.yaw, tuning.resetEase, dt);
      s.pitch = damp(s.pitch, targetView.pitch, tuning.resetEase, dt);
      s.dist = easeDist(s.dist, s.distTarget, tuning.resetEase, dt);
      sway = damp(sway, 0, tuning.resetEase, dt);
      phase = 0;
      const gap =
        Math.abs(s.yaw - targetView.yaw) +
        Math.abs(s.pitch - targetView.pitch) +
        Math.abs(Math.log(s.dist / s.distTarget)) +
        Math.abs(sway);
      if (gap < 2e-3) {
        s.yaw = targetView.yaw;
        s.pitch = targetView.pitch;
        s.dist = s.distTarget;
        sway = 0;
        resetting = false;
      }
      return resetting;
    }

    if (!dragging) integrateInertia(s, dt, tuning);
    clampState(s, limits);
    s.dist = easeDist(s.dist, s.distTarget, tuning.zoomEase, dt);
    if (Math.abs(Math.log(s.dist / s.distTarget)) < 1e-3) s.dist = s.distTarget;

    let swaying = false;
    if (swayCfg && flags.sway !== false && !dragging && clock - lastInputAt > swayCfg.idleAfter) {
      phase += dt * swayCfg.rate;
      sway = damp(sway, swayCfg.amplitude * Math.sin(phase), swayCfg.ease ?? 2, dt);
      swaying = true;
    }
    return swaying || !settled();
  }

  return {
    state: s,
    get yaw() {
      return s.yaw + sway;
    },
    get dragging() {
      return dragging;
    },
    update,
    apply(): void {
      camera.yaw = s.yaw + sway;
      camera.pitch = s.pitch;
      camera.dist = s.dist;
    },
    reset,
    goTo,
    rewindIdle(): void {
      sway = 0;
      phase = 0;
      clock = 0;
      lastInputAt = Number.NEGATIVE_INFINITY;
    },
    destroy(): void {
      ac.abort();
      for (const id of pointers.keys()) {
        try {
          el.releasePointerCapture(id);
        } catch {
          /* already released */
        }
      }
      pointers.clear();
      el.style.touchAction = previousTouchAction;
    },
  };
}
