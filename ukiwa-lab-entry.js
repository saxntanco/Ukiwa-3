(() => {
  'use strict';

  const HOLD_MS = 1500;
  const brand = document.querySelector('.brand');
  if (!brand) return;

  let holdTimer = null;
  let consumed = false;
  let pointerDown = false;

  brand.style.webkitUserSelect = 'none';
  brand.style.userSelect = 'none';
  brand.style.webkitTouchCallout = 'none';

  function cancelHold() {
    pointerDown = false;
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  }

  function openLab() {
    if (!pointerDown) return;
    consumed = true;
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }

    try {
      if (navigator.vibrate) navigator.vibrate([45, 35, 70]);
    } catch (_) {}

    location.href = 'ukiwa-lab.html';
  }

  brand.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    pointerDown = true;
    consumed = false;
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = setTimeout(openLab, HOLD_MS);
  }, { passive: true });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => {
    brand.addEventListener(type, cancelHold, { passive: true });
  });

  brand.addEventListener('click', (event) => {
    if (!consumed) return;
    event.preventDefault();
    event.stopPropagation();
    consumed = false;
  }, true);

  brand.addEventListener('contextmenu', (event) => {
    if (pointerDown || holdTimer) event.preventDefault();
  });
})();
