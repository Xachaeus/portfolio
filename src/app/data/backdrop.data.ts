/**
 * Settings for the animated page background: an Intel i386 chip that is only visible
 * where a drifting aurora passes over it. Change the numbers here to change the look.
 */
export const BACKDROP_SETTINGS = {
  /** Overall aurora strength */
  strength: 1,
  /** Overall animation speed */
  speed: 1,

  // --- What shows ---
  /** How much of the chip shows where there is no aurora (0 to 1) */
  bleedThrough: 0.1,
  /** How solid the chip gets where the aurora is brightest (0 to 1) */
  peakOpacity: 0.59,
  /** Aurora fainter than this is dropped */
  cutoff: 0.04,
  /** How gradually the aurora's folds fade out at their edges */
  edgeSoftness: 0.36,
  /** How much of its own light the aurora adds on top of the chip */
  auroraLight: 0.21,

  // --- Where it shows ---
  /** Aurora in the diagonal between the bright corners (0 to 1) */
  middle: 0.33,
  middleWidth: 1,
  /** Aurora in the corners (0 to 1) */
  corners: 1,
  cornerSize: 1,
  /** Spreads the aurora evenly over the whole page (0 to 1) */
  evenSpread: 0,
  /** How much the background darkens behind text on the left (0 to 1) */
  textDimming: 0.4,

  // --- Aurora shape and motion ---
  foldSize: 1,
  foldWidth: 1.2,
  swirl: 2.8,
  stretch: 1.7,
  filaments: 2.25,
  roughness: 0.5,
  /** How fast the folds travel */
  drift: 1,
  /** How fast the folds change shape */
  churn: 2.3,

  // --- Chip ---
  zoom: 1,
  /** Which part of the chip shows when it is wider than the screen (0 = left, 1 = right) */
  position: 0.7,
  brightness: 1,
  /** Brightness of the empty silicon between the circuits */
  bareSilicon: 0.3,
  wiring: 1,
  /** Shifts the colour towards green (-1) or cyan (1) */
  greenToCyan: 0,
};
