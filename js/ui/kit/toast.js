// Based on teff (MIT, thinking.tools) / oat (MIT, Kailash Nadh) @ 2dbb44f. See THIRD_PARTY.md.
/** @module ui/kit/toast — popover toasts. showToast(message, icon) is the frozen app API (icon may be an SVG string). */
const containers = {};
const DEFAULTS = { placement: 'bottom-left', duration: 8500 };

function container(placement) {
  if (!containers[placement]) {
    const el = document.createElement('div');
    el.className = 'cv-toast-container';
    el.setAttribute('popover', 'manual');
    el.setAttribute('data-placement', placement);
    document.body.appendChild(el);
    containers[placement] = el;
  }
  return containers[placement];
}

function remove(el, box) {
  if (el.hasAttribute('data-exiting')) return;
  el.setAttribute('data-exiting', '');
  const done = () => {
    el.remove();
    if (!box.children.length) box.hidePopover();
  };
  el.addEventListener('transitionend', done, { once: true });
  // transitionend may never fire (reduced motion, hidden tab) → timed fallback.
  const t = getComputedStyle(el).getPropertyValue('--transition').trim();
  setTimeout(done, t.endsWith('ms') ? parseFloat(t) : parseFloat(t) * 1000 || 300);
}

function show(el, { placement, duration } = DEFAULTS) {
  const box = container(placement);
  el.classList.add('cv-toast');
  let timer;
  const arm = () => { if (duration > 0) timer = setTimeout(() => remove(el, box), duration); };
  el.onmouseenter = () => clearTimeout(timer);
  el.onmouseleave = arm;
  el.querySelector('[data-close]')?.addEventListener('click', () => remove(el, box));
  el.setAttribute('data-entering', '');
  box.appendChild(el);
  if (box.matches(':popover-open')) box.hidePopover(); // re-open lifts it above a dialog opened since (else the backdrop blurs it)
  box.showPopover();
  // Double rAF: styles must compute once before the enter transition starts.
  requestAnimationFrame(() => requestAnimationFrame(() => el.removeAttribute('data-entering')));
  arm();
  return el;
}

/** Text toast. options: { variant: 'info|success|warning|danger', placement, duration }. */
export function toast(message, title, options = {}) {
  const { variant = 'info', ...rest } = options;
  const el = document.createElement('output');
  el.setAttribute('data-variant', variant);
  if (title) {
    const h = document.createElement('h6');
    h.className = 'cv-toast-title';
    h.textContent = title;
    el.appendChild(h);
  }
  const msg = document.createElement('div');
  msg.className = 'cv-toast-message';
  msg.textContent = message;
  el.appendChild(msg);
  return show(el, { ...DEFAULTS, ...rest });
}

/** Frozen app API: message + leading icon (SVG string or plain glyph) + dismiss button. */
export function showToast(message, icon = '✨') {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('output');
  el.className = 'cv-flex cv-items-center cv-gap-3';
  const ic = document.createElement('span');
  if (typeof icon === 'string' && icon.startsWith('<svg')) ic.innerHTML = icon;
  else ic.textContent = icon;
  const msg = document.createElement('span');
  msg.className = 'cv-grow';
  msg.textContent = message;
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('data-close', '');
  close.setAttribute('aria-label', 'Dismiss notification');
  close.textContent = '×';
  el.append(ic, msg, close);
  return show(el);
}

/** Removes all toasts (optionally one placement). */
export function toastClear(placement) {
  const boxes = placement ? [containers[placement]] : Object.values(containers);
  boxes.filter(Boolean).forEach((c) => { c.innerHTML = ''; c.hidePopover(); });
}
