/* Gaboncosplis prototype: kerangka, router, event, Catat */
'use strict';

const PAGES = {};      // nama -> fungsi(param) => html
const ACT = {};        // data-act -> fungsi(el, ev)
let UI = {};           // isian form sementara, dikosongin tiap pindah halaman
let LIVE = {};         // bagian halaman yang ikut berubah pas ngetik
let ROUTE = { name: 'beranda', p: [] };
let TOAST = null;
const CT = { open: false, text: '', mode: null, ov: {} };

// ---------- bantuan form ----------
function live(name, fn, tag = 'div', attrs = '') { LIVE[name] = fn; return `<${tag} data-live="${name}"${attrs}>${fn()}</${tag}>`; }
function refreshLive() { document.querySelectorAll('[data-live]').forEach((el) => { const f = LIVE[el.dataset.live]; if (f) el.innerHTML = f(); }); }
const val = (k, d = '') => (UI[k] ?? d);
function numIn(s) {
  s = String(s ?? '').toLowerCase().trim(); if (!s) return 0;
  if (/(rb|ribu|k|jt|juta)\b/.test(s)) { const p = parseAmount(' ' + s + ' '); return p ? p.v : 0; }
  return parseInt(s.replace(/[^\d]/g, ''), 10) || 0;
}
const fmtIn = (n) => n ? nf.format(n) : '';
function moneyIn(key, ph = '0', big = true, extra = '') {
  return `<label class="inp f" style="${big ? 'font-size:24px;font-weight:700;min-height:56px' : 'font-size:17px;font-weight:600'}"><span style="color:var(--ink-3)">Rp</span><input class="fi num" inputmode="numeric" autocomplete="off" data-in="${key}" data-money="1" value="${esc(fmtIn(numIn(val(key))))}" placeholder="${ph}" aria-label="${esc(extra || 'Nominal')}"></label>`;
}
function textIn(key, ph = '', label = '', o = {}) {
  return `<label class="inp${o.f ? ' f' : ''}" style="font-size:17px;font-weight:600">${o.icon ? ic(o.icon, 18, 2, ' style="color:var(--ink-3)"') : ''}<input class="fi" data-in="${key}" value="${esc(val(key, o.def ?? ''))}" placeholder="${esc(ph)}" aria-label="${esc(label || ph)}" autocomplete="off"${o.max ? ` maxlength="${o.max}"` : ''}></label>`;
}
function selectBox(key, opts, cur, label, act = 'set') {
  return `<select class="fsel" data-act="${act}" data-k="${key}" aria-label="${esc(label)}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
}
const fld = (lbl, inner) => `<div style="display:grid;gap:8px"><span class="lbl" style="margin:0">${lbl}</span>${inner}</div>`;
const walletOpts = () => S.wallets.map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
const catOpts = (k) => (k === 'in' ? IN_CATS : OUT_CATS).map((c) => [c, CAT[c][0]]);

// ---------- toast ----------
function toast(msg, undo, icon = 'circle-check') {
  TOAST = { msg, undo, icon, id: uid() };
  const id = TOAST.id;
  paintToast();
  setTimeout(() => { if (TOAST && TOAST.id === id) { TOAST = null; paintToast(); } }, undo ? 6500 : 3200);
}
function paintToast() {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = TOAST ? `<div class="ptoast" role="status">${ic(TOAST.icon, 18, 2.2, ' style="color:var(--positive)"')}<span>${TOAST.msg}</span>${TOAST.undo ? '<button type="button" data-act="undo">Urungkan</button>' : ''}</div>` : '';
}
ACT.undo = () => { if (TOAST && TOAST.undo) { TOAST.undo(); save(); TOAST = null; paintToast(); render(); } };

// ---------- kerangka ----------
const NAV = [['Harian', [['house', 'Beranda', 'beranda'], ['receipt-text', 'Transaksi', 'transaksi'], ['calendar-clock', 'Kewajiban', 'kewajiban'], ['wallet', 'Dompet', 'dompet']]],
  ['Rencana', [['target', 'Target', 'target'], ['chart-pie', 'Budget', 'budget'], ['scale', 'Cek dulu', 'cek']]],
  ['Pantau', [['chart-column', 'Laporan', 'laporan'], ['landmark', 'Aset', 'aset']]]];
const G = (s = 32) => `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .31)}px;background:var(--brand);font-size:${Math.round(s / 2)}px">G</span>`;
const isPro = () => S.user.plan !== 'gratis';
function sidebar() {
  const on = ROUTE.path.split('-')[0];
  const nBill = billsDue().filter((b) => diffD(b.next, today()) <= 7).length;
  let h = `<a class="dk-logo" href="#beranda">${G()}<b>Gaboncosplis</b></a>`;
  for (const [sec, items] of NAV) {
    h += `<p class="dk-sec">${sec}</p>`;
    for (const [i, t, r] of items) {
      const n = r === 'kewajiban' && nBill ? `<span class="badge w">${nBill}</span>` : r === 'cek' && !isPro() ? '<span class="badge pro">Pro</span>' : '';
      h += `<a class="dk-nav${on === r ? ' on' : ''}" href="#${r}"${on === r ? ' aria-current="page"' : ''}>${ic(i, 19, 2)}${t}${n ? `<span class="n">${n}</span>` : ''}</a>`;
    }
  }
  if (!isPro()) h += `<a class="dk-pro" href="#pro"><span class="row" style="gap:6px">${ic('sparkles', 16, 2)}<b style="font-size:14px">Gaboncosplis Pro</b></span><p style="font-size:13px;line-height:17px">Cek dulu sebelum beli, target tanpa batas, ekspor Excel.</p><span class="btn sm" style="background:#111113;color:#fff;justify-self:start;min-height:32px">Coba 7 hari</span></a>`;
  h += `<div class="dk-me"${isPro() ? ' style="margin-top:auto"' : ''}><span class="dk-av">${esc(S.user.name[0] || '?')}</span><div style="flex:1"><b style="font-size:14px">${esc(S.user.name)}</b><p class="cap">${isPro() ? 'Pro, masa coba' : 'Paket gratis'}</p></div><a class="x" href="#akun" aria-label="Akun dan pengaturan" style="width:34px;height:34px;background:none">${ic('settings', 18, 2)}</a></div>`;
  return h;
}
const unread = () => reminders().filter((r) => !S.read.includes(r.id)).length;
function topbar() {
  const T = new Date();
  const dot = unread() ? '<span style="position:absolute;top:8px;right:9px;width:8px;height:8px;border-radius:50%;background:var(--critical);box-shadow:0 0 0 2px var(--surface)"></span>' : '';
  return `<div class="dk-top"><button type="button" class="dk-cmd" data-act="catat">${ic('pencil-line', 18, 2)}<span class="cmdt">Abis beli apa? Ketik aja, misal "kopi 25rb gopay"</span><i class="kk" title="Pintasan">/</i></button>`
    + `<div class="dk-tr"><span class="cap" style="margin-right:6px">${HARI[T.getDay()]}, ${dm(T)}</span><a class="dk-ib" href="#pengingat" aria-label="Pengingat${unread() ? `, ada ${unread()} baru` : ''}">${ic('bell', 19)}${dot}</a><a class="dk-av" href="#akun" aria-label="Akun">${esc(S.user.name[0] || '?')}</a></div></div>`;
}
function mhead() {
  const menu = ROUTE.name === 'menu';
  return `<header class="wh dk-mh"><a href="#beranda" class="wh-logo">${G(30)}<b>Gaboncosplis</b></a><div class="wh-r"><button type="button" class="btn p sm" data-act="catat" style="min-height:38px;padding:0 14px">${ic('plus', 16, 2.6)}Catat</button>`
    + `<a class="wh-menu" href="#pengingat" aria-label="Pengingat" style="position:relative">${ic('bell', 21, 2)}${unread() ? '<span style="position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:var(--critical)"></span>' : ''}</a>`
    + (menu ? `<a class="wh-menu" href="#beranda" aria-label="Tutup menu">${ic('x', 22, 2.2)}</a>` : `<a class="wh-menu" href="#menu" aria-label="Buka menu">${ic('menu', 22, 2.2)}</a>`) + '</div></header>';
}

// ---------- router ----------
const ROUTES = [
  [/^beranda$/, 'beranda'], [/^ngitung$/, 'ngitung'], [/^transaksi$/, 'transaksi'], [/^transaksi-(\w+)$/, 'txdetail'],
  [/^dompet$/, 'dompet'], [/^dompet-tambah$/, 'dompetTambah'], [/^dompet-baru$/, 'dompetBaru'], [/^dompet-(\w+)$/, 'dompetDetail'], [/^pindah$/, 'pindah'],
  [/^kewajiban$/, 'kewajiban'], [/^kewajiban-tambah$/, 'kewajibanTambah'], [/^kewajiban-(\w+)$/, 'kewajiban'],
  [/^target$/, 'target'], [/^target-baru$/, 'targetBaru'], [/^target-(\w+)$/, 'target'],
  [/^budget$/, 'budget'], [/^laporan$/, 'laporan'], [/^aset$/, 'aset'], [/^aset-tambah$/, 'asetTambah'],
  [/^cek$/, 'cek'], [/^menu$/, 'menu'], [/^akun$/, 'akun'], [/^pro$/, 'pro'], [/^pengingat$/, 'pengingat'], [/^mulai-(\d)$/, 'mulai'],
];
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '').replace(/\/$/, '').replace(/\//g, '-'); // nama polos kayak #kewajiban-spl
  for (const [re, name] of ROUTES) { const m = h.match(re); if (m) return { name, p: m.slice(1), path: h }; }
  return { name: 'beranda', p: [], path: 'beranda' };
}
function go(path) { location.hash = '#' + path; }

function render(keepScroll) {
  const app = document.getElementById('app');
  const prev = ROUTE.path;
  ROUTE = parseHash();
  if (!S.onboarded && ROUTE.name !== 'mulai') { location.replace('#mulai-1'); return; }
  if (prev !== ROUTE.path) { UI = {}; keepScroll = false; }
  LIVE = {};
  document.documentElement.dataset.theme = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.theme;
  const fn = PAGES[ROUTE.name] || PAGES.beranda;
  const y = window.scrollY;
  const body = fn(...ROUTE.p);
  if (ROUTE.name === 'mulai') app.innerHTML = `<div class="onb">${body}</div><div id="toast"></div>`;
  else {
    app.innerHTML = `<div class="dk"><aside class="dk-side" aria-label="Menu utama">${sidebar()}</aside><div class="dk-main">${mhead()}${topbar()}<main class="dk-body" id="main" tabindex="-1">${body}</main></div></div>`
      + `<div id="catat">${CT.open ? catatPop() : ''}</div><div id="toast"></div>`;
  }
  paintToast();
  document.title = (document.querySelector('h1')?.textContent || 'Gaboncosplis') + ' · Gaboncosplis';
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  if (CT.open) { const i = document.getElementById('ct-in'); if (i && document.activeElement !== i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
}
const rerender = () => render(true);

// ---------- Catat ----------
function ctRows() {
  let rows = CT.text.trim() ? parseLine(CT.text) : [];
  rows = rows.map((r, i) => {
    if (CT.mode === 'in' && r.k === 'out') { r.k = 'in'; r.cat = (IN_WORDS.find(([, w]) => has(w, ' ' + r.src.toLowerCase() + ' ')) || ['proyek'])[0]; if (!S.lastWallet[r.cat]) r.w = (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id; }
    if (CT.mode === 'move' && r.k !== 'move') { const m = parseOne('pindah ' + r.src); r = m; }
    if (CT.mode === 'out' && r.k === 'in') { r.k = 'out'; r.cat = (CAT_WORDS.find(([, w]) => has(w, ' ' + r.src.toLowerCase() + ' ')) || ['jajan'])[0]; }
    const o = CT.ov[i] || {};
    return { ...r, ...o };
  });
  return rows;
}
function ctImpact(rows) {
  const J = jatah();
  const spend = rows.filter((r) => r.k === 'out' && r.a).reduce((a, r) => a + r.a, 0);
  const inc = rows.filter((r) => r.k === 'in' && r.a).reduce((a, r) => a + r.a, 0);
  const out = [];
  if (spend) {
    const left = J.left - spend;
    out.push(left >= 0 ? [ic('wallet', 15, 2), `Jatah hari ini tinggal <b style="color:var(--ink)">${rp(left)}</b>`] : [ic('triangle-alert', 15, 2, ' style="color:var(--critical)"'), `Lewat jatah hari ini <b class="out">${rp(-left)}</b>. Besok jatahnya nyesuaiin.`]);
    const c = rows.find((r) => r.k === 'out' && S.budget[r.cat]);
    if (c) { const p = period(); const used = spentBy(p.start, p.next, (x) => isSpend(x) && x.cat === c.cat) + rows.filter((r) => r.k === 'out' && r.cat === c.cat).reduce((a, r) => a + r.a, 0); const sisa = S.budget[c.cat] - used; out.push([ic('chart-pie', 15, 2), sisa >= 0 ? `Budget ${CAT[c.cat][0].toLowerCase()} sisa ${rb(sisa)}` : `Budget ${CAT[c.cat][0].toLowerCase()} lewat ${rb(-sisa)}`]); }
  }
  if (inc) { const p = period(); out.push([ic('trending-up', 15, 2, ' style="color:var(--positive)"'), `Jatah harian naik jadi sekitar <b style="color:var(--ink)">${rb(Math.floor((J.free + inc) / p.left / 500) * 500)}</b>`]); }
  if (rows.some((r) => r.k === 'move')) out.push([ic('info', 15, 2), 'Pindah saldo nggak ngubah jatah, uangnya cuma pindah tempat.']);
  return out.map(([i, t]) => `<span class="row cap" style="gap:6px">${i}<span>${t}</span></span>`).join('');
}
function ctRow(r, i, many) {
  const lead = r.k === 'move' ? itile('arrow-left-right', '#6B7280', many ? 36 : 44) : tile(r.cat, many ? 36 : 44);
  const when = r.when ? relDay(r.when) + ', ' + hm(r.when) : 'Sekarang, ' + hm(new Date());
  const amt = r.a ? `<b class="num ${r.k === 'in' ? 'in' : r.k === 'out' ? 'out' : ''}" style="font-size:${many ? 18 : 28}px;line-height:1.2;letter-spacing:-.02em;white-space:nowrap">${r.k === 'in' ? '+' : r.k === 'out' ? '-' : ''}${rp(r.a)}</b>`
    : '<span class="badge w">Nominalnya belum ada</span>';
  const chip = (inner, sel) => `<label class="pill chip">${inner}${sel}${ic('chevron-down', 14, 2.2)}</label>`;
  const catSel = r.k === 'move'
    ? chip(`${wlogo(r.to || 'gopay', 22, 7)}Ke ${esc(W(r.to)?.name || 'pilih')}`, selectBox(`ct.to.${i}`, S.wallets.filter((w) => w.id !== r.w).map((w) => [w.id, w.name]), r.to, 'Pindah ke dompet', 'ctov'))
    : chip(`${tile(r.cat, 22)}${esc(CAT[r.cat][0])}`, selectBox(`ct.cat.${i}`, catOpts(r.k), r.cat, 'Kategori', 'ctov'));
  const wSel = chip(`${wlogo(r.w, 22, 7)}${r.k === 'move' ? 'Dari ' : ''}${esc(W(r.w)?.name || '?')}`, selectBox(`ct.w.${i}`, S.wallets.map((w) => [w.id, w.name]), r.w, r.k === 'move' ? 'Dari dompet' : 'Dompet', 'ctov'));
  const dSel = chip(`${ic('calendar', 15, 2)}${r.when ? relDay(r.when) : 'Hari ini'}`, selectBox(`ct.when.${i}`, [['0', 'Hari ini'], ['-1', 'Kemarin'], ['-2', '2 hari lalu'], ['-3', '3 hari lalu']], r.when ? diffD(r.when, today()) : 0, 'Tanggal', 'ctov'));
  return `<div style="display:grid;gap:10px;${many && i ? 'border-top:1px solid var(--separator);padding-top:12px' : ''}"><div class="row">${lead}<div style="flex:1;min-width:0"><b style="font-size:${many ? 16 : 17}px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.n || CAT[r.cat]?.[0] || '')}</b><p class="cap">${when}</p></div>${amt}</div>`
    + `<div style="display:flex;flex-wrap:wrap;gap:6px">${catSel}${wSel}${dSel}</div></div>`;
}
function ctPreview() {
  const rows = ctRows();
  if (!rows.length) {
    const quick = QUICK.filter(([, , , w]) => W(w)).map(([c, n, a, w], i) => `<button type="button" class="pill" data-act="quick" data-i="${i}" style="padding-left:5px">${c === 'transport' && n === 'KRL' ? logo('krl', 26, 8) : tile(c, 26)}${n} <b class="num" style="font-weight:600">${rb(a)}</b></button>`).join('');
    return `<div style="display:grid;gap:8px;padding:2px 4px"><p class="lbl" style="margin:0">Sekali klik</p><div style="display:flex;gap:8px;flex-wrap:wrap">${quick}</div></div>`
      + `<div style="display:grid;gap:6px;padding:12px 14px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)"><p class="lbl" style="margin:0 0 2px">Contoh nulis</p>`
      + [['kopi 25rb gopay', 'Jajan, dari GoPay'], ['makan siang 35rb, parkir 3rb cash', 'Dua catatan sekaligus'], ['gaji 7,5jt bca', 'Uang masuk'], ['top up gopay 100rb dari bca', 'Pindah saldo'], ['kemarin bensin 20rb', 'Tanggalnya kemarin']]
        .map(([t, d]) => `<button type="button" class="row ex" data-act="example" data-t="${esc(t)}"><code>${esc(t)}</code><span class="cap">${d}</span></button>`).join('') + '</div>';
  }
  const many = rows.length > 1, ok = rows.filter((r) => r.a);
  return `<div style="display:grid;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + `<p class="lbl" style="margin:0">${many ? `Kebaca ${rows.length} catatan` : 'Kebaca kayak gini'}</p>${rows.map((r, i) => ctRow(r, i, many)).join('')}`
    + (ok.length ? `<div style="border-top:1.5px dashed var(--separator);padding-top:10px;display:flex;gap:6px 18px;flex-wrap:wrap">${ctImpact(ok)}</div>` : '') + '</div>';
}
function ctFoot() {
  const ok = ctRows().filter((r) => r.a);
  const tot = ok.reduce((a, r) => a + r.a, 0);
  const lbl = !ok.length ? 'Catat' : ok.length > 1 ? `Catat ${ok.length} sekaligus` : `Catat ${rp(tot)}`;
  return `<span class="cap row hide-s" style="gap:14px"><span class="row" style="gap:5px"><i class="kk">Enter</i>catat</span><span class="row" style="gap:5px"><i class="kk">Esc</i>tutup</span></span>`
    + `<span class="row" style="gap:8px;margin-left:auto"><button type="button" class="btn s sm" data-act="catatClose">Batal</button><button type="button" class="btn p sm" data-act="catatSave"${ok.length ? '' : ' disabled'}>${lbl}</button></span>`;
}
function ctModes() {
  const rows = ctRows(); const auto = rows[0] ? rows[0].k : 'out'; const cur = CT.mode || auto;
  return [['out', '<span class="dot" style="--c:var(--critical)"></span>Uang keluar'], ['in', '<span class="dot" style="--c:var(--positive)"></span>Uang masuk'], ['move', ic('arrow-left-right', 14, 2) + 'Pindah saldo']]
    .map(([m, t]) => pill(t, cur === m, 'ctMode', { m })).join('');
}
function catatPop() {
  LIVE.ctp = ctPreview; LIVE.ctf = ctFoot; LIVE.ctm = ctModes;
  return `<div class="dk-scrim ct-scrim" data-act="catatClose"></div><div class="dk-pop ct-pop" role="dialog" aria-modal="true" aria-label="Catat transaksi">`
    + `<div class="ct-hd only-s"><b style="font-size:17px">Catat</b><button type="button" class="x" data-act="catatClose" aria-label="Tutup">${ic('x', 18, 2.2)}</button></div>`
    + `<label class="dk-cmd ct-in" style="max-width:none;height:54px;box-shadow:inset 0 0 0 2px var(--brand-text);color:var(--ink);font-size:17px">${ic('pencil-line', 18, 2)}<input id="ct-in" class="fi" data-in="ct.text" value="${esc(CT.text)}" placeholder="Abis beli apa? misal kopi 25rb gopay" autocomplete="off" enterkeyhint="done" aria-label="Tulis transaksi"></label>`
    + `<div class="row" style="gap:6px;padding:0 4px;flex-wrap:wrap" data-live="ctm">${ctModes()}</div>`
    + `<div data-live="ctp" style="display:grid;gap:12px">${ctPreview()}</div>`
    + `<p class="cap row" style="gap:6px;padding:0 4px;margin-top:-2px">${ic('lightbulb', 15, 2)}<span>Banyak sekaligus? Pisahin pakai koma, misal <b style="color:var(--ink)">kopi 25rb, krl 6rb</b></span></p>`
    + `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
}
function openCatat(text = '') { CT.open = true; CT.text = text; CT.mode = null; CT.ov = {}; document.getElementById('catat').innerHTML = catatPop(); const i = document.getElementById('ct-in'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); document.body.classList.add('ct-on'); }
function closeCatat() { CT.open = false; const c = document.getElementById('catat'); if (c) c.innerHTML = ''; document.body.classList.remove('ct-on'); }
ACT.catat = () => openCatat();
ACT.catatClose = () => closeCatat();
ACT.ctMode = (el) => { CT.mode = CT.mode === el.dataset.m ? null : el.dataset.m; CT.ov = {}; refreshLive(); };
ACT.example = (el) => { CT.text = el.dataset.t; document.getElementById('ct-in').value = CT.text; CT.ov = {}; refreshLive(); document.getElementById('ct-in').focus(); };
ACT.ctov = (el) => {
  const [, f, i] = el.dataset.k.split('.'); const o = (CT.ov[i] = CT.ov[i] || {});
  if (f === 'when') { const d = addD(today(), +el.value); const n = new Date(); d.setHours(n.getHours(), n.getMinutes()); o.when = +el.value ? d : null; }
  else o[f] = el.value;
  refreshLive();
};
ACT.quick = (el) => { const [c, n, a, w] = QUICK.filter(([, , , w]) => W(w))[+el.dataset.i]; const x = addTx({ k: 'out', a, cat: c, w, n }); S.lastWallet[c] = w; save(); closeCatat(); toast(`${n} ${rp(a)} kecatat dari ${W(w).name}`, () => removeTx(x.id)); rerender(); };
ACT.catatSave = () => {
  const ok = ctRows().filter((r) => r.a); if (!ok.length) return;
  const ids = ok.map((r) => {
    const t = r.when ? iso(r.when) : iso(new Date());
    const x = addTx(r.k === 'move' ? { k: 'move', a: r.a, cat: 'move', w: r.w, to: r.to || (S.wallets.find((w) => w.id !== r.w) || {}).id, n: r.n, t } : { k: r.k, a: r.a, cat: r.cat, w: r.w, n: r.n || CAT[r.cat][0], t });
    if (r.k !== 'move') S.lastWallet[r.cat] = r.w;
    return x.id;
  });
  save(); closeCatat();
  const J = jatah();
  toast(ok.length > 1 ? `${ok.length} catatan kesimpen. Aman hari ini ${rp(Math.max(0, J.left))}` : `${esc(ok[0].n || CAT[ok[0].cat][0])} ${rp(ok[0].a)} kecatat${ok[0].k === 'out' ? `. Aman hari ini ${rp(Math.max(0, J.left))}` : ''}`, () => ids.forEach(removeTx));
  rerender();
};

// ---------- event ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'button')) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault();
  const r = f(el, e);
  if (r === 'render') rerender();
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !(el.tagName === 'SELECT' || el.tagName === 'INPUT')) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  const r = f(el, e); if (r === 'render') rerender();
});
document.addEventListener('input', (e) => {
  const el = e.target; const k = el.dataset && el.dataset.in; if (!k) return;
  if (k === 'ct.text') { CT.text = el.value; CT.ov = {}; refreshLive(); return; }
  if (el.dataset.money) {
    const n = numIn(el.value); UI[k] = String(n);
    if (!/[a-z]/i.test(el.value)) { const pos = el.value.length - el.selectionStart; el.value = fmtIn(n); const p = Math.max(0, el.value.length - pos); el.setSelectionRange(p, p); }
  } else UI[k] = el.value;
  refreshLive();
});
ACT.set = (el) => { UI[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; refreshLive(); };
ACT.setr = (el) => { UI[el.dataset.k] = el.dataset.v ?? el.value; return 'render'; };
ACT.pick = (el) => { UI[el.dataset.k] = el.dataset.v; if (el.dataset.money) { const i = document.querySelector(`[data-in="${el.dataset.k}"]`); if (i) i.value = fmtIn(+el.dataset.v); } refreshLive(); document.querySelectorAll(`[data-act="pick"][data-k="${el.dataset.k}"]`).forEach((b) => { const on = b.dataset.v === el.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
document.addEventListener('keydown', (e) => {
  const t = e.target, typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT';
  if (CT.open) {
    if (e.key === 'Escape') { e.preventDefault(); closeCatat(); return; }
    if (e.key === 'Enter' && t.id === 'ct-in') { e.preventDefault(); ACT.catatSave(); return; }
    if (e.key === 'Tab') { const pop = document.querySelector('.ct-pop'); const f = [...pop.querySelectorAll('input,button,select,[href]')].filter((x) => !x.disabled && x.offsetParent); if (f.length) { if (e.shiftKey && t === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && t === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } }
    return;
  }
  if (e.key === '/' && !typing && ROUTE.name !== 'mulai') { e.preventDefault(); openCatat(); }
  if (e.key === 'Enter' && t.dataset && t.dataset.enter) { const f = ACT[t.dataset.enter]; if (f) { e.preventDefault(); if (f(t, e) === 'render') rerender(); } }
});
window.addEventListener('hashchange', () => { closeCatat(); render(); const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.theme === 'auto') rerender(); });

function boot() {
  load();
  if (!location.hash) location.replace(S.onboarded ? '#beranda' : '#mulai-1');
  render();
}
