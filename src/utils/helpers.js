export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const rnd = (min, max) => min + Math.random() * (max - min);

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion:reduce)').matches;

/** 0xd6b36a -> '#d6b36a' */
export const cssColor = (hex) => '#' + hex.toString(16).padStart(6, '0');

/** 75 -> '01:15' */
export const formatClock = (seconds) =>
  String(Math.floor(seconds / 60)).padStart(2, '0') +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0');
