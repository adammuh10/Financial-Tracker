/* Gaboncosplis: sistem gerak (DS "Sistem gerak"). Dipanggil render() abis halaman digambar.
   - ganti halaman: blok-blok halaman naik + fade nyusul 60ms, grafik tumbuh, angka utama bergulir
   - isi berubah di halaman yang sama: DOM di-diff (morphdom), jadi cuma yang berubah yang gerak
   - lunas / target tercapai: dirayain, maksimal sekali sehari per jenis
   - prefers-reduced-motion: semua langsung di posisi akhir */
'use strict';

const MO = { rm: matchMedia('(prefers-reduced-motion: reduce)'), last: {}, base: null, baseS: null, t: 0, first: true, saveN: 0, toastN: 0 };
const moOff = () => MO.rm.matches;
const msv = (n) => Math.round(n) + 'ms';

// ---------- diff DOM ----------
const TEXTY = /^(text|email|password|search|tel|url|number|)$/;
function moSkip(from, to) {
  if (from.id === 'toast') return true; // toast dicat sendiri sama paintToast
  if (from.id === 'catat' && from.dataset.out) return true; // panel Catat lagi animasi keluar
  if (from === document.activeElement && (from.tagName === 'TEXTAREA' || (from.tagName === 'INPUT' && TEXTY.test(from.type || '')))) {
    // lagi diketik: atribut lain ikut, isi sama kursornya jangan diganggu
    for (const a of [...to.attributes]) if (a.name !== 'value' && from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    return true;
  }
  return false;
}
function moKeep(from, to) {
  // atribut yang ditambah script lain (filter kaca) dipertahanin biar nggak kedip
  if (from.dataset && from.dataset.lq && !to.hasAttribute('data-lq')) to.setAttribute('data-lq', from.dataset.lq);
}
let MO_ADDED = [];
const MORPH = {
  onBeforeElUpdated(from, to) {
    if (moSkip(from, to)) return false;
    if (MO.swapMain && from.id === 'main') { from.innerHTML = to.innerHTML; MO.swapMain = false; return false; }
    moKeep(from, to);
    return !from.isEqualNode(to);
  },
  onNodeAdded(n) { if (n.nodeType === 1) MO_ADDED.push(n); return n; },
};
function morphTo(el, html, o = {}) {
  const t = document.createElement(el.tagName); t.innerHTML = html;
  MO_ADDED = []; MO.swapMain = !!o.swapMain;
  morphdom(el, t, Object.assign({ childrenOnly: true }, MORPH));
  MO.swapMain = false;
  const added = MO_ADDED; MO_ADDED = [];
  return added;
}

// ---------- halaman masuk ----------
function moBlocks(root) {
  const out = [];
  (function walk(el, d) {
    for (const k of el.children) {
      if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(k.tagName) || k.id === 'toast' || k.id === 'catat') continue;
      const r = k.getBoundingClientRect(); if (!r.height || !r.width) continue;
      const leaf = k.classList.contains('card') || d >= 3 || !k.querySelector('.card') || getComputedStyle(k).position === 'fixed';
      if (leaf) out.push(k); else walk(k, d + 1);
    }
  })(root, 0);
  return out;
}
function moEnter(app) {
  const root = app.querySelector('#main') || app.querySelector('.ob-card') || app.querySelector('.bare') || app;
  const vh = innerHeight;
  const bl = moBlocks(root).map((el) => ({ el, r: el.getBoundingClientRect() }))
    .sort((a, b) => (Math.round(a.r.top / 12) - Math.round(b.r.top / 12)) || (a.r.left - b.r.left));
  let i = 0;
  for (const { el, r } of bl) {
    const d = r.top > vh + 40 ? 5 : Math.min(i++, 5); // 60ms per blok, maksimal 6 langkah
    el.style.setProperty('--bd', msv(d * 60));
    el.classList.add('m-in');
  }
  clearTimeout(MO.t);
  MO.t = setTimeout(() => app.querySelectorAll('.m-in').forEach((el) => { el.classList.remove('m-in'); el.style.removeProperty('--bd'); if (!el.getAttribute('style')) el.removeAttribute('style'); }), 360 + 300 + 1400);
  if (MO.first) {
    app.querySelectorAll('.dk-logo,.wh-logo,.wn-logo,.au-brand,.au-home').forEach((el) => el.classList.add('m-logo'));
    MO.first = false;
  }
}

// ---------- grafik ----------
function moChart(svg) {
  const kind = svg.dataset.m;
  const late = (sel) => svg.querySelectorAll(sel).forEach((e) => e.classList.add('m-late'));
  if (kind === 'bars') {
    const g = [...svg.children].filter((e) => e.tagName === 'g' && !e.classList.contains('gb-bub') && !e.classList.contains('gb-pill') && e.querySelector('title'));
    const n = g.length;
    g.forEach((e, i) => { e.classList.add('m-bar'); e.style.setProperty('--md', msv(n > 1 ? i / (n - 1) * 300 : 0)); });
    late('.gb-bub,.gb-pill');
  } else if (kind === 'line') {
    for (const e of svg.querySelectorAll('path,polyline,polygon,line')) {
      const fill = e.getAttribute('fill') || '';
      if (/url\(/.test(fill)) e.classList.add('m-area');
      else if (e.getAttribute('stroke') && fill === 'none' || e.tagName === 'polyline') e.classList.add('m-line');
    }
    late('.gb-pill'); svg.querySelectorAll(':scope > circle[r]:not([fill="transparent"])').forEach((c) => c.classList.add('m-late'));
  } else if (kind === 'gauge') {
    const segs = [...svg.children].filter((e) => e.tagName === 'line'), n = segs.length;
    segs.forEach((e, i) => { if (!/var\(--ink\) 9%/.test(e.getAttribute('style') || '')) { e.classList.add('m-seg'); e.style.setProperty('--md', msv(i / Math.max(1, n - 1) * 600)); } });
    late(':scope > g');
  } else svg.classList.add('m-fade');
}
function moDonut(d) {
  const arcs = [...d.querySelectorAll('circle.m-arc')];
  let acc = 0; const L = arcs.map((a) => { const [x, c] = String(a.getAttribute('stroke-dasharray')).split(' ').map(Number); return [x || 0, c || 1]; });
  const tot = L.reduce((s, [x]) => s + x, 0) || 1;
  arcs.forEach((a, i) => {
    const [x, c] = L[i], f = x / tot;
    a.style.setProperty('--c', String(c)); a.style.setProperty('--md', msv(acc * 600)); a.style.setProperty('--da', msv(Math.max(60, f * 600)));
    acc += f;
  });
  const c = d.querySelector('.gb-donut__c'); if (c) c.classList.add('m-late');
}
function moCharts(root) {
  const q = (sel) => (root.matches && root.matches(sel) ? [root] : []).concat([...root.querySelectorAll(sel)]);
  q('svg.gb-chart').forEach(moChart);
  q('.gb-donut').forEach(moDonut);
}

// ---------- angka utama bergulir ----------
function moRoll(app, enter) {
  app.querySelectorAll('[data-roll]').forEach((el) => {
    const k = el.dataset.roll, txt = el.textContent, prev = MO.last[k];
    MO.last[k] = txt;
    if (moOff() || (!enter && prev === txt) || el.querySelector('.m-dg')) return;
    if (!enter && prev == null) return;
    const old = (prev || '').padStart(txt.length, ' ').slice(-txt.length);
    let n = 0;
    el.setAttribute('aria-label', txt);
    el.innerHTML = [...txt].map((ch, i) => {
      const roll = /\d/.test(ch) && (enter || ch !== old[i]);
      return roll ? `<span class="m-dg" aria-hidden="true"><span style="--md:${Math.min(n++, 5) * 60}ms">${ch}</span></span>` : `<span aria-hidden="true">${esc(ch)}</span>`;
    }).join('');
  });
}

// ---------- tersimpan ----------
function tersimpan() {
  if (document.querySelector('.m-saved:not(.m-gone)')) { clearTimeout(tersimpan.t); tersimpan.t = setTimeout(tersimpanOut, 3000); return; }
  const top = document.querySelector('.dk-top,.wh');
  const r = top ? top.getBoundingClientRect() : { bottom: 0 }, main = document.getElementById('main');
  const el = document.createElement('div');
  el.className = 'm-saved'; el.setAttribute('role', 'status');
  el.style.top = Math.max(8, r.bottom + 8) + 'px';
  if (main && innerWidth >= 1280) { const m = main.getBoundingClientRect(); el.style.left = (m.left + m.width / 2) + 'px'; }
  el.innerHTML = `${ic('circle-check', 16, 2.4)}Tersimpan`;
  document.body.appendChild(el);
  clearTimeout(tersimpan.t); tersimpan.t = setTimeout(tersimpanOut, 3000);
}
function tersimpanOut() {
  document.querySelectorAll('.m-saved').forEach((el) => { if (moOff()) el.remove(); else { el.classList.add('m-gone'); setTimeout(() => el.remove(), 180); } });
}
// halaman pengaturan: simpan tanpa toast = kasih tanda "Tersimpan"
const MO_SET = new Set(['akun', 'situasi', 'pengingat', 'privasiData', 'berdua']);
function moAct(fn) {
  const s0 = MO.saveN, t0 = MO.toastN;
  const r = fn();
  const done = () => { if (MO_SET.has(ROUTE.name) && MO.saveN !== s0 && MO.toastN === t0) tersimpan(); };
  if (r && typeof r.then === 'function') r.then(done); else done();
  return r;
}

// ---------- lunas / target tercapai ----------
function moSnap() {
  return { b: new Set((S.bills || []).filter((b) => b.done).map((b) => b.id)), t: new Set((S.targets || []).filter((t) => t.price && t.saved >= t.price).map((t) => t.id)) };
}
function moTrack() {
  const now = moSnap();
  if (MO.baseS !== S || !MO.base) { MO.base = now; MO.baseS = S; return; }
  const nb = [...now.b].some((id) => !MO.base.b.has(id)), nt = [...now.t].some((id) => !MO.base.t.has(id));
  MO.base = now;
  if (nb) rayakan('lunas'); else if (nt) rayakan('target');
}
function rayakan(kind) {
  const day = iso(today()).slice(0, 10), log = STORE.get(AKEY.rayakan) || {};
  if (log[kind] === day) return; // sekali sehari per jenis
  log[kind] = day; STORE.set(AKEY.rayakan, log);
  if (moOff()) return;
  const cols = ['--illu-1', '--illu-2', '--illu-3', '--accent', '--chart-2', '--chart-3', '--illu-1', '--accent', '--illu-2', '--chart-3'];
  const dots = cols.map((c, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, d = 92 + (i % 3) * 18; return `<i style="--c:var(${c});--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px"></i>`; }).join('');
  const el = document.createElement('div');
  el.className = 'm-cele'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="m-cele-c">${dots}<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>`;
  document.body.appendChild(el);
  setTimeout(() => { el.classList.add('m-gone'); setTimeout(() => el.remove(), 200); }, 1500);
}

// ---------- dipanggil render() ----------
function moAfter(app, o = {}) {
  if (!moOff()) {
    if (o.enter) { moEnter(app); moCharts(app); }
    else if (o.added && o.added.length) {
      for (const n of o.added) if (n.isConnected) { moCharts(n); if (n.classList.contains('card')) n.classList.add('m-fade'); }
    }
  }
  moRoll(app, o.enter);
  moTrack();
}
