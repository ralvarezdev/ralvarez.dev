/**
 * Public surface of the fx kit. Scenes import from here, not from the files.
 *
 *   constants   storage keys, attribute names, speed bounds, RouteEffect
 *   storage     localStorage that never throws
 *   math        clamp, lerp, damp, hash, mulberry32, Vec3
 *   env         ?freeze and other URL verification aids
 *   motion      reduced-motion state and the --fx-speed multiplier
 *   palette     reading tokens for canvas, theme-change subscription
 *   loop        the animation loop and lifecycle, no canvas (createLoop)
 *   stage       a 2D canvas on top of the loop (createStage)
 *   projection  perspective camera for 3D scenes
 *   reveal      scan reveal and the section counter
 *   theme       view-transition helpers and the palette switch
 *   decode      text that resolves from noise
 *   boot        the typed boot sequence overlay
 */

export * from "./boot";
export * from "./constants";
export * from "./decode";
export * from "./env";
export * from "./loop";
export * from "./math";
export * from "./motion";
export * from "./palette";
export * from "./projection";
export * from "./reveal";
export * from "./solid3d";
export * from "./stage";
export * from "./storage";
export * from "./theme";
