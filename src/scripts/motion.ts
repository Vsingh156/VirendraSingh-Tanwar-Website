// Site-wide motion: smooth scrolling, loader, text reveals, scroll-linked effects,
// smooth accordions and a custom cursor. Everything is skipped for reduced motion.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion, focusTarget } from './a11y';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = prefersReducedMotion();
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'expo.out';

/* ---------- text splitting (keeps inner elements such as <em>) ---------- */
function split(el: HTMLElement, mode: 'words' | 'chars') {
  // already split in the HTML (e.g. the footer's giant name): animate the existing pieces
  if (el.dataset.splitDone) return [...el.querySelectorAll<HTMLElement>('.si')];
  el.dataset.splitDone = '1';
  // Screen readers get the sentence once, from a hidden copy; the animated pieces are hidden from them.
  const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const pieces: HTMLElement[] = [];
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'sw';
          w.setAttribute('aria-hidden', 'true');
          if (mode === 'chars') {
            [...part].forEach((c) => {
              const m = document.createElement('span');
              m.className = 'sc';
              const i = document.createElement('span');
              i.className = 'si';
              i.textContent = c;
              m.append(i);
              w.append(m);
              pieces.push(i);
            });
          } else {
            const i = document.createElement('span');
            i.className = 'si';
            i.textContent = part;
            w.append(i);
            pieces.push(i);
          }
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child as HTMLElement).matches('svg, .ill')) {
        walk(child);
      }
    });
  };
  walk(el);
  if (!el.closest('[aria-hidden="true"]')) {
    const copy = document.createElement('span');
    copy.className = 'sr-only';
    copy.textContent = text;
    el.prepend(copy);
  }
  return pieces;
}

function showAll() {
  root.classList.add('motion-ready');
}

if (reduce) {
  showAll();
} else {
  root.classList.add('motion');

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  (window as any).__lenis = lenis;
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target as any, { offset: -70, duration: 1.4 });
      // keep keyboard focus in step with the scroll (skip link, "See my work", contents links)
      if (target instanceof HTMLElement) focusTarget(target);
      if (id !== '#top') history.replaceState(null, '', id);
    }),
  );

  /* ---------- loader (first visit in a session) ---------- */
  const loader = document.getElementById('loader');
  let introDelay = 0.1;
  let seen = false;
  try { seen = sessionStorage.getItem('vs-intro') === '1'; sessionStorage.setItem('vs-intro', '1'); } catch {}
  if (loader && !seen) {
    introDelay = 1.45;
    lenis.stop();
    const tl = gsap.timeline({ onComplete: () => { loader.remove(); lenis.start(); } });
    tl.to('#loader .bar i', { scaleX: 1, duration: 1.0, ease: 'power3.inOut' })
      .to('#loader .count', { textContent: 100, duration: 1.0, snap: { textContent: 1 }, ease: 'power3.inOut' }, 0)
      .to('#loader .bar', { opacity: 0, duration: .2 })
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.05');
  } else {
    loader?.remove();
  }

  /* ---------- hero name: letters rise one by one ---------- */
  document.querySelectorAll<HTMLElement>('[data-split="chars"]').forEach((el) => {
    const chars = split(el, 'chars');
    const inHero = !!el.closest('.hero');
    gsap.set(chars, { yPercent: 115, rotate: 6 });
    const anim = { yPercent: 0, rotate: 0, duration: 1.3, ease: EASE, stagger: 0.035 };
    if (inHero) gsap.to(chars, { ...anim, delay: introDelay });
    else gsap.to(chars, { ...anim, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- headings: words lift in with a soft blur ---------- */
  document.querySelectorAll<HTMLElement>('[data-split="words"]').forEach((el) => {
    const words = split(el, 'words');
    gsap.set(words, { yPercent: 60, opacity: 0, filter: 'blur(8px)' });
    gsap.to(words, {
      yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: EASE, stagger: 0.06,
      delay: el.closest('.hero') ? introDelay + 0.35 : 0,
      scrollTrigger: el.closest('.hero') ? undefined : { trigger: el, start: 'top 85%' },
    });
  });

  /* ---------- big statements: words light up as you scroll ---------- */
  document.querySelectorAll<HTMLElement>('[data-scrub]').forEach((el) => {
    const words = split(el, 'words');
    // fully lit a little below the middle of the screen, so it is readable where people read it
    gsap.fromTo(words, { opacity: 0.2 }, {
      opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 },
    });
  });

  /* ---------- generic reveals, batched so siblings stagger ---------- */
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.fromTo(els, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: EASE, stagger: 0.08, overwrite: true }),
  });

  /* ---------- lines draw across ---------- */
  gsap.utils.toArray<HTMLElement>('[data-line]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', duration: 1.4, ease: EASE, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  /* ---------- words slide in from the sides, tied to scroll ---------- */
  gsap.utils.toArray<HTMLElement>('[data-slide]').forEach((el) => {
    const from = el.dataset.slide === 'left' ? -28 : 28;
    gsap.fromTo(el, { xPercent: from, opacity: 0.15 }, {
      xPercent: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.8 },
    });
  });

  /* ---------- parallax ---------- */
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax || '0.2');
    gsap.to(el, { yPercent: -100 * speed, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- hero content drifts and fades as you leave ---------- */
  const heroInner = document.querySelector('.hero-inner');
  if (heroInner) {
    gsap.to(heroInner, { yPercent: -6, opacity: 0.75, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- hero portrait follows the mouse in 3D ---------- */
  const stage = document.querySelector<HTMLElement>('.p-stage');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (stage && hero) {
    gsap.from(stage, { yPercent: 12, opacity: 0, duration: 1.6, ease: EASE, delay: introDelay + 0.2 });
    if (finePointer) {
      const rotY = gsap.quickTo(stage, 'rotationY', { duration: 1.1, ease: 'power3.out' });
      const rotX = gsap.quickTo(stage, 'rotationX', { duration: 1.1, ease: 'power3.out' });
      const movX = gsap.quickTo(stage, 'x', { duration: 1.2, ease: 'power3.out' });
      const movY = gsap.quickTo(stage, 'y', { duration: 1.2, ease: 'power3.out' });
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5;
        rotY(nx * 22); rotX(-ny * 14); movX(nx * 40); movY(ny * 24);
      });
      hero.addEventListener('mouseleave', () => { rotY(0); rotX(0); movX(0); movY(0); });
    }
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer) {
    document.querySelectorAll<HTMLElement>('.btn, [data-magnetic]').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- custom cursor ---------- */
  if (finePointer) {
    const cur = document.createElement('div');
    cur.className = 'cursor';
    cur.innerHTML = '<span class="ring"></span><span class="dot"></span><span class="label"></span>';
    document.body.append(cur);
    root.classList.add('has-cursor');
    const ring = cur.querySelector<HTMLElement>('.ring')!;
    const dot = cur.querySelector<HTMLElement>('.dot')!;
    const label = cur.querySelector<HTMLElement>('.label')!;
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    gsap.set(label, { xPercent: -50, yPercent: -50 });
    const lx = gsap.quickTo(label, 'x', { duration: 0.45, ease: 'power3.out' });
    const ly = gsap.quickTo(label, 'y', { duration: 0.45, ease: 'power3.out' });
    window.addEventListener('mousemove', (e) => {
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      rx(e.clientX); ry(e.clientY); lx(e.clientX); ly(e.clientY);
      cur.classList.add('on');
    });
    document.addEventListener('mouseleave', () => cur.classList.remove('on'));
    document.addEventListener('mouseover', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('a, button, summary, [data-cursor]');
      cur.classList.toggle('hover', !!t);
      label.textContent = t?.dataset.cursor ?? '';
      cur.classList.toggle('labelled', !!t?.dataset.cursor);
    });
  }

  /* ---------- marquee speeds up with scroll velocity ---------- */
  const tracks = gsap.utils.toArray<HTMLElement>('.track');
  tracks.forEach((track) => {
    const tween = gsap.to(track, { xPercent: -50, repeat: -1, duration: 40, ease: 'none' });
    let boost = 1;
    lenis.on('scroll', ({ velocity }: { velocity: number }) => { boost = Math.max(boost, 1 + Math.min(Math.abs(velocity) / 5, 5)); });
    gsap.ticker.add(() => {
      boost += (1 - boost) * 0.04;
      tween.timeScale(boost);
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  showAll();
}

/* ---------- smooth accordions (works with or without motion) ---------- */
document.querySelectorAll<HTMLDetailsElement>('details[data-accordion]').forEach((d) => {
  const summary = d.querySelector('summary')!;
  const body = d.querySelector<HTMLElement>('.acc-body')!;
  if (!body) return;
  summary.addEventListener('click', (e) => {
    e.preventDefault();
    if (reduce) { d.open = !d.open; return; }
    if (d.dataset.animating) return;
    d.dataset.animating = '1';
    if (!d.open) {
      d.open = true;
      const h = body.scrollHeight;
      gsap.fromTo(body, { height: 0, opacity: 0 }, { height: h, opacity: 1, duration: 0.7, ease: 'expo.out', onComplete: () => { gsap.set(body, { height: 'auto' }); delete d.dataset.animating; ScrollTrigger.refresh(); } });
      gsap.fromTo(body.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', delay: 0.08 });
    } else {
      gsap.to(body, { height: 0, opacity: 0, duration: 0.55, ease: 'expo.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height,opacity' }); delete d.dataset.animating; ScrollTrigger.refresh(); } });
    }
  });
});
