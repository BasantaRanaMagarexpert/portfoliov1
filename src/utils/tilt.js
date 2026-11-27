import { prefersReducedMotion } from './helpers.js';

/**
 * Pointer handlers that add a spotlight and a 3D tilt to every `.fx` element
 * inside a window. They set CSS custom properties that the stylesheet reads.
 */
export const tiltMove = (event) => {
  if (prefersReducedMotion) return;
  const el = event.target.closest && event.target.closest('.fx');
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
  el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  el.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
  el.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
};

export const tiltOut = (event) => {
  const el = event.target.closest && event.target.closest('.fx');
  if (el && !el.contains(event.relatedTarget)) {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }
};
