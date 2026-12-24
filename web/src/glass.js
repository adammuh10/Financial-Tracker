/* ===== Liquid Glass: pembiasan tepi =====
   Tiap elemen kaca dapet filter SVG sendiri yang ukurannya pas sama elemennya.
   Peta pembiasannya netral di tengah (latar keliatan bening) dan membengkok di pinggir, kayak lensa.
   Chromium nampilin pembiasannya, Safari otomatis pakai blur biasa dari aturan -webkit-, Firefox dilewati. */
(function () {
  if (/Firefox\//.test(navigator.userAgent)) return;
  const SEL = '.dk-side,.wh.dk-mh,.dk-cmd,.dk-ib,.wn-in,.ln-fl,.ln-pill,.ln .btn.ln-btn-g,.ln-p,.p7-pwac,[style*="--lq:1"]';
  const NS = 'http://www.w3.org/2000/svg';
  const made = new Set();
  let defs, sheet, queued = false;

  // peta: R = geser kiri-kanan, B = geser atas-bawah, 128 = diam
  function map(W, H, r, bezel) {
    const q = 2, w = Math.max(2, Math.round(W / q)), h = Math.max(2, Math.round(H / q));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const hx = W / 2, hy = H / 2, R = Math.min(r, hx, hy);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + .5) * W / w - hx, y = (j + .5) * H / h - hy;
      const qx = Math.abs(x) - (hx - R), qy = Math.abs(y) - (hy - R);
      let dist, nx, ny;
      if (qx > 0 && qy > 0) { const L = Math.hypot(qx, qy) || 1; dist = R - L; nx = qx / L; ny = qy / L; }
      else if (qx > qy) { dist = R - qx; nx = 1; ny = 0; } else { dist = R - qy; nx = 0; ny = 1; }
      nx *= x < 0 ? -1 : 1; ny *= y < 0 ? -1 : 1;
      let m = 0;
      if (dist < bezel) { const t = 1 - Math.max(0, dist) / bezel; m = t * t * (3 - 2 * t); }
      const k = (j * w + i) * 4;
      d[k] = 128 - 127 * nx * m; d[k + 1] = 128; d[k + 2] = 128 - 127 * ny * m; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL('image/png');
  }

  function ensure() {
    defs = document.getElementById('lq-defs');
    if (!defs) {
      defs = document.createElementNS(NS, 'svg');
      defs.id = 'lq-defs'; defs.setAttribute('aria-hidden', 'true');
      defs.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none');
      document.body.appendChild(defs);
    }
    sheet = defs.querySelector('style');
    if (!sheet) { sheet = document.createElementNS(NS, 'style'); defs.appendChild(sheet); }
  }

  function filter(W, H, r, bezel, scale) {
    const id = `lq-${W}x${H}-${r}-${bezel}-${scale}`;
    if (made.has(id) && document.getElementById(id)) return id;
    const f = document.createElementNS(NS, 'filter');
    f.id = id;
    for (const [k, v] of [['x', 0], ['y', 0], ['width', W], ['height', H], ['filterUnits', 'userSpaceOnUse'], ['color-interpolation-filters', 'sRGB']]) f.setAttribute(k, v);
    const fi = document.createElementNS(NS, 'feImage');
    for (const [k, v] of [['x', 0], ['y', 0], ['width', W], ['height', H], ['preserveAspectRatio', 'none'], ['result', 'm'], ['href', map(W, H, r, bezel)]]) fi.setAttribute(k, v);
    const fd = document.createElementNS(NS, 'feDisplacementMap');
    for (const [k, v] of [['in', 'SourceGraphic'], ['in2', 'm'], ['scale', scale], ['xChannelSelector', 'R'], ['yChannelSelector', 'B']]) fd.setAttribute(k, v);
    f.append(fi, fd); defs.appendChild(f);
    sheet.textContent += `@media not (prefers-reduced-transparency:reduce){[data-lq="${id}"]{backdrop-filter:url(#${id}) var(--lq-fx)!important;-webkit-backdrop-filter:var(--lq-fx)!important}}\n`;
    made.add(id);
    return id;
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => later()) : null;
  const seen = new WeakSet();

  function apply() {
    queued = false;
    ensure();
    document.querySelectorAll(SEL).forEach((el) => {
      if (ro && !seen.has(el)) { ro.observe(el); seen.add(el); }
      const W = el.offsetWidth, H = el.offsetHeight;
      if (W < 8 || H < 8) return;
      const cs = getComputedStyle(el);
      const r = Math.round(Math.min(parseFloat(cs.borderTopLeftRadius) || 0, W / 2, H / 2));
      const bend = parseFloat(cs.getPropertyValue('--lq-bend')) || 1;
      const bezel = Math.round(Math.max(8, Math.min(26, Math.min(W, H) * .32)));
      const scale = Math.round(bezel * bend);
      const id = filter(W, H, r, bezel, scale);
      if (el.dataset.lq !== id) el.dataset.lq = id;
    });
    adapt();
  }
  function later() { if (!queued) { queued = true; requestAnimationFrame(apply); } }

  // menu landing: kaca bening + tulisan putih di atas bagian biru, kaca terang + tulisan gelap di atas bagian terang
  function adapt() {
    const wn = document.querySelector('.wn');
    if (!wn) return;
    const box = wn.querySelector('.wn-in') || wn;
    const r = box.getBoundingClientRect(), y = r.top + r.height / 2;
    const dark = [...document.querySelectorAll('.ln-hero,.ln-blue,.ln-band')].some((s) => {
      const b = s.getBoundingClientRect();
      return y >= b.top && y <= b.bottom && r.left + r.width / 2 >= b.left && r.left + r.width / 2 <= b.right;
    });
    wn.classList.toggle('lq-dark', dark);
  }

  const mo = new MutationObserver((ms) => {
    if (ms.some((m) => !(m.target === defs || (defs && defs.contains(m.target))))) later();
  });
  function start() {
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open'] });
    addEventListener('resize', later);
    addEventListener('scroll', adapt, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    later();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.lqApply = apply;
})();
