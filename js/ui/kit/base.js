// Based on teff (MIT, thinking.tools) / oat (MIT, Kailash Nadh) @ 2dbb44f. See THIRD_PARTY.md.
/** @module ui/kit/base — CvBase web-component lifecycle + dialog backdrop close. */

export class CvBase extends HTMLElement {
  #initialized = false;

  connectedCallback() {
    if (this.#initialized) return;
    this.#initialized = true;
    this.init();
  }

  disconnectedCallback() {
    this.cleanup();
  }

  /** Override: one-time setup. */
  init() {}

  /** Override: remove window/document listeners. Runs when the element leaves the DOM. */
  cleanup() {}

  /** Routes events to `on<type>` methods; pass `this` as the listener for automatic removal. */
  handleEvent(event) {
    this[`on${event.type}`]?.call(this, event);
  }

  /** Roving-focus helper: next index for prev/next keys (and Home/End), or -1. */
  keyNav(event, idx, len, prevKey, nextKey, homeEnd = false) {
    let next = -1;
    if (event.key === nextKey) next = (idx + 1) % len;
    else if (event.key === prevKey) next = (idx - 1 + len) % len;
    else if (homeEnd && event.key === 'Home') next = 0;
    else if (homeEnd && event.key === 'End') next = len - 1;
    if (next >= 0) event.preventDefault();
    return next;
  }

  emit(name, detail = null) {
    return this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, cancelable: true, detail }));
  }

  $(selector) {
    return this.querySelector(selector);
  }

  $$(selector) {
    return [...this.querySelectorAll(selector)];
  }

  uid() {
    return Math.random().toString(36).slice(2, 10);
  }
}

// Backdrop click closes a modal <dialog>; opt out with data-static. pointerdown (not click)
// so selecting text inside and releasing outside never closes it.
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    const d = e.target;
    if (!(d instanceof HTMLDialogElement) || !d.open || d.hasAttribute('data-static')) return;
    const r = d.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) {
      e.preventDefault();
      d.close();
    }
  }, { passive: false });

  // [data-dialog-close] closes its dialog.
  document.addEventListener('click', (e) => {
    e.target.closest?.('[data-dialog-close]')?.closest('dialog')?.close();
  });
}
