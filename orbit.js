/* The ring of stills, shared by the end of films.html and the top of photos.html so the two
   pages hand off on the exact same picture. Needs gsap and PHOTOS (photos-list.js).
   Clean version: every still once (repeats only if there are fewer than 8), one size, even spacing,
   a slow steady turn, and only a light depth change so it reads as a ring, not a pile. */
function makeOrbit(stage, { flyCount = 0 } = {}) {
  const list = []; while (list.length < 8) list.push(...PHOTOS);
  const ring = list.length > PHOTOS.length ? list.slice(0, 8) : PHOTOS.slice();
  const frames = ring.map(p => { const d = document.createElement('div'); d.className = 'frame'; d.innerHTML = `<img src="${p.src}" alt="">`; stage.appendChild(d); return d; });
  const N = frames.length;
  // the angle carries over between pages so the ring doesn't jump when Films hands off to Photos
  let spin = parseFloat(sessionStorage.getItem('orbitSpin')) || 0;
  addEventListener('pagehide', () => sessionStorage.setItem('orbitSpin', spin));
  const size = () => { const fw = innerWidth < 760 ? 70 : Math.min(118, Math.max(70, innerWidth * .068)); return [fw, fw * 1.5]; };
  function place(i, prog) {            // where frame i sits on the ring right now
    const portrait = innerHeight > innerWidth;
    const [fw, fh] = size();
    const a = (i / N) * Math.PI * 2 + spin + prog * 1.6;
    const depth = (Math.sin(a) + 1) / 2;                 // 0 at the back (top), 1 at the front (bottom)
    const s = .9 + depth * .16;
    const rx = innerWidth * (portrait ? .36 : .39), ry = innerHeight * (portrait ? .3 : .31);
    const w = fw * s, h = fh * s;
    return { x: innerWidth / 2 + Math.cos(a) * rx - w / 2, y: innerHeight / 2 + Math.sin(a) * ry - h / 2, w, h, depth, op: .62 + depth * .38 };
  }
  return {
    frames, N, place,
    tick(speed = .0011) { spin += speed; },
    get spin() { return spin; }
  };
}
