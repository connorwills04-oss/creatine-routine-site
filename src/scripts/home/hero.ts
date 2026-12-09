/**
 * Home hero: "the loop". CSS variables on [data-hero]:
 *   --a    the dot's angle on the 24 h dial (0deg = noon at the top, clockwise)
 *   --arc  length of the amber arc behind the dot, in degrees from the morning mark
 *   --nr   radius of the night disc that opens from the centre of the dial
 *   --tilt small sway for the jars (pointer on desktop)
 *   load:   the dot laps the dial once and settles on the morning mark (1.6s)
 *   scroll: hero pins; the dot travels morning -> night, then night opens out until the hero is fully night
 *   reduced motion: static at the morning mark, no pin, no lap
 */
import { gsap, ScrollTrigger, EASE, onMotionCleanup, prefersReducedMotion } from '../motion';

function lineClear(): Promise<void> {
  const busy = (window as unknown as { __pageLine?: { busy: boolean } }).__pageLine?.busy;
  if (!busy) return Promise.resolve();
  return new Promise((res) => {
    const done = () => { document.removeEventListener('line:revealing', done); res(); };
    document.addEventListener('line:revealing', done);
    window.setTimeout(done, 1500);
  });
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

async function initHero(): Promise<void> {
  await Promise.resolve(); // run after motion.ts initMotion() (which tears down earlier cleanups)
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero || hero.dataset.bound === '1') return;
  hero.dataset.bound = '1';

  const a0 = Number(hero.dataset.a0 ?? -75);
  const a1 = Number(hero.dataset.a1 ?? 135);
  const reduced = prefersReducedMotion();
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const st = { lap: reduced ? 0 : 1, p: 0, tilt: 0, tiltTarget: 0 };

  // radius that covers the whole hero from the dial centre
  let cover = 2000;
  const measure = () => {
    const dial = hero.querySelector<HTMLElement>('.hero__dial');
    if (!dial) return;
    const h = hero.getBoundingClientRect();
    const d = dial.getBoundingClientRect();
    const cx = d.left + d.width / 2 - h.left;
    const cy = d.top + d.height / 2 - h.top;
    cover = Math.hypot(Math.max(cx, h.width - cx), Math.max(cy, h.height - cy)) + 4;
  };

  const render = () => {
    const travel = smooth(clamp01(st.p / 0.7));
    const a = a0 - st.lap * 360 + (a1 - a0) * travel;
    const arc = Math.max(0, a - a0);
    const night = smooth(clamp01((st.p - 0.45) / 0.55));
    hero.style.setProperty('--a', a.toFixed(2) + 'deg');
    hero.style.setProperty('--arc', arc.toFixed(2));
    hero.style.setProperty('--nr', (night * cover).toFixed(1) + 'px');
    hero.style.setProperty('--tilt', st.tilt.toFixed(2) + 'deg');
    hero.classList.toggle('is-night', night > 0.3);
  };

  measure();
  render();

  let lap: gsap.core.Tween | null = null;
  if (!reduced) {
    lineClear().then(() => {
      if (!hero.isConnected || hero.dataset.bound !== '1') return;
      lap = gsap.to(st, { lap: 0, duration: 1.6, ease: EASE.wipe, delay: 0.15, onUpdate: render, onComplete: () => { lap = null; } });
    });
  }

  // desktop: the jars sway a little toward the pointer
  const tick = () => {
    const d = st.tiltTarget - st.tilt;
    if (Math.abs(d) > 0.01) { st.tilt += d * 0.08; render(); }
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    st.tiltTarget = ((e.clientX - r.left) / r.width - 0.5) * 30;
  };
  const onLeave = () => { st.tiltTarget = 0; };
  if (!reduced && fine) {
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    gsap.ticker.add(tick);
  }

  if (!reduced) {
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * 1.1),
      pin: true,
      refreshPriority: 1, // measured before the triggers below it, so their positions include the pin distance
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => { st.p = self.progress; render(); },
      onRefresh: (self) => { measure(); st.p = self.progress; render(); },
    });
  }
  const onResize = () => { measure(); render(); };
  window.addEventListener('resize', onResize);

  onMotionCleanup(() => {
    if (lap) { lap.kill(); lap = null; }
    gsap.ticker.remove(tick);
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', onResize);
    delete hero.dataset.bound;
  });
}

// Module executes once per document; page-load fires for every ClientRouter navigation.
document.addEventListener('astro:page-load', () => { void initHero(); });
