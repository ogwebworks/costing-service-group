// Site-wide motion system. Loaded once per page from the Base layout.
//
// Hooks (all optional, all respect prefers-reduced-motion):
//   data-reveal="lines" | "stretch"   split into masked lines that slide up; "stretch" also
//                                      animates the font's width axis from condensed to wide.
//   data-reveal-on="intro"            play the reveal when the intro finishes instead of on scroll.
//   data-fade                         fade + rise when scrolled into view (data-fade-delay="ms").
//   data-zoom="1.25"                  child img/video settles from that scale to 1 while scrolling.
//   data-open                         the element opens from a small centred frame to full size.
//   data-speed="0.15"                 parallax drift (fraction of viewport height).
//   data-draw                         adds .is-drawn when in view (CSS draws the line).
//   data-count="8000" data-suffix="+" number counts up when in view.
//   data-magnetic                     element leans towards the pointer.
//   data-cursor="View"                custom cursor shows a label over this element.
//   data-header-theme="dark"          header switches to light text while this section is under it.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

declare global {
  interface Window { __lenis?: Lenis; __csgMotion?: boolean; __csgIntroDone?: boolean }
}

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export { gsap, ScrollTrigger, SplitText };

/**
 * Resolves once fonts are ready (or after 1.2 s). Sections set up their ScrollTriggers in a
 * `ready.then()` callback; because component scripts run before the Base layout's script,
 * they are created top to bottom before the generic hooks, which keeps pin spacing right.
 */
export const ready: Promise<void> = Promise.race([
  (document.fonts?.ready ?? Promise.resolve()).then(() => undefined),
  new Promise<void>((r) => setTimeout(r, 1200)),
]);

/** Desktop layouts that pin sections; below this everything scrolls normally. */
export const PIN_QUERY = '(min-width: 768px) and (min-height: 560px)';

/** Resolves when the intro has finished (or immediately when there is none). */
export const introDone = (): Promise<void> =>
  window.__csgIntroDone ? Promise.resolve() : new Promise((r) => document.addEventListener('csg:intro-done', () => r(), { once: true }));

function smoothScroll() {
  if (reduce) return;
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = a?.getAttribute('href');
    if (!a || !id || id.length < 2) return;
    const target = document.querySelector<HTMLElement>(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -72, duration: 1.4 });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

function reveals() {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    if (reduce) { el.classList.add('is-split'); return; }
    // Split only when the element comes near the screen: less work while the page loads.
    if (el.dataset.revealOn === 'intro') { reveal(el); return; }
    ScrollTrigger.create({ trigger: el, start: 'top 115%', once: true, onEnter: () => reveal(el) });
  });
}

function reveal(el: HTMLElement) {
    const stretch = el.dataset.reveal === 'stretch';
    const onIntro = el.dataset.revealOn === 'intro';
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        el.classList.add('is-split');
        const vars: gsap.TweenVars = {
          yPercent: 115,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.085,
          ...(stretch ? { '--wdth': 66 } : {}),
        };
        if (onIntro) {
          const tween = gsap.from(self.lines, { ...vars, paused: true });
          introDone().then(() => tween.play());
          return tween;
        }
        return gsap.from(self.lines, { ...vars, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      },
    });
}

function fades() {
  const els = gsap.utils.toArray<HTMLElement>('[data-fade]');
  if (reduce) { els.forEach((el) => el.classList.add('is-in')); return; }
  ScrollTrigger.batch(els, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => batch.forEach((el, i) => {
      const d = Number((el as HTMLElement).dataset.fadeDelay || 0) + i * 70;
      setTimeout(() => el.classList.add('is-in'), d);
    }),
  });
}

function zooms() {
  if (reduce) return;
  gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((box) => {
    const media = box.querySelector('img, video');
    if (!media) return;
    gsap.fromTo(media, { scale: Number(box.dataset.zoom || 1.25) }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom 35%', scrub: true },
    });
  });
  gsap.utils.toArray<HTMLElement>('[data-open]').forEach((box) => {
    gsap.fromTo(box, { clipPath: 'inset(16% 24% 16% 24%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: box, start: 'top 92%', end: 'top 12%', scrub: true },
    });
  });
}

/** data-reveal-img: the frame wipes up from the bottom and the photo settles from a zoom (once).
 *  data-scale-in: the element grows from a smaller card to full size as it scrolls in. */
function imageReveals() {
  if (reduce) return;
  gsap.utils.toArray<HTMLElement>('[data-reveal-img]').forEach((box) => {
    const media = box.querySelector('img, video');
    gsap.set(box, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.create({
      trigger: box, start: 'top 88%', once: true,
      onEnter: () => {
        gsap.to(box, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
        if (media) gsap.fromTo(media, { scale: 1.35 }, { scale: 1, duration: 2, ease: 'expo.out' });
      },
    });
  });
  gsap.utils.toArray<HTMLElement>('[data-scale-in]').forEach((el) => {
    gsap.fromTo(el, { scale: Number(el.dataset.scaleIn || 0.86), borderRadius: 48 }, {
      scale: 1, borderRadius: 20, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: true },
    });
  });
}

function parallax() {
  if (reduce) return;
  gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
    const amount = Number(el.dataset.speed) * window.innerHeight;
    gsap.fromTo(el, { y: -amount / 2 }, {
      y: amount / 2, ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function draws() {
  const els = gsap.utils.toArray<HTMLElement>('[data-draw]');
  if (reduce) { els.forEach((el) => el.classList.add('is-drawn')); return; }
  ScrollTrigger.batch(els, { start: 'top 88%', once: true, onEnter: (b) => b.forEach((el) => el.classList.add('is-drawn')) });
}

function counters() {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const fmt = (v: number) => Math.round(v).toLocaleString('en-US') + suffix;
    if (reduce) { el.textContent = fmt(target); return; }
    const obj = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'expo.out',
      onUpdate: () => { el.textContent = fmt(obj.v); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

function magnetic() {
  if (reduce || !finePointer) return;
  gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.38);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
    });
  });
}

function cursor() {
  if (reduce || !finePointer) return;
  const c = document.querySelector<HTMLElement>('.cursor');
  if (!c) return;
  document.documentElement.classList.add('has-cursor');
  const cross = c.querySelector<HTMLElement>('.cursor__cross')!;
  const xy = c.querySelector<HTMLElement>('.cursor__xy')!;
  const follow = c.querySelector<HTMLElement>('.cursor__follow')!;
  const label = c.querySelector<HTMLElement>('.cursor__label')!;
  let x = -100, y = -100, fx = -100, fy = -100;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    cross.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    xy.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    xy.textContent = `${Math.round(x + scrollX)}, ${Math.round(y + scrollY)}`;
    c.style.opacity = '1';
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { c.style.opacity = '0'; });
  gsap.ticker.add(() => {
    fx += (x - fx) * 0.2; fy += (y - fy) * 0.2;
    follow.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-cursor], a, button, summary, [role="button"], label');
    c.classList.toggle('is-label', !!t?.dataset.cursor);
    c.classList.toggle('is-link', !!t && !t.dataset.cursor);
    label.textContent = t?.dataset.cursor || '';
  });
}

function header() {
  const h = document.querySelector<HTMLElement>('.site-header');
  if (!h) return;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      h.classList.toggle('is-scrolled', y > 24);
      if (y > 240 && self.direction === 1) h.classList.add('is-hidden');
      else if (self.direction === -1) h.classList.remove('is-hidden');
    },
  });
}

/** Header turns light while a dark section is under it. Created after the sections' pins. */
function headerTheme() {
  const h = document.querySelector<HTMLElement>('.site-header');
  if (!h) return;
  const darks: ScrollTrigger[] = [];
  const sync = () => h.classList.toggle('is-on-dark', darks.some((t) => t.isActive));
  gsap.utils.toArray<HTMLElement>('[data-header-theme="dark"]').forEach((sec) => {
    darks.push(ScrollTrigger.create({ trigger: sec, start: 'top 40px', end: 'bottom 40px', onToggle: sync }));
  });
  ScrollTrigger.addEventListener('refresh', sync);
  sync();
}

function finishIntro() {
  window.__csgIntroDone = true;
  document.dispatchEvent(new CustomEvent('csg:intro-done'));
}

async function intro() {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.intro');
  if (!root.classList.contains('intro-pending') || !el || reduce) {
    root.classList.remove('intro-pending');
    finishIntro();
    return;
  }
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 600))]);
  const count = el.querySelector<HTMLElement>('.intro__count')!;
  const obj = { v: 0 };
  const tl = gsap.timeline({
    onComplete: () => {
      root.classList.remove('intro-pending');
      try { sessionStorage.setItem('csg-intro', '1'); } catch { /* private mode */ }
    },
  });
  tl.to(el.querySelectorAll('.intro__line--t, .intro__line--b'), { scaleX: 1, duration: 0.8, ease: 'expo.inOut' })
    .to(el.querySelectorAll('.intro__line--l, .intro__line--r'), { scaleY: 1, duration: 0.8, ease: 'expo.inOut' }, 0.1)
    .from(el.querySelectorAll('.intro__corner'), { opacity: 0, duration: 0.4 }, 0.3)
    .to(obj, { v: 100, duration: 1, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(obj.v)).padStart(3, '0'); } }, 0)
    .to(el.querySelector('.intro__mark'), { autoAlpha: 0, y: -16, duration: 0.3, ease: 'power2.in' }, '>-0.05')
    .add(finishIntro, '<0.1')
    .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'expo.inOut' }, '<');
}

export function initMotion() {
  if (window.__csgMotion) return;
  window.__csgMotion = true;
  smoothScroll();
  cursor();
  header();
  magnetic();
  intro();
  ready.then(() => {
    reveals();
    fades();
    zooms();
    imageReveals();
    parallax();
    draws();
    counters();
    headerTheme();
    ScrollTrigger.refresh();
  });
  // (ScrollTrigger already refreshes on window load by itself.)
}
