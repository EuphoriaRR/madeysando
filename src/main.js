import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { MENU, SPOTLIGHTS } from './menu.js';
import { horizontalLoop } from './horizontalLoop.js';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
// horizontalLoop references Draggable / InertiaPlugin as globals
window.Draggable = Draggable;
window.InertiaPlugin = InertiaPlugin;

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------ helpers */
const img = (n, size) => `/menu/${size}/${n}.webp`;

// Split a [data-words] element into masked word-spans for reveal.
function splitWords(el) {
  const text = el.textContent.trim();
  el.textContent = '';
  el.setAttribute('aria-label', text);
  const frag = document.createDocumentFragment();
  text.split(/\s+/).forEach((w, i) => {
    const word = document.createElement('span');
    word.className = 'word';
    word.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'word-inner';
    inner.textContent = w;
    word.appendChild(inner);
    frag.appendChild(word);
    if (i < text.split(/\s+/).length - 1) frag.appendChild(document.createTextNode(' '));
  });
  el.appendChild(frag);
  return el.querySelectorAll('.word-inner');
}

/* ------------------------------------------------------- build signatures */
// Horizontal "lateral pin" panels — one full-screen panel per signature sando,
// plus markers on the pinned progress indicator.
function buildSignatures() {
  const track = document.getElementById('sigTrack');
  const bar = document.getElementById('sigBar');
  document.getElementById('sigTotal').textContent = String(SPOTLIGHTS.length).padStart(2, '0');

  SPOTLIGHTS.forEach((id, idx) => {
    const m = MENU.find((x) => x.id === id);
    const label = String(idx + 1).padStart(2, '0');
    const panel = document.createElement('article');
    panel.className = 'sig-panel';
    panel.innerHTML = `
      <div class="sig-panel__media">
        <span class="sig-panel__tag">Signature ${label}</span>
        <img src="${img(m.id, 'large')}" alt="${m.name} sando — ${m.tagline}" loading="lazy" />
      </div>
      <div class="sig-panel__text">
        <span class="sig-panel__ghost">${label}</span>
        <div class="sig-panel__inner">
          <div class="sig-panel__num">No. ${String(m.id).padStart(2, '0')}</div>
          <div class="sig-panel__jp">${m.jp}</div>
          <h2 class="sig-panel__title h-lg">${m.name}</h2>
          <p class="sig-panel__desc lead">${m.note}</p>
          <div class="sig-panel__meta">
            <div><span class="label">The Fill</span><span class="val">${m.cut}</span></div>
            <div><span class="label">We pour</span><span class="val">${m.pair}</span></div>
            <div><span class="label">Price</span><span class="val">${m.price}</span></div>
          </div>
        </div>
      </div>`;
    track.appendChild(panel);

    // indicator marker
    const mark = document.createElement('span');
    mark.className = 'sig-indicator__mark';
    mark.dataset.idx = idx;
    mark.style.left = SPOTLIGHTS.length > 1 ? `${(idx / (SPOTLIGHTS.length - 1)) * 100}%` : '0%';
    bar.appendChild(mark);
  });
}

/* ------------------------------------------------------- build collection */
// One card per menu item. GSAP's horizontalLoop handles the seamless wrap,
// so no duplicate passes are needed (which would show repeated cards).
function buildCollection() {
  const cards = document.getElementById('cards');
  MENU.forEach((m) => {
    const li = document.createElement('li');
    li.dataset.id = m.id;
    li.dataset.name = m.name;
    li.dataset.jp = m.jp;
    li.dataset.price = m.price;
    li.innerHTML = `
      <div class="c-img"><img src="${img(m.id, 'medium')}" alt="${m.name} sando — ${m.tagline}" /></div>
      <span class="c-no">No. ${String(m.id).padStart(2, '0')}</span>`;
    cards.appendChild(li);
  });
}

/* ------------------------------------------------------------ preloader */
function runLoader() {
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loaderBar');
  const count = document.getElementById('loaderCount');

  return new Promise((resolve) => {
    if (prefersReduced) {
      gsap.set(bar, { scaleX: 1 });
      count.textContent = '100';
      gsap.to(loader, { autoAlpha: 0, duration: 0.4, onComplete: () => { loader.remove(); resolve(); } });
      return;
    }
    const obj = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(loader, {
          yPercent: -100, duration: 1.0, ease: 'power3.inOut',
          onComplete: () => { loader.remove(); resolve(); },
        });
      },
    });
    tl.to(obj, {
      v: 100, duration: 1.8, ease: 'power2.inOut',
      onUpdate: () => {
        const val = Math.round(obj.v);
        count.textContent = val;
        gsap.set(bar, { scaleX: val / 100 });
      },
    });
    tl.to({}, { duration: 0.25 });
  });
}

/* --------------------------------------------------------------- hero */
function initHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  // split hero headline words into masked spans
  document.querySelectorAll('#hero [data-words]').forEach(splitWords);

  // Disable Picture-in-Picture on hero video (Safari compatibility)
  const heroVideo = document.querySelector('.hero__video');
  if (heroVideo) {
    // Prevent PiP via JS API
    if ('pictureInPictureEnabled' in document) {
      heroVideo.disablePictureInPicture = true;
    }
    // Prevent context menu on video
    heroVideo.addEventListener('contextmenu', (e) => e.preventDefault());
    // Block any attempt to enter PiP
    heroVideo.addEventListener('enterpictureinpicture', (e) => {
      e.preventDefault();
      document.exitPictureInPicture?.().catch(() => {});
    });
  }
  const heroWords = document.querySelectorAll('#hero [data-words] .word-inner');
  const heroFades = document.querySelectorAll('#hero [data-fade]');

  gsap.set(heroWords, { yPercent: 115 });
  gsap.set(heroFades, { autoAlpha: 0, y: 24 });

  tl.to(heroWords, { yPercent: 0, duration: 1.1, stagger: 0.08 }, 0.1)
    .to(heroFades, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.5);

  // hero parallax + scale on scroll
  if (!prefersReduced) {
    gsap.to('#heroMedia img, #heroMedia video', {
      scale: 1.12, yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('#hero .hero__content', {
      yPercent: -18, autoAlpha: 0.2, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }
}

/* --------------------------------------- generic scroll reveals */
function initReveals() {
  // word-line reveals (headlines / statements)
  document.querySelectorAll('[data-words-lines]').forEach((el) => {
    const inners = splitWords(el);
    gsap.set(inners, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => gsap.to(inners, { yPercent: 0, duration: 1.0, ease: 'power3.out', stagger: 0.045 }),
    });
  });

  // simple fade-up (skip hero, handled separately)
  document.querySelectorAll('[data-fade]').forEach((el) => {
    if (el.closest('#hero')) return;
    gsap.set(el, { autoAlpha: 0, y: 28 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }),
    });
  });
}

/* ------------------------------ signatures: lateral pin horizontal scroll */
function initSignatures() {
  const section = document.getElementById('signatures');
  const track = document.getElementById('sigTrack');
  const panels = gsap.utils.toArray('.sig-panel');
  const fill = document.getElementById('sigFill');
  const marks = gsap.utils.toArray('.sig-indicator__mark');
  const curEl = document.getElementById('sigCurrent');
  const labelEl = document.getElementById('sigLabel');
  const indicator = document.getElementById('sigIndicator');
  const images = gsap.utils.toArray('.sig-panel__media img');
  if (!panels.length) return;

  const names = SPOTLIGHTS.map((id) => MENU.find((m) => m.id === id));
  const setActive = (i) => {
    const idx = gsap.utils.clamp(0, panels.length - 1, i);
    curEl.textContent = String(idx + 1).padStart(2, '0');
    labelEl.textContent = names[idx] ? `${names[idx].name} · ${names[idx].jp}` : '';
    marks.forEach((mk, mi) => mk.classList.toggle('is-active', mi === idx));
  };
  setActive(0);

  const mm = gsap.matchMedia();

  /* ---------- DESKTOP: pinned lateral (horizontal) scroll ---------------- */
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-lateral');
    gsap.set(images, { scale: 1.12 });

    const horizontal = gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${track.scrollWidth - window.innerWidth}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          gsap.set(fill, { scaleX: self.progress });
          setActive(Math.round(self.progress * (panels.length - 1)));
        },
      },
    });

    const parallax = images.map((im) =>
      gsap.fromTo(im, { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: im, containerAnimation: horizontal, start: 'left right', end: 'right left', scrub: true },
      })
    );

    return () => { // cleanup when leaving this breakpoint
      section.classList.remove('is-lateral');
      horizontal.scrollTrigger && horizontal.scrollTrigger.kill();
      horizontal.kill();
      parallax.forEach((p) => { p.scrollTrigger && p.scrollTrigger.kill(); p.kill(); });
      gsap.set([track, ...images], { clearProps: 'all' });
    };
  });

  /* ---------- MOBILE / reduced motion: vertical stack, reveal on scroll -- */
  mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
    section.classList.add('is-stacked');
    indicator.style.display = 'none';
    gsap.set(images, { scale: 1, clearProps: 'transform' });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const triggers = [];
    panels.forEach((p) => {
      const inner = p.querySelector('.sig-panel__inner');
      const media = p.querySelector('.sig-panel__media');
      if (reduced) return;
      gsap.set([media, inner], { autoAlpha: 0, y: 36 });
      triggers.push(ScrollTrigger.create({
        trigger: p, start: 'top 78%', once: true,
        onEnter: () => gsap.to([media, inner], { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }),
      }));
    });

    return () => {
      section.classList.remove('is-stacked');
      indicator.style.display = '';
      triggers.forEach((t) => t.kill());
      gsap.set(panels.flatMap((p) => [p.querySelector('.sig-panel__media'), p.querySelector('.sig-panel__inner')]), { clearProps: 'all' });
    };
  });
}

/* --------------------------------- infinite coverflow slider (GSAP horizontalLoop) */
// horizontalLoop gives correct, drift-free seamless positioning. On top of it we
// read each card's distance from the stage center every frame and apply scale /
// opacity / z-index — that produces the premium coverflow depth (big centered
// card, neighbours receding) with NO geometric stretch and NO flicker.
let collectionAutoplay = null;
function initCollection() {
  const slider = document.getElementById('slider');
  const cardsUl = document.getElementById('cards');
  const cardEls = gsap.utils.toArray('#cards li');
  if (!cardEls.length) return;

  const capNo = document.getElementById('capNo');
  const capName = document.getElementById('capName');
  const capJp = document.getElementById('capJp');
  const capPrice = document.getElementById('capPrice');
  const hint = document.getElementById('collectionHint');

  /* ---------- reduced motion: static responsive grid, no looping motion ---- */
  if (prefersReduced) {
    cardsUl.classList.add('is-static');
    slider.querySelector('.slider__nav')?.style.setProperty('display', 'none');
    const cap = document.getElementById('sliderCaption');
    if (cap) cap.style.display = 'none';
    if (hint) hint.style.display = 'none';
    cardEls.forEach((c) => {
      gsap.set(c, { autoAlpha: 0, y: 30 });
      ScrollTrigger.create({ trigger: c, start: 'top 92%', once: true,
        onEnter: () => gsap.to(c, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }) });
    });
    return;
  }

  // measure the real flex gap so the loop reserves the same space at the 12->1 seam
  const gapPx = parseFloat(getComputedStyle(cardsUl).columnGap) || 0;

  const loop = horizontalLoop(cardEls, {
    paused: true,
    draggable: true,
    center: true,   // align the focused card to the stage centre
    snap: 1,
    paddingRight: gapPx,   // keeps spacing consistent where the last card wraps to the first
  });

  // ---- coverflow layer: scale / fade / stack by distance from centre ----
  let currentEl = null;
  const setCaption = (el) => {
    if (!el || el === currentEl) return;
    currentEl = el;
    capNo.textContent = 'No. ' + String(el.dataset.id).padStart(2, '0');
    capName.textContent = el.dataset.name;
    capJp.textContent = el.dataset.jp;
    capPrice.textContent = el.dataset.price;
  };

  const applyCoverflow = () => {
    const r = slider.getBoundingClientRect();
    const centerX = r.left + r.width / 2;
    const half = r.width / 2 || 1;
    let nearest = null, nearestDist = Infinity;
    cardEls.forEach((card) => {
      const cr = card.getBoundingClientRect();
      const cardCenter = cr.left + cr.width / 2;
      const delta = (cardCenter - centerX) / half;     // ~ -1 .. 1 across the stage
      const ad = Math.min(Math.abs(delta), 2.2);
      const scale = gsap.utils.clamp(0.62, 1.16, 1.16 - ad * 0.4);
      const opacity = gsap.utils.clamp(0.18, 1, 1 - ad * 0.55);
      gsap.set(card, { scale, opacity, zIndex: Math.round(1000 - ad * 100) });
      const absPx = Math.abs(cardCenter - centerX);
      if (absPx < nearestDist) { nearestDist = absPx; nearest = card; }
    });
    cardEls.forEach((c) => c.classList.toggle('is-active', c === nearest));
    setCaption(nearest);
  };

  // run coverflow whenever the loop's playhead moves (tweens + drag), plus once now
  loop.eventCallback('onUpdate', applyCoverflow);
  applyCoverflow();

  const goNext = () => loop.next({ duration: 0.7, ease: 'power3' });
  const goPrev = () => loop.previous({ duration: 0.7, ease: 'power3' });

  /* ---------- autoplay (gentle, pauses on interaction / off-screen) ------- */
  let visible = false;
  function stopAutoplay() { collectionAutoplay && collectionAutoplay.kill(); collectionAutoplay = null; }
  const startAutoplay = () => {
    stopAutoplay();
    if (!visible) return;
    collectionAutoplay = gsap.delayedCall(3, () => { goNext(); startAutoplay(); });
  };

  ScrollTrigger.create({
    trigger: '#collection', start: 'top 80%', end: 'bottom 20%',
    onToggle: (self) => { visible = self.isActive; visible ? startAutoplay() : stopAutoplay(); },
  });

  /* ---------- buttons ----------------------------------------------------- */
  document.getElementById('sliderNext').addEventListener('click', () => { goNext(); startAutoplay(); });
  document.getElementById('sliderPrev').addEventListener('click', () => { goPrev(); startAutoplay(); });

  /* ---------- click a side card to focus it ------------------------------- */
  cardEls.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (card.classList.contains('is-active')) return;
      loop.toIndex(i, { duration: 0.7, ease: 'power3' });
      startAutoplay();
    });
  });

  /* ---------- pause on hover, pause while dragging ------------------------ */
  slider.addEventListener('pointerenter', stopAutoplay);
  slider.addEventListener('pointerleave', startAutoplay);
  if (loop.draggable) {
    loop.draggable.addEventListener('dragstart', stopAutoplay);
    loop.draggable.addEventListener('dragend', startAutoplay);
  }

  /* ---------- horizontal wheel / trackpad swipe (never traps page scroll) - */
  let wheelAccum = 0, wheelTimer = null;
  slider.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical -> let page scroll
    e.preventDefault();
    stopAutoplay();
    wheelAccum += e.deltaX;
    if (Math.abs(wheelAccum) > 40) {
      wheelAccum > 0 ? goNext() : goPrev();
      wheelAccum = 0;
    }
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(startAutoplay, 200);
  }, { passive: false });

  // keep coverflow correct after layout changes
  ScrollTrigger.addEventListener('refresh', applyCoverflow);
}

/* --------------------------------------------------- progress + nav */
function initChrome() {
  const bar = document.getElementById('progressBar');
  gsap.to(bar, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
  });
}

/* --------------------------------------------------- scroll-to-top */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  const showThreshold = 400; // px scrolled before button appears

  const toggle = () => {
    const scrolled = window.scrollY > showThreshold;
    btn.classList.toggle('is-visible', scrolled);
  };

  // throttle for performance
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { toggle(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  // initial check
  toggle();
}

/* smooth anchor scrolling */
function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });
}

/* --------------------------------------------------------------- boot */
async function boot() {
  buildSignatures();
  buildCollection();
  initReveals();
  initSignatures();
  initCollection();
  initChrome();
  initScrollTop();
  initAnchors();

  await runLoader();
  initHero();

  ScrollTrigger.refresh();

  // the slider is responsive at all widths, so just refresh triggers on resize
  let rt = null;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => ScrollTrigger.refresh(), 200);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
