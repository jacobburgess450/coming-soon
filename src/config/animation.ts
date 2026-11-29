/**
 * Animation settings — every duration and curve on the site lives here.
 *
 * Durations are in seconds (Motion's unit). Navigation transitions should stay
 * within roughly 0.3–0.7s (SPEC.md Section 15). The vinyl sequence may run
 * longer but must always be skippable.
 *
 * When a visitor has "reduce motion" turned on, components replace movement
 * with a short fade of `reducedMotion.fadeDuration`, or no animation at all.
 */

export const easing = {
  /** Natural deceleration, like an object coming to rest. */
  settle: [0.22, 1, 0.36, 1] as const,
  /** Gentle start and finish, for camera-style moves. */
  camera: [0.65, 0, 0.35, 1] as const,
  /** Plain fade. */
  fade: [0.4, 0, 0.2, 1] as const,
};

export const durations = {
  /** Initial page load: gentle fade into the room / page. */
  pageEnter: 0.5,
  /** Hover highlight on interactive objects and links. */
  hover: 0.2,
  /** Hover label appearing beside an object (Phase 2). */
  hoverLabel: 0.18,
  /** Camera-style zoom toward a selected object (Phase 2). */
  objectZoom: 0.6,
  /** Return from a section back into the room (Phase 2). */
  returnToRoom: 0.5,
  /** Carousel slide between albums (Phase 3). */
  carouselSlide: 0.45,
  /** Gatefold sleeve opening (Phase 3). */
  gatefoldOpen: 0.7,
  /** Record sliding out of the sleeve (Phase 3). */
  vinylSlideOut: 0.6,
  /** Record moving onto the turntable (Phase 3). */
  vinylToTurntable: 0.8,
  /** Tonearm swinging into position (Phase 3). */
  tonearmMove: 0.6,
};

export const intensity = {
  /** Distance (px) content rises while fading in. 0 disables the rise. */
  pageEnterRise: 8,
  /** Brightness multiplier on hovered objects (1 = none). Phase 2. */
  hoverBrightness: 1.06,
  /** How far the camera zooms toward a selected object. Phase 2. */
  objectZoomScale: 1.8,
  /** Turntable speed in seconds per revolution (33⅓ rpm ≈ 1.8s). Phase 3. */
  platterSecondsPerRevolution: 1.8,
};

export const reducedMotion = {
  /** Fade used in place of movement when reduced motion is requested. */
  fadeDuration: 0.15,
};

export const animation = { easing, durations, intensity, reducedMotion };
export default animation;
