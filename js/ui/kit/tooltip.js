// Based on teff (MIT, thinking.tools) / oat (MIT, Kailash Nadh) @ 2dbb44f. See THIRD_PARTY.md.
/** @module ui/kit/tooltip — tooltips via [data-tooltip] shown in one top-layer popover (never clipped); title attrs are converted. */
let observer = null;
let tip = null;
let timer = 0;
let current = null;
const GAP = 8;
const DELAY = 600;

function getTip() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.id = 'cvTooltip';
  tip.setAttribute('popover', 'manual');
  tip.setAttribute('role', 'tooltip');
  document.body.append(tip);
  return tip;
}

function hide() {
  clearTimeout(timer);
  current = null;
  if (tip?.matches(':popover-open')) tip.hidePopover();
}

function place(el) {
  const t = getTip();
  t.textContent = el.getAttribute('data-tooltip');
  t.showPopover();
  const r = el.getBoundingClientRect();
  const w = t.offsetWidth;
  const h = t.offsetHeight;
  let side = el.getAttribute('data-tooltip-placement') || 'top';
  const fits = { top: r.top >= h + GAP, bottom: innerHeight - r.bottom >= h + GAP, left: r.left >= w + GAP, right: innerWidth - r.right >= w + GAP };
  if (!fits[side]) side = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[side] ?? 'top';
  const midX = r.left + r.width / 2 - w / 2;
  const midY = r.top + r.height / 2 - h / 2;
  const pos = { top: [midX, r.top - h - GAP], bottom: [midX, r.bottom + GAP], left: [r.left - w - GAP, midY], right: [r.right + GAP, midY] }[side];
  const x = Math.min(Math.max(pos[0], 4), innerWidth - w - 4);
  const y = Math.min(Math.max(pos[1], 4), innerHeight - h - 4);
  t.style.setProperty('--cv-x', `${Math.round(x)}px`);
  t.style.setProperty('--cv-y', `${Math.round(y)}px`);
}

function schedule(el, delay) {
  hide();
  current = el;
  timer = setTimeout(() => { if (current === el && el.isConnected) place(el); }, delay);
}

function bindOnce() {
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest?.('[data-tooltip]');
    if (el && el !== current) schedule(el, DELAY);
    else if (!el) hide();
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.('[data-tooltip]');
    if (el?.matches(':focus-visible')) schedule(el, DELAY);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('keydown', hide, true);
  document.addEventListener('scroll', hide, true);
}

function apply(el) {
  const t = el.getAttribute?.('title');
  if (!t) return;
  el.setAttribute('data-tooltip', t);
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', t);
  el.removeAttribute('title');
}

/** Converts [title] under root and keeps watching new nodes (once). Placement: data-tooltip-placement="bottom|left|right". */
export function initTooltips(root = document) {
  root.querySelectorAll('[title]').forEach(apply);
  if (!tip) { getTip(); bindOnce(); }
  if (observer || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver((muts) => {
    for (const m of muts) {
      apply(m.target);
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        apply(n);
        n.querySelectorAll('[title]').forEach(apply);
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
}

/** Updates a tooltip label (and the accessible name when it mirrored the old label). */
export function setTooltipLabel(el, label) {
  if (!el) return;
  el.setAttribute('data-tooltip', label);
  el.setAttribute('aria-label', label);
  el.removeAttribute('title');
}
