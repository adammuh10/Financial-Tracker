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
function toast(msg, undo, icon = 'circle-check', link) { // link opsional: { label, href } jadi tombol aksi
  TOAST = { msg, undo, icon, link, id: uid() };
  const id = TOAST.id;
  paintToast();
  setTimeout(() => { if (TOAST && TOAST.id === id) { TOAST = null; paintToast(); } }, link ? 9000 : undo ? 6500 : 3200);
}
function paintToast() {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = TOAST ? `<div class="ptoast" role="status">${ic(TOAST.icon, 18, 2.2, ' style="color:var(--positive)"')}<span>${TOAST.msg}</span>${TOAST.link ? `<a class="ptoast-a" href="${esc(TOAST.link.href)}" data-act="toastGo">${esc(TOAST.link.label)}</a>` : ''}${TOAST.undo ? '<button type="button" data-act="undo">Urungkan</button>' : ''}</div>` : '';
}
ACT.undo = () => { if (TOAST && TOAST.undo) { TOAST.undo(); save(); TOAST = null; paintToast(); render(); } };
ACT.toastGo = (el) => { TOAST = null; paintToast(); location.hash = el.getAttribute('href'); };

// ---------- kerangka ----------
const NAV = [['Harian', [['house', 'Beranda', 'beranda'], ['receipt-text', 'Transaksi', 'transaksi'], ['calendar-clock', 'Kewajiban', 'kewajiban'], ['wallet', 'Dompet', 'dompet']]],
  ['Rencana', [['target', 'Target', 'target'], ['chart-pie', 'Budget', 'budget'], ['calendar-heart', 'Kalender musiman', 'musim'], ['scale', 'Cek dulu', 'cek'], ['landmark', 'Aset', 'aset']]],
  ['Laporan & data', [['chart-column', 'Laporan', 'laporan'], ['radar', 'Langganan', 'langganan'], ['file-spreadsheet', 'Impor & ekspor', 'data']]]];
// halaman di luar app (tanpa sidebar): landing, daftar/masuk, legal, onboarding
const BARE = new Set(['landing', 'masuk', 'privasi', 'syarat', 'mulai']);
// Logo: kucing gamagerplis, dua matanya "Rp" (garis dari ikon asli, huruf Inter ExtraBold jadi path)
const GM = { out: 'M237 737C222 640 226 520 281 413L299 322L424 414Q512 393 598 414L725 322L743 413C798 520 802 640 787 737', mouth: 'M447 636Q480 688 512 636Q544 688 577 636', eyes: 'M363.8 583H379V561H387.3L399 583H415.6L402.3 558.6C409.4 555.4 413.4 549.1 413.4 540.3C413.4 527.2 404.5 519 390.1 519H363.8ZM379 549V531.3H386.8C394 531.3 397.7 534.3 397.7 540.3C397.7 546.2 394 549 386.9 549ZM422.1 601H437.1V575.3H437.4C439.3 579.6 443.6 583.7 450.9 583.7C461.6 583.7 470.2 575.3 470.2 559.1C470.2 542.2 461.1 534.4 451 534.4C443.3 534.4 439.2 538.9 437.4 543.2H436.9V535H422.1ZM445.8 572C440.1 572 436.7 566.9 436.7 559.1C436.7 551.1 440.1 546.1 445.8 546.1C451.6 546.1 454.7 551.2 454.7 559.1C454.7 566.9 451.5 572 445.8 572Z M553.8 583H569V561H577.3L589 583H605.6L592.3 558.6C599.4 555.4 603.4 549.1 603.4 540.3C603.4 527.2 594.5 519 580.1 519H553.8ZM569 549V531.3H576.8C584 531.3 587.7 534.3 587.7 540.3C587.7 546.2 584 549 576.9 549ZM612.1 601H627.1V575.3H627.4C629.3 579.6 633.6 583.7 640.9 583.7C651.6 583.7 660.2 575.3 660.2 559.1C660.2 542.2 651.1 534.4 641 534.4C633.3 534.4 629.2 538.9 627.4 543.2H626.9V535H612.1ZM635.8 572C630.1 572 626.7 566.9 626.7 559.1C626.7 551.1 630.1 546.1 635.8 546.1C641.6 546.1 644.7 551.2 644.7 559.1C644.7 566.9 641.5 572 635.8 572Z' };
const gmark = (ink = '#FAF6ED', s = 24, vb = '132 172 760 760') => `<svg width="${s}" height="${s}" viewBox="${vb}" aria-hidden="true"><path d="${GM.out}" fill="none" style="stroke:${ink}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/><path d="${GM.mouth}" fill="none" style="stroke:${ink}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="${GM.eyes}" style="fill:${ink}"/></svg>`;
const G = (s = 32, bg = 'var(--brand)', ink = '#FAF6ED') => `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .31)}px;background:${bg}">${gmark(ink, s)}</span>`;
function sidebar() {
  const on = ROUTE.path.split('-')[0];
  const nBill = billsDue().filter((b) => diffD(b.next, today()) <= 7).length;
  let h = `<a class="dk-logo" href="#beranda">${G(36)}<b>Gaboncosplis</b></a>`;
  for (const [sec, items] of NAV) {
    h += `<p class="dk-sec">${sec}</p>`;
    for (const [i, t, r] of items) {
      const n = r === 'kewajiban' && nBill ? `<span class="badge w">${nBill}</span>` : r === 'aset' && !isPro() ? '<span class="badge pro">Pro</span>' : '';
      h += `<a class="dk-nav${on === r ? ' on' : ''}" href="#${r}"${on === r ? ' aria-current="page"' : ''}>${ic(i, 19, 2)}${t}${n ? `<span class="n">${n}</span>` : ''}</a>`;
    }
  }
  if (!isPro()) h += `<a class="dk-pro" href="#pro"><span class="row" style="gap:6px">${ic('sparkles', 16, 2)}<b style="font-size:14px">Gaboncosplis Pro</b></span><p style="font-size:13px;line-height:17px">${trialOver() ? 'Masa coba udah habis. Datamu aman, yang lewat batas jadi baca-saja.' : 'Cek keputusan besar, target tanpa batas, aset, mode berdua.'}</p><span class="btn sm" style="background:#111113;color:#fff;justify-self:start;min-height:32px">${trialOver() ? 'Lanjut Pro' : 'Coba 7 hari'}</span></a>`;
  h += `<div class="dk-me"${isPro() ? ' style="margin-top:auto"' : ''}><span class="dk-av">${esc(S.user.name[0] || '?')}</span><div style="flex:1"><b style="font-size:14px">${esc(S.user.name)}</b><p class="cap">${planName()}</p></div><a class="x" href="#akun" aria-label="Akun dan pengaturan" style="width:34px;height:34px;background:none">${ic('settings', 18, 2)}</a></div>`;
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
  return `<header class="wh dk-mh"><a href="#beranda" class="wh-logo">${G(34)}<b>Gaboncosplis</b></a><div class="wh-r"><button type="button" class="btn p sm" data-act="catat" style="min-height:38px;padding:0 14px">${ic('plus', 16, 2.6)}Catat</button>`
    + `<a class="wh-menu" href="#pengingat" aria-label="Pengingat" style="position:relative">${ic('bell', 21, 2)}${unread() ? '<span style="position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:var(--critical)"></span>' : ''}</a>`
    + (menu ? `<a class="wh-menu" href="#beranda" aria-label="Tutup menu">${ic('x', 22, 2.2)}</a>` : `<a class="wh-menu" href="#menu" aria-label="Buka menu">${ic('menu', 22, 2.2)}</a>`) + '</div></header>';
}

// ---------- router ----------
const ROUTES = [
  [/^beranda$/, 'beranda'], [/^ngitung$/, 'ngitung'], [/^transaksi$/, 'transaksi'], [/^transaksi-(\w+)$/, 'txdetail'],
  [/^dompet$/, 'dompet'], [/^dompet-tambah$/, 'dompetTambah'], [/^dompet-baru$/, 'dompetBaru'], [/^dompet-(\w+)$/, 'dompetDetail'], [/^pindah$/, 'pindah'],
  [/^kewajiban$/, 'kewajiban'], [/^kewajiban-tambah$/, 'kewajibanTambah'], [/^lunas-(\w+)$/, 'lunas'], [/^kewajiban-(\w+)$/, 'kewajiban'],
  [/^target$/, 'target'], [/^target-baru$/, 'targetBaru'], [/^musim$/, 'musim'], [/^target-(\w+)$/, 'target'],
  [/^budget$/, 'budget'], [/^laporan$/, 'laporan'], [/^langganan$/, 'langganan'], [/^aset$/, 'aset'], [/^aset-tambah$/, 'asetTambah'],
  [/^cek$/, 'cek'], [/^cek-(barang|resign|kos|keluarga)$/, 'cekJenis'], [/^nyasar-(\w+)$/, 'nyasar'],
  [/^data$/, 'data'], [/^menu$/, 'menu'], [/^akun$/, 'akun'], [/^situasi$/, 'situasi'], [/^berdua$/, 'berdua'], [/^privasi-data$/, 'privasiData'], [/^hapus-akun$/, 'hapusAkun'],
  [/^pro$/, 'pro'], [/^pengingat$/, 'pengingat'], [/^mulai-(\d)$/, 'mulai'],
  [/^landing$/, 'landing'], [/^masuk$/, 'masuk'], [/^privasi$/, 'privasi'], [/^syarat$/, 'syarat'],
];
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '').replace(/\/$/, '').replace(/\//g, '-'); // nama polos kayak #kewajiban-spl
  for (const [re, name] of ROUTES) { const m = h.match(re); if (m) return { name, p: m.slice(1), path: h }; }
  return h ? { name: 'notfound', p: [], path: h } : { name: 'beranda', p: [], path: 'beranda' };
}
function go(path) { location.hash = '#' + path; }

function render(keepScroll) {
  const app = document.getElementById('app');
  const prev = ROUTE.path;
  ROUTE = parseHash();
  if (!S.onboarded && !BARE.has(ROUTE.name)) { location.replace('#mulai-1'); return; }
  if (prev !== ROUTE.path) { UI = {}; keepScroll = false; }
  LIVE = {};
  document.documentElement.dataset.theme = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.theme;
  const fn = PAGES[ROUTE.name] || PAGES.notfound || PAGES.beranda;
  const y = window.scrollY;
  const body = fn(...ROUTE.p);
  if (ROUTE.name === 'mulai') app.innerHTML = `<div class="onb">${body}</div><div id="toast"></div>`;
  else if (BARE.has(ROUTE.name)) app.innerHTML = `<div class="bare">${body}</div><div id="toast"></div>`;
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
  return typeof ctBill === 'function' ? rows.map(ctBill) : rows;
}
function ctImpact(rows) {
  const J = jatah();
  const spend = rows.filter((r) => r.k === 'out' && r.a && !r.bill).reduce((a, r) => a + r.a, 0);
  const inc = rows.filter((r) => r.k === 'in' && r.a).reduce((a, r) => a + r.a, 0);
  const out = [];
  if (spend) {
    const left = J.left - spend;
    out.push(left >= 0 ? [ic('wallet', 15, 2), `Jatah hari ini tinggal <b style="color:var(--ink)">${rp(left)}</b>`] : [ic('triangle-alert', 15, 2, ' style="color:var(--critical)"'), `Lewat jatah hari ini <b class="out">${rp(-left)}</b>. Besok jatahnya nyesuaiin.`]);
    const c = rows.find((r) => r.k === 'out' && !r.bill && S.budget[r.cat]);
    if (c) { const p = period(); const used = spentBy(p.start, p.next, (x) => isSpend(x) && x.cat === c.cat) + rows.filter((r) => r.k === 'out' && r.cat === c.cat).reduce((a, r) => a + r.a, 0); const sisa = S.budget[c.cat] - used; out.push([ic('chart-pie', 15, 2), sisa >= 0 ? `Budget ${CAT[c.cat][0].toLowerCase()} sisa ${rb(sisa)}` : `Budget ${CAT[c.cat][0].toLowerCase()} lewat ${rb(-sisa)}`]); }
  }
  if (inc) { const p = period(); out.push([ic('trending-up', 15, 2, ' style="color:var(--positive)"'), `Jatah harian naik jadi sekitar <b style="color:var(--ink)">${rb(Math.floor((J.free + inc) / p.left / 500) * 500)}</b>`]); }
  if (rows.some((r) => r.k === 'move')) out.push([ic('info', 15, 2), 'Pindah saldo nggak ngubah jatah, uangnya cuma pindah tempat.']);
  if (typeof ctBillImpact === 'function') out.push(...ctBillImpact(rows, J));
  const jk = jamKerja(rows.filter((r) => r.k === 'out' && r.a).reduce((a, r) => a + r.a, 0));
  if (jk) out.push([ic('clock', 15, 2), `Setara <b style="color:var(--ink)">${jk.replace('≈ ', '')}</b>`]);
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
        .map(([t, d]) => `<button type="button" class="row ex" data-act="example" data-t="${esc(t)}"><code>${esc(t)}</code><span class="cap">${d}</span></button>`).join('')
      + `<p class="cap row" style="gap:6px;margin-top:4px">${ic('lightbulb', 15, 2)}<span>Banyak sekaligus? Pisahin pakai koma, misal <b style="color:var(--ink)">kopi 25rb, krl 6rb</b></span></p></div>`;
  }
  const many = rows.length > 1, ok = rows.filter((r) => r.a);
  return `<div style="display:grid;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + `<p class="lbl" style="margin:0">${many ? `Kebaca ${rows.length} catatan` : 'Kebaca kayak gini'}</p>${rows.map((r, i) => ctRow(r, i, many)).join('')}`
    + (ok.length ? `<div style="border-top:1.5px dashed var(--separator);padding-top:10px;display:flex;gap:6px 18px;flex-wrap:wrap">${ctImpact(ok)}</div>` : '') + '</div>';
}
const ymd = (d) => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function cfVals() {
  const k = val('cf.k', 'out'), cats = k === 'in' ? IN_CATS : OUT_CATS;
  let cat = val('cf.cat', ''); if (!cats.includes(cat)) cat = k === 'in' ? 'gaji' : 'makan';
  const bank = (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id;
  const w = W(val('cf.w')) ? val('cf.w') : k === 'out' ? (W('gopay') ? 'gopay' : S.wallets[0].id) : bank;
  let to = val('cf.to'); if (!W(to) || to === w) to = (S.wallets.find((x) => x.id !== w) || {}).id;
  return { k, cat, w, to, a: numIn(val('cf.a')), n: val('cf.n', '').trim(), d: val('cf.d', ymd(today())) };
}
function cfForm() {
  const f = cfVals(), move = f.k === 'move';
  const wo = S.wallets.map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const sel = (k, opts, cur, l) => `<label class="inp fsel-w">${selectBox(k, opts, cur, l, 'cfSet')}</label>`;
  const kinds = [['out', '<span class="dot" style="--c:var(--critical)"></span>Uang keluar'], ['in', '<span class="dot" style="--c:var(--positive)"></span>Uang masuk'], ['move', ic('arrow-left-right', 14, 2) + 'Pindah saldo']]
    .map(([m, t]) => pill(t, f.k === m, 'cfKind', { m })).join('');
  return `<div class="row" style="gap:6px;padding:0 4px;flex-wrap:wrap">${kinds}</div>`
    + `<div style="display:grid;gap:14px;padding:14px 16px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + fld('Nominal', moneyIn('cf.a', '0', true, 'Nominal'))
    + `<div class="g2" style="gap:14px">` + (move ? fld('Dari', sel('cf.w', wo, f.w, 'Dari dompet')) + fld('Ke', sel('cf.to', wo.filter(([id]) => id !== f.w), f.to, 'Ke dompet'))
      : fld('Kategori', sel('cf.cat', catOpts(f.k), f.cat, 'Kategori')) + fld(f.k === 'in' ? 'Masuk ke' : 'Dompet', sel('cf.w', wo, f.w, 'Dompet'))) + '</div>'
    + `<div class="g2" style="gap:14px">${fld('Tanggal', `<label class="inp"><input class="fi" type="date" data-in="cf.d" value="${esc(f.d)}" max="${ymd(today())}" aria-label="Tanggal"></label>`)}${fld('Catatan (boleh kosong)', textIn('cf.n', move ? 'misal: Top up' : f.k === 'in' ? 'misal: Gaji Desember' : 'misal: Makan siang', 'Catatan', { max: 40 }))}</div></div>`;
}
function cfSave() {
  const f = cfVals(); if (!f.a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (f.k === 'move' && !f.to) { toast('Butuh dua dompet buat pindah saldo', null, 'circle-alert'); return; }
  const now = new Date(); let d = new Date(f.d + 'T00:00'); if (isNaN(d) || sameD(d, now)) d = now; else d.setHours(now.getHours(), now.getMinutes());
  const n = f.n || (f.k === 'move' ? 'Top up ' + W(f.to).name : CAT[f.cat][0]);
  const x = addTx(f.k === 'move' ? { k: 'move', a: f.a, cat: 'move', w: f.w, to: f.to, n, t: iso(d) } : { k: f.k, a: f.a, cat: f.cat, w: f.w, n, t: iso(d) });
  if (f.k !== 'move') S.lastWallet[f.cat] = f.w;
  save(); closeCatat();
  const J = jatah();
  toast(`${esc(n)} ${rp(f.a)} kecatat${f.k === 'out' ? `. Aman hari ini ${rp(Math.max(0, J.left))}` : ''}`, () => removeTx(x.id), undefined, typeof nyasarLink === 'function' ? nyasarLink([x.id]) : null);
  rerender();
}
function ctFoot() {
  const ok = CT.form ? (cfVals().a ? [{ a: cfVals().a }] : []) : ctRows().filter((r) => r.a);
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
  LIVE.ctf = ctFoot;
  const segB = (t, on) => `<button type="button" data-act="ctForm" aria-pressed="${on}" style="display:inline-flex;align-items:center;gap:6px;border:0;font:inherit;font-size:14px;font-weight:600;min-height:32px;padding:0 12px;border-radius:9px;cursor:pointer;background:${on ? 'var(--surface)' : 'transparent'};color:${on ? 'var(--ink)' : 'var(--ink-3)'};${on ? 'box-shadow:0 1px 3px rgba(0,0,0,.14)' : ''}">${t}</button>`;
  const tabs = `<div class="between" style="gap:12px;padding:0 4px;flex-wrap:wrap"><b style="font-size:17px">Catat</b><span class="row" style="gap:8px;margin-left:auto"><span role="group" aria-label="Cara nyatet" style="display:inline-flex;gap:2px;padding:3px;border-radius:12px;background:var(--fill)">${segB(ic('pencil-line', 14, 2) + 'Ketik cepat', !CT.form)}${segB(ic('receipt-text', 14, 2) + 'Isi form', !!CT.form)}</span><button type="button" class="x only-s" data-act="catatClose" aria-label="Tutup">${ic('x', 18, 2.2)}</button></span></div>`;
  const shell = `<div class="dk-scrim ct-scrim" data-act="catatClose"></div><div class="dk-pop ct-pop" role="dialog" aria-modal="true" aria-label="Catat transaksi">`
    + tabs;
  if (CT.form) return shell + cfForm() + `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
  LIVE.ctp = ctPreview; LIVE.ctm = ctModes;
  return shell
    + `<label class="dk-cmd ct-in" style="max-width:none;height:54px;box-shadow:inset 0 0 0 2px var(--brand-text);color:var(--ink);font-size:17px">${ic('pencil-line', 18, 2)}<input id="ct-in" class="fi" data-in="ct.text" value="${esc(CT.text)}" placeholder="Abis beli apa? misal kopi 25rb gopay" autocomplete="off" enterkeyhint="done" aria-label="Tulis transaksi"></label>`
    + `<div class="row" style="gap:8px;padding:0 4px;flex-wrap:wrap"><span class="cap" style="font-weight:600">Jenis</span><div class="row" style="gap:6px;flex-wrap:wrap" data-live="ctm">${ctModes()}</div></div>`
    + `<div data-live="ctp" style="display:grid;gap:12px">${ctPreview()}</div>`
    + `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
}
function ctFocus(sel) {
  const i = (sel && document.querySelector(`.ct-pop ${sel}`)) || document.getElementById('ct-in') || document.querySelector('.ct-pop [data-in="cf.a"]');
  if (!i) return; i.focus(); if (i.setSelectionRange && i.type !== 'date') try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* select */ }
}
function paintCatat(sel) { document.getElementById('catat').innerHTML = catatPop(); ctFocus(sel); }
function openCatat(text = '') { CT.open = true; CT.text = text; CT.mode = null; CT.ov = {}; if (text) CT.form = false; Object.keys(UI).forEach((k) => { if (k.startsWith('cf.')) delete UI[k]; }); paintCatat(); document.body.classList.add('ct-on'); }
ACT.ctForm = () => {
  const toForm = !CT.form;
  if (toForm) { const r = ctRows()[0]; if (r) { UI['cf.k'] = r.k; if (r.a) UI['cf.a'] = String(r.a); if (r.cat && r.k !== 'move') UI['cf.cat'] = r.cat; if (r.w) UI['cf.w'] = r.w; if (r.to) UI['cf.to'] = r.to; if (r.n) UI['cf.n'] = r.n; if (r.when) UI['cf.d'] = ymd(r.when); } }
  CT.form = toForm; paintCatat();
};
ACT.cfKind = (el) => { UI['cf.k'] = el.dataset.m; delete UI['cf.cat']; delete UI['cf.w']; paintCatat(); };
ACT.cfSet = (el) => { UI[el.dataset.k] = el.value; paintCatat(`[data-k="${el.dataset.k}"]`); };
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
  if (CT.form) return cfSave();
  const ok = ctRows().filter((r) => r.a); if (!ok.length) return;
  const ids = ok.map((r) => {
    const t = r.when ? iso(r.when) : iso(new Date());
    const x = r.bill ? payBill(r.bill, r.w, r.a).x : addTx(r.k === 'move' ? { k: 'move', a: r.a, cat: 'move', w: r.w, to: r.to || (S.wallets.find((w) => w.id !== r.w) || {}).id, n: r.n, t } : { k: r.k, a: r.a, cat: r.cat, w: r.w, n: r.n || CAT[r.cat][0], t });
    if (r.k !== 'move') S.lastWallet[r.cat] = r.w;
    return x.id;
  });
  save(); closeCatat();
  const J = jatah();
  toast(ok.length > 1 ? `${ok.length} catatan kesimpen. Aman hari ini ${rp(Math.max(0, J.left))}` : `${esc(ok[0].n || CAT[ok[0].cat][0])} ${rp(ok[0].a)} kecatat${ok[0].k === 'out' ? `. Aman hari ini ${rp(Math.max(0, J.left))}` : ''}`, () => ids.forEach(removeTx), undefined, typeof nyasarLink === 'function' ? nyasarLink(ids) : null);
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
    if (e.key === 'Enter' && CT.form && t.tagName === 'INPUT') { e.preventDefault(); ACT.catatSave(); return; }
    if (e.key === 'Tab') { const pop = document.querySelector('.ct-pop'); const f = [...pop.querySelectorAll('input,button,select,[href]')].filter((x) => !x.disabled && x.offsetParent); if (f.length) { if (e.shiftKey && t === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && t === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } }
    return;
  }
  if (e.key === '/' && !typing && !BARE.has(ROUTE.name)) { e.preventDefault(); openCatat(); }
  if (e.key === 'Enter' && t.dataset && t.dataset.enter) { const f = ACT[t.dataset.enter]; if (f) { e.preventDefault(); if (f(t, e) === 'render') rerender(); } }
});
window.addEventListener('hashchange', () => { closeCatat(); render(); const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.theme === 'auto') rerender(); });

function boot() {
  load();
  if (!location.hash) location.replace(S.onboarded ? '#beranda' : '#mulai-1');
  render();
}
