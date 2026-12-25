// Based on teff (MIT, thinking.tools) / oat (MIT, Kailash Nadh) @ 2dbb44f. See THIRD_PARTY.md.
/** @module ui/kit/dropdown — <cv-dropdown>: popover menu, viewport-flip positioning, arrow-key nav.
 *  Markup: <cv-dropdown><button popovertarget="m">…</button><menu popover id="m"><button role="menuitem">…</button></menu></cv-dropdown>
 *  Top-layer popover escapes overflow containers; position goes through CSS vars (--cv-x/--cv-y). */
import { CvBase } from './base.js';

class CvDropdown extends CvBase {
  #menu;
  #trigger;
  #items = [];
  #place = () => {
    const GAP = parseFloat(getComputedStyle(this.#menu).getPropertyValue('--menu-gap')) || 0; // token in css/tokens.css
    const r = this.#trigger.getBoundingClientRect();
    const m = { width: this.#menu.offsetWidth, height: this.#menu.offsetHeight }; // layout size: the open animation scales the box, a rect would be smaller
    const flipY = r.bottom + m.height > window.innerHeight;
    const flipX = r.left + m.width > window.innerWidth;
    this.#menu.style.setProperty('--cv-y', `${flipY ? Math.max(0, r.top - m.height - GAP) : r.bottom + GAP}px`);
    this.#menu.style.setProperty('--cv-x', `${flipX ? Math.max(0, r.right - m.width) : r.left}px`);
  };

  init() {
    this.#menu = this.$('[popover]');
    this.#trigger = this.$('[popovertarget]');
    if (!this.#menu || !this.#trigger) return;
    this.#menu.addEventListener('toggle', this);
    this.#menu.addEventListener('keydown', this);
  }

  ontoggle(e) {
    if (e.newState === 'open') {
      this.#place();
      window.addEventListener('scroll', this.#place, true);
      window.addEventListener('resize', this.#place);
      this.#items = this.$$('[role="menuitem"]');
      (this.#items.find((i) => i.getAttribute('aria-current') === 'true') || this.#items[0])?.focus();
      this.#trigger.ariaExpanded = 'true';
    } else {
      this.cleanup();
      this.#items = [];
      this.#trigger.ariaExpanded = 'false';
      this.#trigger.focus();
    }
  }

  onkeydown(e) {
    if (e.key === 'Escape') { // close only the menu, never the dialog around it
      e.preventDefault();
      e.stopPropagation();
      this.#menu.hidePopover();
      return;
    }
    if (!e.target.matches('[role="menuitem"]')) return;
    this.#items = this.$$('[role="menuitem"]').filter((item) => !item.closest('[hidden]')); // folded groups are skipped
    const next = this.keyNav(e, this.#items.indexOf(e.target), this.#items.length, 'ArrowUp', 'ArrowDown', true);
    if (next >= 0) this.#items[next].focus();
  }

  cleanup() {
    window.removeEventListener('scroll', this.#place, true);
    window.removeEventListener('resize', this.#place);
  }
}

customElements.define('cv-dropdown', CvDropdown);
