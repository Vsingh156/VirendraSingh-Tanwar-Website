// Shared accessibility helpers.

/** True when the visitor's system asks for less motion, or they switched motion off on this site. */
export function prefersReducedMotion() {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('reduce-motion')
  );
}

/** Makes the page behind an open overlay (menu, video player) unreachable by keyboard and screen readers. */
export function setBackgroundInert(on: boolean, { header = false } = {}) {
  const sel = '.skip-link, main, .site-footer, [data-inert-with-overlay]' + (header ? ', .site-header' : '');
  document.querySelectorAll<HTMLElement>(sel).forEach((el) => el.toggleAttribute('inert', on));
}

/** Moves keyboard focus to an in-page target after a smooth scroll, so the next Tab continues from there. */
export function focusTarget(el: HTMLElement) {
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

function init() {
  const root = document.documentElement;

  // Esc dismisses pop-ups that appear on hover or focus (WCAG 1.4.13). They come back on the next move.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') root.classList.add('hover-dismissed');
  });
  const undismiss = () => root.classList.remove('hover-dismissed');
  document.addEventListener('pointermove', undismiss, { passive: true });
  document.addEventListener('focusin', undismiss);

  // Motion switch in the footer: stops smooth scrolling, the ticker and other animations.
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    const sync = () => {
      const off = root.classList.contains('reduce-motion');
      btn.setAttribute('aria-pressed', String(off));
      const state = btn.querySelector('[data-motion-state]');
      if (state) state.textContent = off ? 'off' : 'on';
    };
    sync();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      btn.hidden = true; // the system setting already turns motion off
      return;
    }
    btn.addEventListener('click', () => {
      const off = !root.classList.contains('reduce-motion');
      try { localStorage.setItem('vs-motion', off ? 'off' : 'on'); } catch {}
      // Reload so every script starts again in the chosen mode, keeping the reader's place.
      try { sessionStorage.setItem('vs-motion-y', String(window.scrollY)); } catch {}
      location.reload();
    });
  });
  try {
    const y = sessionStorage.getItem('vs-motion-y');
    if (y !== null) {
      sessionStorage.removeItem('vs-motion-y');
      window.addEventListener('load', () => {
        window.scrollTo(0, +y);
        document.querySelector<HTMLElement>('[data-motion-toggle]')?.focus({ preventScroll: true });
      });
    }
  } catch {}
}

init();
