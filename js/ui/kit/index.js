// Based on teff (MIT, thinking.tools) / oat (MIT, Kailash Nadh) @ 2dbb44f. See THIRD_PARTY.md.
/** @module ui/kit — own UI behaviours on native APIs (<dialog>, popover, <details>). Import once; registers <cv-dropdown>, <cv-tabs>. */
import './base.js';
import './dropdown.js';
import './tabs.js';

export { toast, showToast, toastClear } from './toast.js';
export { initTooltips, setTooltipLabel } from './tooltip.js';

/** Opens a modal <dialog> (by element or id). */
export function openModal(target) {
  const d = typeof target === 'string' ? document.getElementById(target) : target;
  if (d && !d.open) d.showModal();
  return d;
}

/** Closes a <dialog> (by element or id). */
export function closeModal(target) {
  const d = typeof target === 'string' ? document.getElementById(target) : target;
  d?.close();
}

/** Call-site parity: <cv-dropdown> cleans up in disconnectedCallback, nothing to dispose. */
export function disposeDropdowns() {}
