/* A + B mix, shared behaviour: smooth scroll, split text, lightbox, page wipes, mobile menu.
   Needs gsap + ScrollTrigger loaded first. */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;

/* ---- Smooth scroll (same idea as Lenis, which Sage East uses) ----
   The wheel no longer jumps the page in steps. It sets a target, and every frame the page
   eases part of the way there. Touch keeps the phone's own momentum scrolling, which is
   already smooth (Lenis does the same by default). */
const Smooth = (() => {
  if (touch || reduce) return { to: (y) => scrollTo(0, y), stop(){}, start(){} };
  const ease = 0.072;                  // lower = floatier, higher = tighter (was .085, eased out longer on 12-07)
  let target = scrollY, current = scrollY, ours = false, stopped = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || stopped) return;   // let pinch-zoom through
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 36 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    target = Math.max(0, Math.min(max(), target + d));
  }, { passive: false });
  // scrollbar drags, keyboard, find-in-page: follow them instead of fighting them
  addEventListener('scroll', () => { if (!ours) { target = current = scrollY; } ours = false; }, { passive: true });
  gsap.ticker.add((time, dt) => {
    if (stopped) return;
    const k = 1 - Math.pow(1 - ease, dt / (1000 / 60));   // same feel at 60 or 120 Hz
    const next = current + (target - current) * k;
    if (Math.abs(target - next) < 0.1) { if (current !== target) { current = target; ours = true; scrollTo(0, current); } return; }
    current = next; ours = true; scrollTo(0, current);
  });
  gsap.ticker.lagSmoothing(0);
  document.documentElement.style.scrollBehavior = 'auto';
  return {
    to(y, dur = 1.4) { const o = { y: current }; gsap.to(o, { y, duration: dur, ease: 'expo.inOut', onUpdate(){ target = current = o.y; ours = true; scrollTo(0, o.y); } }); },
    stop() { stopped = true; }, start() { stopped = false; target = current = scrollY; }
  };
})();

/* ---- Split headings into letters that rise in ---- */
function split(el) {
  el.classList.add('split');
  el.innerHTML = el.innerHTML.split(/(<br\s*\/?>)/).map(part => part.match(/^<br/) ? part :
    [...part].map(c => c === ' ' ? ' ' : `<span class="ch"><span>${c}</span></span>`).join('')).join('');
  return el.querySelectorAll('.ch > span');
}
function riseIn(el, opts = {}) {
  const chars = split(el);
  gsap.set(chars, { y: 0, yPercent: reduce ? 0 : 150 });
  if (reduce) return;
  gsap.to(chars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.025, delay: opts.delay || 0,
    scrollTrigger: opts.now ? undefined : { trigger: el, start: 'top 88%' } });
}


/* ---- Lightbox ---- */
const lb = document.createElement('div'); lb.className = 'lb';
lb.innerHTML = '<button class="x">Close</button><div class="slot"></div><p class="note"></p>'; document.body.appendChild(lb);
function openLB(html, note = '') { lb.querySelector('.slot').innerHTML = html; lb.querySelector('.note').textContent = note; lb.classList.add('open'); Smooth.stop(); }
function closeLB() { lb.classList.remove('open'); const v = lb.querySelector('video'); if (v) v.pause(); setTimeout(() => lb.querySelector('.slot').innerHTML = '', 500); Smooth.start(); }
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('x')) closeLB(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) closeLB(); });

/* ---- Page wipe: no white flash or hard reload feel between pages ---- */
const wipe = document.createElement('div'); wipe.id = 'wipe'; wipe.innerHTML = '<span></span>'; document.body.appendChild(wipe);
const crossFade = 'CSSViewTransitionRule' in window;   // Chrome 126+, Safari 18.2+: the browser cross-fades the two pages
function go(url, label, color = '#0a0a0a') {
  if (crossFade) { location.href = url; return; }
  wipe.style.background = color; wipe.querySelector('span').textContent = label || '';
  sessionStorage.setItem('wipe', JSON.stringify({ label, color }));
  gsap.timeline({ onComplete: () => location.href = url })
    .set(wipe, { transformOrigin: 'bottom' })
    .to(wipe, { scaleY: 1, duration: .9, ease: 'expo.inOut' })
    .to(wipe.querySelector('span'), { opacity: 1, duration: .35 }, '-=.35');
}
(function arrive() {
  const s = sessionStorage.getItem('wipe'); sessionStorage.removeItem('wipe');
  if (!s) return;
  const { label, color } = JSON.parse(s);
  wipe.style.background = color; wipe.querySelector('span').textContent = label || '';
  gsap.timeline().set(wipe, { scaleY: 1, transformOrigin: 'top' }).set(wipe.querySelector('span'), { opacity: 1 })
    .to(wipe.querySelector('span'), { opacity: 0, duration: .4, delay: .15 })
    .to(wipe, { scaleY: 0, duration: 1, ease: 'expo.inOut' }, '-=.1');
})();
// coming back with the browser's back button: clear the cover
addEventListener('pageshow', e => { if (e.persisted) gsap.set(wipe, { scaleY: 0 }); });
document.querySelectorAll('a[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.getAttribute('href'), a.dataset.go); }));

/* ---- Mobile menu ---- */
const menuBtn = document.querySelector('.menu-btn'), menu = document.querySelector('.menu');
if (menuBtn) menuBtn.addEventListener('click', () => { const o = menu.classList.toggle('open'); menuBtn.textContent = o ? 'Close' : 'Menu'; });

addEventListener('load', () => ScrollTrigger.refresh());
