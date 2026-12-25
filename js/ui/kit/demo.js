/** @module ui/kit/demo — wiring for kit.html (showcase only). */
import { initTooltips, showToast, openModal } from './index.js';

initTooltips();
document.getElementById('kitThemeBtn')?.addEventListener('click', () => {
  const root = document.documentElement;
  root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});
document.getElementById('kitToastBtn')?.addEventListener('click', () => showToast('Item saved'));
document.getElementById('kitModalBtn')?.addEventListener('click', () => openModal('kitModal'));
