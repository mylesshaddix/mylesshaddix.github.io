/* Background switch: Match / Purple / Dark (Myles, 2026-12-12).
   "I can't decide purple or not" -> "We can make it multiple colors, can't we? Slowly fade to another one... That way, it matches
   with the main colors of each page."
   - Match: the background slowly fades to the main color of what's on screen (the film on the timeline, the row of photos you're
     looking at, the About photo), turned into a deep, dark tone of the same hue so text stays clean.
   - Purple: the purple of Kids Helping Kids, drifting through nearby purples.
   - Dark: the old near-black.
   The switch sits in the concept tag, is remembered in this browser (localStorage mx-bg), and keeps your scroll spot when you switch.
   The timeline always uses each film's own color. Pages call bgZones([...]) to say which part of the page gets which color. */
(() => {
  const KEY = 'mx-bg', MODES = ['match', 'purple', 'dark'];
  const saved = 'match';   // live site: always Match (the switch was only for the concept)
  window.BG = MODES.includes(saved) ? saved : 'match';
  document.documentElement.dataset.bg = BG;
  window.bgCol = (purple, match) => BG === 'dark' ? '#0b0a09' : BG === 'match' ? (match || purple) : purple;

  /* main color of a picture -> a deep background tone. Colorful pixels count for more than grey ones,
     so a mostly grey photo with a red door comes out a deep red, not mud. */
  const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  function hslToRgb(h, s, l) { const k = n => (n + h * 12) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0) * 255, f(8) * 255, f(4) * 255]; }
  const cache = new Map();
  window.washOf = src => {
    if (cache.has(src)) return cache.get(src);
    const p = new Promise(res => {
      const im = new Image();
      im.onload = () => { try {
        const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(im, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data;
        let r = 0, g = 0, b = 0, W = 0;
        for (let i = 0; i < d.length; i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
          const sat = mx ? (mx - mn) / mx : 0, w = .08 + sat * sat * 3; r += R * w; g += G * w; b += B * w; W += w; }
        r /= W; g /= W; b /= W;
        const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, dl = mx - mn;
        let h = 0, s = dl ? dl / (1 - Math.abs(2 * l - 1)) : 0;
        if (dl) { const R = r / 255, G = g / 255, B = b / 255;
          h = mx === R ? ((G - B) / dl) % 6 : mx === G ? (B - R) / dl + 2 : (R - G) / dl + 4; h = ((h * 60) + 360) % 360 / 360; }
        res(hex(...hslToRgb(h, Math.min(.62, s * 1.15), .13)));
      } catch (e) { res(null); } };
      im.onerror = () => res(null); im.src = src;
    });
    cache.set(src, p); return p;
  };
  const mixHex = list => { if (!list.length) return null; const t = [0, 0, 0];
    list.forEach(h => [1, 3, 5].forEach((o, k) => t[k] += parseInt(h.slice(o, o + 2), 16))); return hex(...t.map(v => v / list.length)); };

  /* zones: [{ el, purple, srcs, color }] in page order. While a zone sits in the middle of the screen the background fades to its color.
     color (a function) overrides every mode (used for the timeline, where each film keeps its own color). */
  let current = null;
  const fade = col => { if (col) gsap.to('#wash', { backgroundColor: col, duration: 1.8, ease: 'sine.inOut', overwrite: true }); };
  window.bgZones = zones => zones.forEach(z => {
    z.match = null;
    const pick = () => z.color ? z.color() : bgCol(z.purple, z.match);
    z.refresh = () => { if (current === z) fade(pick()); };
    if (BG === 'match' && z.srcs && z.srcs.length) Promise.all(z.srcs.map(washOf)).then(cs => { z.match = mixHex(cs.filter(Boolean)); z.refresh(); });
    ScrollTrigger.create({ trigger: z.el, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) { current = z; fade(pick()); } } });
  });

  const css = document.createElement('style');
  css.textContent = `.bgsw button{font:inherit;letter-spacing:inherit;text-transform:inherit;color:rgba(243,239,232,.5);padding:0 2px;cursor:pointer;background:none;border:0}
.bgsw button.on{color:#f3efe8;text-decoration:underline;text-underline-offset:3px}`;
  document.head.appendChild(css);
  addEventListener('DOMContentLoaded', () => {
    const tag = document.querySelector('.concept-tag'); if (!tag) return;
    const sw = document.createElement('span'); sw.className = 'bgsw';
    sw.innerHTML = ' &middot; <button data-v="match">Match</button>/<button data-v="purple">Purple</button>/<button data-v="dark">Dark</button>';
    tag.appendChild(sw);
    sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === BG));
    sw.addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v || v === BG) return;
      localStorage.setItem(KEY, v); sessionStorage.setItem('mx-bg-y', String(scrollY)); location.reload(); });
    const y = sessionStorage.getItem('mx-bg-y');                 // come back to the same spot after switching
    if (y !== null) { sessionStorage.removeItem('mx-bg-y'); requestAnimationFrame(() => setTimeout(() => scrollTo(0, +y), 60)); }
  });
})();
