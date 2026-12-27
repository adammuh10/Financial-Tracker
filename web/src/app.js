/* Gaboncosplis: kerangka, router, event, Catat */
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
function refreshLive() {
  document.querySelectorAll('[data-live]').forEach((el) => { const f = LIVE[el.dataset.live]; if (!f) return; const h = f(); if (window.morphdom) { const add = morphTo(el, h); moAfter(el, { added: add }); } else el.innerHTML = h; });
  if (typeof rebalance === 'function') rebalance();
}
const val = (k, d = '') => (UI[k] ?? d);
function numIn(s) {
  s = String(s ?? '').toLowerCase().trim(); if (!s) return 0;
  if (/(rb|ribu|k|jt|juta)\b/.test(s)) { const p = parseAmount(' ' + s + ' '); return p ? p.v : 0; }
  return parseInt(s.replace(/[^\d]/g, ''), 10) || 0;
}
const fmtIn = (n) => n ? nf.format(n) : '';
function moneyIn(key, ph = '0', big = true, extra = '') {
  return `<label class="inp f" style="${big ? 'font-size:22px;font-weight:700;min-height:56px' : 'font-size:17px;font-weight:600'}"><span style="color:var(--ink-3)">Rp</span><input class="fi num" inputmode="numeric" autocomplete="off" data-in="${key}" data-money="1" value="${esc(fmtIn(numIn(val(key))))}" placeholder="${ph}" aria-label="${esc(extra || 'Nominal')}"></label>`;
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

// muat script tambahan pas dibutuhin aja (misal pembuat gambar rapor)
const NEED = {};
function needScript(src) {
  return NEED[src] || (NEED[src] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { delete NEED[src]; no(new Error(src)); }; document.head.appendChild(e); }));
}

// ---------- unduh file ----------
// Di hosting sendiri: <a download> biasa. Kalau dibuka di halaman Claude (frame-nya nolak unduhan langsung),
// lewat kapabilitas downloads. Hasil: 'ok' | 'batal' | 'na' (tampilan ini nggak bisa ngunduh)
const diClaude = () => typeof window.claude?.use === 'function';
let DLNS = null;
const dlNs = () => DLNS || (DLNS = Promise.resolve().then(() => window.claude.use('downloads')).catch(() => null));
async function unduhFile(name, data) {
  if (diClaude()) {
    const ns = await dlNs(); if (!ns) return 'na';
    try { await ns.save({ filename: name, data }); return 'ok'; }
    catch (e) { return e && e.code === 'declined' ? 'batal' : 'na'; }
  }
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'ok';
}
const unduhNa = () => toast('Unduhan belum bisa di sini. Buka websitenya langsung ya', null, 'circle-alert');

// ---------- popup sukses (toast) ----------
// Judul = kalimat pertama (tebal), detail = sisanya. Ikon centang hijau = berhasil, kuning = peringatan, abu = dihapus.
const TONE = { flame: 'streak', 'circle-alert': 'warn', 'trash-2': 'del', 'log-out': 'del', 'bell-off': 'del', info: 'info', lock: 'info', mail: 'info', fingerprint: 'info' };
const TKUC = { ok: 'k-jempol', del: 'k-buang', warn: 'k-mikir' }; // maskot di popup: berhasil, dihapus, peringatan
function toast(msg, undo, icon = 'circle-check', link) { // link opsional: { label, href } jadi tombol aksi
  if (icon === 'circle-check' && /\bdihapus\b/.test(msg)) icon = 'trash-2';
  TOAST = { msg, undo, icon, link, id: uid() }; MO.toastN++;
  const id = TOAST.id;
  paintToast();
  setTimeout(() => { if (TOAST && TOAST.id === id) { TOAST = null; paintToast(); } }, link ? 9000 : undo ? 6500 : 3600);
}
function toastParts(msg) {
  const m = String(msg).match(/^(.+?[.!])\s+(.+)$/s);
  return m && !/<[^>]*$/.test(m[1]) ? [m[1].replace(/[.]$/, ''), m[2]] : [String(msg).replace(/[.]$/, ''), ''];
}
function paintToast() {
  const el = document.getElementById('toast');
  if (!el) return;
  const cur = el.firstElementChild;
  if (TOAST && cur && cur.dataset.id === String(TOAST.id)) return;
  if (!TOAST) {
    if (!cur || cur.classList.contains('m-gone')) return;
    if (moOff()) { el.innerHTML = ''; return; }
    cur.classList.add('m-gone'); setTimeout(() => { if (cur.isConnected && cur.classList.contains('m-gone')) cur.remove(); }, 180); return;
  }
  const tone = TONE[TOAST.icon] || 'ok', [t, d] = toastParts(TOAST.msg);
  const acts = (TOAST.link ? `<a class="ptoast-a" href="${esc(TOAST.link.href)}" data-act="toastGo">${esc(TOAST.link.label)}</a>` : '') + (TOAST.undo ? '<button type="button" data-act="undo">Urungkan</button>' : '');
  const dur = TOAST.link ? 9000 : TOAST.undo ? 6500 : 3600; // garis bawah = sisa waktu buat urungkan
  const kuc = TOAST.icon === 'users' ? 'k-pasangan' : TKUC[tone]; // pasangan gabung: maskot berdua
  el.innerHTML = `<div class="ptoast pt-${tone} m-tin" data-id="${TOAST.id}" role="status">${kuc ? `<span class="pt-k">${ilu(kuc, 60, { box: 1, eager: 1 })}</span>` : `<span class="pt-ic">${ic(TOAST.icon === 'circle-check' ? 'check' : TOAST.icon, 20, tone === 'ok' ? 3 : 2.4)}</span>`}<div class="pt-tx"><b>${t}</b>${d ? `<span>${d}</span>` : ''}</div>${acts ? `<div class="pt-act">${acts}</div>` : ''}${acts ? `<i class="pt-bar" style="animation-duration:${dur}ms"></i>` : ''}</div>`;
  const tt = el.firstElementChild; if (tt) tt.addEventListener('animationend', () => tt.classList.remove('m-tin'), { once: true });
}
ACT.undo = () => { if (TOAST && TOAST.undo) { TOAST.undo(); save(); TOAST = null; paintToast(); rerender(); } };
ACT.toastGo = (el) => { TOAST = null; paintToast(); location.hash = el.getAttribute('href'); };

// ---------- konfirmasi sebelum hapus ----------
let ASK = null; // { t: judul, d: akibatnya, yes: label tombol, go: fungsi yang jalan kalau setuju }
function ask(o) { ASK = o; TOAST = null; paintToast(); paintAsk(); const b = document.querySelector('#ask .ask-box'); if (b) b.focus({ preventScroll: true }); }
function paintAsk() {
  const el = document.getElementById('ask'); if (!el) return;
  if (!ASK) { el.innerHTML = ''; return; }
  // kepala merah + ikon gede (jelas ini bahaya), judul di tengah, dua tombol sama lebar: Batal kiri, Hapus merah kanan
  el.innerHTML = `<div class="ask-scrim" data-act="askNo"></div><div class="ask-box" tabindex="-1" role="alertdialog" aria-modal="true" aria-labelledby="ask-t" aria-describedby="ask-d">`
    + `<div class="ask-hd"><i class="ask-dot" style="left:18%;top:28%"></i><i class="ask-dot" style="right:16%;top:22%"></i><i class="ask-dot sm" style="right:28%;bottom:20%"></i>${!ASK.icon || ASK.icon === 'trash-2' ? `<span class="ask-k">${ilu('k-buang', 112, { eager: 1 })}</span>` : `<span class="ask-ic">${ic(ASK.icon, 28, 2.2)}</span>`}</div>`
    + `<div class="ask-bd"><b id="ask-t">${ASK.t}</b>${ASK.d ? `<p id="ask-d">${ASK.d}</p>` : ''}</div>`
    + `<div class="ask-act"><button type="button" class="ask-no" data-act="askNo">Batal</button><button type="button" class="ask-yes" data-act="askYes">${ic(ASK.icon || 'trash-2', 18, 2.2)}${ASK.yes || 'Hapus'}</button></div></div>`;
}
ACT.askNo = () => { ASK = null; paintAsk(); };
ACT.askYes = () => { const a = ASK; ASK = null; paintAsk(); if (!a) return; const r = a.go(); if (r === 'render') rerender(); return r && typeof r.then === 'function' ? r : undefined; };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ASK) { ASK = null; paintAsk(); } });
// Semua aksi hapus data lewat dialog ini dulu. Teksnya dibikin dari data yang mau dihapus.
const nmW = (id) => (S.wallets.find((w) => w.id === id) || {}).name || 'dompet';
const KONFIRM = {
  txDel: (el) => { const x = S.tx.find((t) => t.id === el.dataset.id); return x && { t: `Hapus ${esc(x.n)}?`, d: `Catatan ${rp(x.a)} hilang, saldo ${esc(nmW(x.w))} dibalikin.` }; },
  wDel: (el) => { const w = S.wallets.find((x) => x.id === el.dataset.id); return w && S.wallets.length > 1 && { t: `Hapus dompet ${esc(w.name)}?`, d: 'Transaksinya tetap ada di catatan.' }; },
  billDel: (el) => { const b = S.bills.find((x) => x.id === el.dataset.id); return b && { t: `Hapus ${esc(b.name)}?`, d: 'Nggak dikunci lagi dari jatah harianmu.' }; },
  p11Del: (el) => { const g = S.grup.find((x) => x.id === el.dataset.g); return g && { t: `Hapus grup ${esc(g.name)}?`, d: 'Saldo grupnya ikut hilang. Transaksi di dompetmu tetap ada.' }; },
  p12clr: () => ({ t: 'Hapus riwayat tanya?', d: 'Semua pertanyaan dan jawabannya hilang.' }),
  tDel: (el) => { const t = !lockedIds('target').has(el.dataset.id) && S.targets.find((x) => x.id === el.dataset.id); return t && { t: `Hapus target ${esc(t.name)}?`, d: t.saved ? `Catatan setoran ${rp(t.saved)} ikut kehapus.` : 'Targetnya hilang dari daftar.' }; },
  asDel: () => { const a = S.assets.find((x) => x.id === ASET_EDIT); return a && { t: `Hapus aset ${esc(a.name)}?`, d: 'Kekayaan bersihmu dihitung ulang.' }; },
  ckDel: () => ({ t: 'Hapus hasil cek ini?', d: 'Hitungannya hilang dari daftar.' }),
  p5xDel: (el) => { const x = (S.user.extra || []).find((v) => v.id === el.dataset.id); return x && { t: `Hapus ${esc(x.n)}?`, d: 'Pemasukan ini nggak dihitung lagi.' }; },
  p5impDel: (el) => { const n = S.tx.filter((x) => x.imp === el.dataset.id).length; return { t: `Hapus ${n} transaksi hasil impor?`, d: 'Catatan yang kamu tulis sendiri tetap aman.' }; },
  p8RuDel: (el) => { const r = (S.rutin || []).find((x) => x.id === el.dataset.id); return r && { t: `Hapus rutin ${esc(r.n)}?`, d: 'Transaksi yang udah kecatat tetap ada. Uang yang dikunci balik ke jatah.' }; },
  p9AcDel: (el) => { const a = (S.acara || []).find((x) => x.id === el.dataset.id); return a && { t: `Hapus acara ${esc(a.name)}?`, d: 'Transaksinya tetap ada di catatan.' }; },
  p5leave: () => S.duo.status === 'on'
    ? { t: 'Keluar dari mode berdua?', d: `Data bareng berhenti kebagi ke ${esc(S.duo.name || 'pasanganmu')}.`, yes: 'Keluar', icon: 'log-out' }
    : { t: 'Batalin undangan?', d: 'Link undangannya nggak bisa dipakai lagi.', yes: 'Batalin', icon: 'x' },
};
function pasangKonfirmasi() {
  for (const [k, mk] of Object.entries(KONFIRM)) {
    const asli = ACT[k]; if (!asli) continue;
    ACT[k] = (el, ev) => { const o = mk(el); if (!o) return asli(el, ev); ask({ ...o, go: () => asli(el, ev) }); };
  }
}

// ---------- kerangka ----------
const NAV = [['Harian', [['house', 'Beranda', 'beranda'], ['calendar-range', 'Sampai gajian', 'sampai'], ['receipt-text', 'Transaksi', 'transaksi'], ['users', 'Patungan', 'patungan'], ['calendar-clock', 'Kewajiban', 'kewajiban'], ['wallet', 'Dompet', 'dompet']]],
  ['Rencana', [['target', 'Target', 'target'], ['chart-pie', 'Budget', 'budget'], ['calendar-heart', 'Kalender musiman', 'musim'], ['scale', 'Cek dulu', 'cek'], ['landmark', 'Aset', 'aset']]],
  ['Laporan', [['chart-column', 'Laporan', 'laporan'], ['radar', 'Langganan', 'langganan']]]];
// halaman di luar app (tanpa sidebar): landing, daftar/masuk, legal, onboarding
const BARE = new Set(['landing', 'masuk', 'privasi', 'syarat', 'mulai']);
// Logo: kucing gamagerplis, dua matanya "Rp" (garis dari ikon asli, huruf Inter ExtraBold jadi path)
const GM = { head: 'M 44 148.88 C 40.4 125.6 41.36 96.8 54.56 71.12 L 57.48 56.34 Q 58.88 49.28 64.68 53.55 L 85.79 69.08 Q 88.88 71.36 92.61 70.47 Q 110 66.32 126.91 70.45 Q 130.64 71.36 133.75 69.11 L 155.29 53.5 Q 161.12 49.28 162.52 56.34 L 165.44 71.12 C 178.64 96.8 179.6 125.6 176 148.88 C 173.12 171.2 145.52 180.8 110 180.8 C 74.48 180.8 46.88 171.2 44 148.88Z', ears: 'M 61.28 61.28 L 76.4 72.32 L 60.08 72.8Z M 158.72 61.28 L 143.6 72.32 L 159.92 72.8Z', mouth: 'M 94.4 124.64 Q 102.32 137.12 110 124.64 Q 117.68 137.12 125.6 124.64', rp: 'M159.17 175.75H163.48V169.49H165.82L169.15 175.75H173.88L170.08 168.8C172.1 167.9 173.24 166.12 173.24 163.6C173.24 159.89 170.72 157.56 166.61 157.56H159.17ZM163.48 166.08V161.05H165.7C167.73 161.05 168.78 161.91 168.78 163.6C168.78 165.3 167.73 166.08 165.71 166.08ZM175.71 180.85H179.97V173.54H180.07C180.6 174.77 181.81 175.95 183.9 175.95C186.93 175.95 189.37 173.56 189.37 168.94C189.37 164.15 186.79 161.93 183.92 161.93C181.75 161.93 180.58 163.21 180.07 164.45H179.92V162.1H175.71ZM182.45 172.62C180.82 172.62 179.87 171.17 179.87 168.94C179.87 166.68 180.82 165.26 182.45 165.26C184.1 165.26 184.99 166.72 184.99 168.94C184.99 171.16 184.08 172.62 182.45 172.62Z' };
/* logo kucing Gaboncosplis (opsi 01): kepala krem, muka ikut warna latar, koin Rp rose di pojok */
const gmark = (ink = '#FAF6ED', s = 24, face = 'var(--brand)', vb = '0 0 240 240') => `<svg width="${s}" height="${s}" viewBox="${vb}" aria-hidden="true"><path d="${GM.head}" style="fill:${ink}"/><path d="${GM.ears}" fill="#E08A74" stroke="#E08A74" stroke-width="5" stroke-linejoin="round"/><circle cx="86.96" cy="107.6" r="7.2" style="fill:${face}"/><circle cx="132.56" cy="107.6" r="7.2" style="fill:${face}"/><path d="${GM.mouth}" fill="none" style="stroke:${face}" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="174" cy="168" r="36" style="fill:${face}"/><circle cx="174" cy="168" r="30" fill="#E08A74"/><circle cx="174" cy="168" r="24.5" fill="none" stroke="#FAF6ED" stroke-width="2.4" opacity=".55"/><path d="${GM.rp}" fill="#FAF6ED"/></svg>`;
const G = (s = 32, bg = 'var(--brand)', ink = '#FAF6ED') => `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px;background:${bg}">${gmark(ink, s, bg)}</span>`;
// sub-halaman yang nyalain menu induknya
const NAV_PARENT = { lunas: 'kewajiban', rutin: 'transaksi', acara: 'budget', bayar: 'dompet' };
function sidebar() {
  const on = NAV_PARENT[ROUTE.path.split('-')[0]] || ROUTE.path.split('-')[0];
  const nBill = billsDue().filter((b) => diffD(b.next, today()) <= 7).length;
  let h = `<a class="dk-logo" href="#beranda" title="Gaboncosplis">${G(36)}<b>Gaboncosplis</b></a>`;
  for (const [sec, items] of NAV) {
    h += `<p class="dk-sec">${sec}</p>`;
    for (const [i, t, r] of items) {
      const n = r === 'kewajiban' && nBill ? `<span class="badge w">${nBill}</span>` : r === 'aset' && !isPro() ? '<span class="badge pro">Pro</span>' : '';
      h += `<a class="dk-nav${on === r ? ' on' : ''}" href="#${r}"${on === r ? ' aria-current="page"' : ''} title="${t}">${ic(i, 19, 2)}<span class="dk-t">${t}</span>${n ? `<span class="n">${n}</span>` : ''}</a>`;
    }
  }
  if (!isPro()) h += `<a class="dk-pro" href="#pro" style="background:${BLUE_CARD};color:var(--on-hero)">${orn.dots('right:0;top:0', 170, 130)}<span class="row" style="gap:10px"><span style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none;${GLASS}">${ic('sparkles', 18, 2)}</span><b style="font-size:16px;line-height:21px">Gaboncosplis Pro</b></span><p style="font-size:13px;line-height:18px;color:var(--on-hero-2)">${trialOver() ? 'Masa coba habis. Datamu tetap aman.' : 'Cek dulu, target tanpa batas, mode berdua.'}</p><span class="btn sm" style="background:#fff;color:var(--brand-ink);min-height:38px;width:100%">${trialOver() ? 'Lanjut Pro' : 'Coba 7 hari gratis'}</span></a>`;
  h += `<div class="dk-me"${isPro() ? ' style="margin-top:auto"' : ''}><a class="dk-av" href="#akun" aria-label="Akun">${esc(S.user.name[0] || '?')}</a><div style="flex:1"><b style="font-size:14px">${esc(S.user.name)}</b><p class="cap">${planName()}</p></div><a class="x" href="#akun" aria-label="Akun dan pengaturan" style="width:34px;height:34px;background:none">${ic('settings', 18, 2)}</a></div>`;
  return h;
}
const unread = () => reminders().filter((r) => !S.read.includes(r.id)).length;
// teks bar catat di atas: harus kebaca buat nyatet, bukan kolom cari
const CMD_TXT = 'Catat pengeluaran, misal "kopi 25rb gopay"';
function topbar() {
  const T = new Date();
  const dot = unread() ? '<span style="position:absolute;top:8px;right:9px;width:8px;height:8px;border-radius:50%;background:var(--brand-mark);box-shadow:0 0 0 2px var(--surface)"></span>' : '';
  return `<div class="dk-top">${ROUTE.name === 'notfound' ? '' : `<button type="button" class="dk-cmd" data-act="catat">${ic('pencil-line', 18, 2)}<span class="cmdt">${CMD_TXT}</span><i class="kk" title="Pintasan">/</i></button>`}`
    + `<div class="dk-tr"><span class="cap" style="margin-right:6px">${HARI[T.getDay()]}, ${dm(T)}</span><a class="dk-ib" href="#pengingat" aria-label="Pengingat${unread() ? `, ada ${unread()} baru` : ''}">${ic('bell', 19)}${dot}</a></div></div>`;
}
// footer kayak website biasa, cuma di HP (laptop udah punya sidebar): latar warna palet, isinya link teks biasa
ACT.top = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); };
const FORMS = new Set(['rutinBaru', 'patunganBaru', 'grupBaru', 'grupCatat', 'grupLunas', 'grupUndang', 'dompetTambah', 'dompetBaru', 'kartuTambah', 'bayarKartu', 'pindah', 'kewajibanTambah', 'targetBaru', 'acaraBaru', 'asetTambah', 'hapusAkun']);
function wfoot() {
  if (FORMS.has(ROUTE.name)) return ''; // halaman form: fokus ngisi, tanpa footer
  return webFoot(true); // footer yang sama kayak landing (pages3.js), kolom Akun-nya buat yang udah masuk
}
function mhead() {
  // Navbar HP kayak website: menu di kiri, logo, udah. Catat ada di kolom ketik di atas isi halaman.
  const menu = ROUTE.name === 'menu', n = unread();
  const dot = n && !menu ? '<span class="wh-dot" aria-hidden="true"></span>' : '';
  const btn = menu ? `<a class="wh-menu" href="#beranda" aria-label="Tutup menu">${ic('x', 22, 2.2)}</a>` : `<a class="wh-menu" href="#menu" aria-label="Buka menu${n ? `, ada ${n} pengingat baru` : ''}">${ic('menu', 22, 2.2)}${dot}</a>`;
  return `<header class="wh dk-mh"><div class="wh-l">${btn}<a href="#beranda" class="wh-logo">${G(30)}<b>Gaboncosplis</b></a></div></header>`;
}
// kolom catat buat HP, sama kayak kolom catat di laptop
const mcmd = () => ROUTE.name === 'menu' || ROUTE.name === 'notfound' ? '' : `<button type="button" class="dk-cmd m-cmd" data-act="catat">${ic('pencil-line', 18, 2)}<span class="cmdt">${CMD_TXT}</span></button>`;

// ---------- router ----------
const ROUTES = [
  [/^beranda$/, 'beranda'], [/^ngitung$/, 'ngitung'], [/^sampai$/, 'sampai'],
  [/^transaksi$/, 'transaksi'], [/^transaksi-rutin$/, 'rutin'], [/^rutin-baru$/, 'rutinBaru'], [/^rutin-(\w+)$/, 'rutinDetail'], [/^transaksi-(\w+)$/, 'txdetail'],
  [/^patungan$/, 'patungan'], [/^patungan-baru$/, 'patunganBaru'],
  [/^patungan-grup$/, 'grup'], [/^patungan-grup-baru$/, 'grupBaru'], [/^patungan-grup-(\w+)-catat$/, 'grupCatat'], [/^patungan-grup-(\w+)-lunas$/, 'grupLunas'], [/^patungan-grup-(\w+)-undang$/, 'grupUndang'], [/^patungan-grup-(\w+)$/, 'grupDetail'],
  [/^patungan-(\w+)$/, 'patunganOrang'],
  [/^dompet$/, 'dompet'], [/^dompet-tambah$/, 'dompetTambah'], [/^dompet-baru$/, 'dompetBaru'], [/^dompet-kartu$/, 'kartuTambah'], [/^bayar-(\w+)$/, 'bayarKartu'], [/^dompet-(\w+)$/, 'dompetDetail'], [/^pindah$/, 'pindah'],
  [/^kewajiban$/, 'kewajiban'], [/^kewajiban-tambah$/, 'kewajibanTambah'], [/^lunas$/, 'rencanaLunas'], [/^lunas-(\w+)$/, 'lunas'], [/^kewajiban-(\w+)$/, 'kewajiban'],
  [/^target$/, 'target'], [/^target-baru$/, 'targetBaru'], [/^musim$/, 'musim'], [/^target-(\w+)$/, 'target'],
  [/^budget$/, 'budget'], [/^budget-tutup$/, 'tutup'], [/^acara-baru$/, 'acaraBaru'], [/^acara-(\w+)$/, 'acara'], [/^laporan$/, 'laporan'], [/^langganan$/, 'langganan'], [/^aset$/, 'aset'], [/^aset-tambah$/, 'asetTambah'],
  [/^cek$/, 'cek'], [/^cek-(barang|resign|kos|keluarga)$/, 'cekJenis'], [/^nyasar-(\w+)$/, 'nyasar'],
  [/^data$/, 'data'], [/^menu$/, 'menu'], [/^akun$/, 'akun'], [/^situasi$/, 'situasi'], [/^berdua$/, 'berdua'], [/^berdua-(\w+)$/, 'berduaSub'], [/^undangan$/, 'undangan'], [/^privasi-data$/, 'privasiData'], [/^hapus-akun$/, 'hapusAkun'],
  [/^pro$/, 'pro'], [/^pengingat$/, 'pengingat'], [/^perlu-dicek$/, 'perluDicek'], [/^bagikan(?:\?.*)?$/, 'bagikan'], [/^mulai-(\d)$/, 'mulai'], [/^mulai-(pindahan)$/, 'mulai'], [/^tanya$/, 'tanya'],
  [/^landing$/, 'landing'], [/^masuk$/, 'masuk'], [/^privasi$/, 'privasi'], [/^syarat$/, 'syarat'],
];
function parseHash() { return parseRoute(location.hash); }
function parseRoute(raw) {
  const h = String(raw || '').replace(/^#\/?/, '').replace(/\/$/, '').replace(/\//g, '-'); // nama polos kayak #kewajiban-spl
  for (const [re, name] of ROUTES) { const m = h.match(re); if (m) return { name, p: m.slice(1), path: h }; }
  return h ? { name: 'notfound', p: [], path: h } : { name: 'beranda', p: [], path: 'beranda' };
}
function go(path) { location.hash = '#' + path; }

// halaman yang bisa dibuka tanpa masuk
const PUBLIC = new Set(['landing', 'masuk', 'privasi', 'syarat']);
function render(keepScroll) {
  const app = document.getElementById('app');
  const prev = ROUTE.path;
  ROUTE = parseHash();
  if (!SESI && !PUBLIC.has(ROUTE.name) && !(ROUTE.name === 'hapusAkun' && UI['hp.done'])) {
    if (ROUTE.name === 'notfound' || ROUTE.name === 'beranda' && !location.hash) { location.replace('#landing'); return; }
    AUTH_NEXT = ROUTE.name === 'mulai' ? '' : ROUTE.path; AUTH_TAB = ROUTE.name === 'mulai' ? 'daftar' : 'masuk'; location.replace('#masuk'); return;
  }
  if (SESI && !SESI.demo && ROUTE.name === 'masuk') { location.replace(S.onboarded ? '#beranda' : '#mulai-1'); return; }
  if (SESI && !S.onboarded && !BARE.has(ROUTE.name)) { location.replace('#mulai-1'); return; }
  const same = prev === ROUTE.path && app.dataset.r === ROUTE.path;
  if (!same) { UI = {}; keepScroll = false; }
  LIVE = {};
  document.documentElement.dataset.theme = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.theme;
  if (S.pal === 'kuning') S.pal = 'citrus';
  document.documentElement.dataset.pal = PALS[S.pal] ? S.pal : 'biru'; // warna utama pilihan user (Akun > Tampilan)
  const fn = PAGES[ROUTE.name] || PAGES.notfound || PAGES.beranda;
  const y = window.scrollY;
  const body = fn(...ROUTE.p);
  const kind = ROUTE.name === 'mulai' ? 'onb' : BARE.has(ROUTE.name) ? 'bare' : 'dk';
  let html;
  if (kind === 'onb') html = `<div class="onb">${body}</div><div id="toast"></div><div id="ask"></div>`;
  else if (kind === 'bare') html = `<div class="bare">${body}</div><div id="toast"></div><div id="ask"></div>`;
  else html = `<div class="dk"><aside class="dk-side" aria-label="Menu utama">${sidebar()}</aside><div class="dk-main">${mhead()}${topbar()}<main class="dk-body" id="main" tabindex="-1">${mcmd()}${body}${wfoot()}</main></div></div>`
    + `<div id="catat">${CT.open ? catatPop() : ''}</div><div id="toast"></div><div id="ask"></div>`;
  // halaman sama: cuma bagian yang berubah yang diganti (transisi jalan, fokus + kaca nggak kedip).
  // ganti halaman di dalam kerangka yang sama: sidebar/header dipertahanin, isi #main diganti baru
  const shell = app.dataset.k === kind && kind === 'dk';
  let added = null, enter = !same;
  if (window.morphdom && (same || shell)) { unbalance(); added = morphTo(app, html, { swapMain: !same }); }
  else {
    const keepT = document.querySelector('#toast > .ptoast');
    app.innerHTML = html;
    if (keepT && TOAST && keepT.dataset.id === String(TOAST.id)) document.getElementById('toast').appendChild(keepT);
  }
  app.dataset.r = ROUTE.path; app.dataset.k = kind;
  paintToast(); paintAsk();
  document.title = (document.querySelector('h1')?.textContent || 'Gaboncosplis') + ' · Gaboncosplis';
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  if (CT.open) { const i = document.getElementById('ct-in'); if (i && document.activeElement !== i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  balance();
  moAfter(app, { enter, added });
}
const rerender = () => render(true);

// ---------- Kartu sebelahan selalu sama tinggi (laptop) ----------
// Kolom yang lebih tinggi ngoper kartu terakhirnya ke kolom sebelah selama itu bikin tingginya makin seimbang.
// Sisa selisih kecil diserap kartu terakhir (isinya dibagi rata). Kalau selisihnya tetap jauh, dua-duanya jadi lebar penuh.
const BAL = { st: new WeakMap(), moved: [] };
function keep(e) { if (!BAL.st.has(e)) BAL.st.set(e, e.getAttribute('style')); }
// balikin susunan asli sebelum disusun ulang (dipakai pas isi kartu berubah tanpa render ulang)
function rebalance() {
  if (innerWidth < 768 || !document.querySelector('#main .g12.bal')) return balance();
  const act = document.activeElement, sel = act && 'selectionStart' in act ? [act.selectionStart, act.selectionEnd] : null;
  unbalance();
  [...document.querySelectorAll('#main .g12')].forEach((g) => { try { bal1(g); } catch (e) { g.classList.remove('bal-m'); } });
  if (act && act.isConnected && document.activeElement !== act) { act.focus({ preventScroll: true }); if (sel) try { act.setSelectionRange(...sel); } catch (e) {} }
}
function unbalance() {
  while (BAL.moved.length) { const [c, from] = BAL.moved.pop(); if (from.isConnected) from.appendChild(c); }
  document.querySelectorAll('#main .bal-wrap').forEach((w) => { while (w.firstChild) w.before(w.firstChild); w.remove(); });
  document.querySelectorAll('#main .bal, #main .bal-col, #main .bal-fill, #main .bal-full, #main .bal-row, #main .bal-moved, #main [style]').forEach((e) => {
    e.classList.remove('bal', 'bal-col', 'bal-fill', 'bal-full', 'bal-row', 'bal-moved');
    if (BAL.st.has(e)) { const v = BAL.st.get(e); if (v == null) e.removeAttribute('style'); else e.setAttribute('style', v); BAL.st.delete(e); }
  });
}
function balance() {
  BAL.moved = [];
  if (innerWidth < 768) return;
  document.querySelectorAll('#main .g12').forEach((g) => { try { bal1(g); } catch (e) { g.classList.remove('bal-m'); } });
  // gambar/font yang belum kebuka bikin ukuran meleset: begitu semuanya siap, susun ulang sekali lagi
  const late = [...document.querySelectorAll('#main img')].filter((i) => !i.complete);
  const fontWait = document.fonts && document.fonts.status !== 'loaded';
  if (late.length || fontWait) {
    clearTimeout(balance.t);
    const again = () => { clearTimeout(balance.t); balance.t = setTimeout(() => { if ([...document.querySelectorAll('#main img')].every((i) => i.complete)) rebalance(); }, 60); };
    late.forEach((i) => { i.addEventListener('load', again, { once: true }); i.addEventListener('error', again, { once: true }); });
    if (fontWait) document.fonts.ready.then(again);
  }
}
// tablet 768-1279: kolom laptop dibaca per baris, terus disusun ulang jadi 2 kolom (t6) atau lebar penuh (t12)
function tabSpans(g) {
  const kids = [...g.children];
  kids.forEach((k) => k.classList.remove('t6', 't12'));
  if (innerWidth < 768 || innerWidth >= 1280) return;
  const narrow = innerWidth < 900, sp = (e) => { const m = /(?:^|\s)c(\d+)(?:\s|$)/.exec(e.className); return m ? +m[1] : 12; };
  const rows = []; let row = [], sum = 0;
  for (const k of kids) {
    if (getComputedStyle(k).display === 'none') continue;
    const n = sp(k); if (row.length && sum + n > 12) { rows.push(row); row = []; sum = 0; }
    row.push(k); sum += n;
  }
  if (row.length) rows.push(row);
  for (const r of rows) {
    const n = r.map(sp);
    // berdua cuma kalau dua-duanya kartu kecil (c3/c4/c6) dan kolomnya cukup lebar; sisanya lebar penuh
    // kartu angka ringkas (kpi-s / isinya cuma satu stat) tetap sejajar bertiga kayak di laptop
    if (r.length === 3 && r.every((k) => k.classList.contains('kpi-s') || (k.children.length === 1 && k.firstElementChild.classList.contains('stat')))) continue;
    if (r.length >= 4) r.forEach((k) => k.classList.add('t6'));
    else if (narrow || r.length === 1 || Math.max(...n) > 6) r.forEach((k) => k.classList.add('t12'));
    else r.forEach((k, i) => k.classList.add(i < 2 ? 't6' : 't12'));
  }
}
function bal1(g) {
  tabSpans(g);
  if (g.closest('.p6-blur')) return;
  const H = (e) => e.getBoundingClientRect().height;
  const vis = (e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).position !== 'absolute';
  const isCard = (e) => e.classList.contains('card');
  const stacked = (e) => { const k = [...e.children].filter(vis); return k.length > 0 && k.every((x, i) => !i || x.getBoundingClientRect().top >= k[i - 1].getBoundingClientRect().bottom - 2); };
  const isCol = (e) => !isCard(e) && stacked(e);
  const gap = parseFloat(getComputedStyle(g).rowGap) || 20;
  g.classList.add('bal-m');
  const rows = () => { const m = []; [...g.children].filter(vis).forEach((k) => { const t = k.getBoundingClientRect().top; const r = m.find((x) => Math.abs(x.t - t) < 6); if (r) r.k.push(k); else m.push({ t, k: [k] }); }); return m.map((r) => r.k); };
  const asCol = (e) => {
    if (!isCard(e)) { if (!e.classList.contains('bal-col')) { const cs = getComputedStyle(e); keep(e); e.style.gap = (parseFloat(cs.rowGap) || gap) + 'px'; e.classList.add('bal-col'); } return e; }
    const w = document.createElement('div');
    w.className = [...e.classList].filter((c) => /^[ct]\d+$/.test(c) || c === 'hide-s').join(' ') + ' bal-col bal-wrap';
    w.style.gap = gap + 'px'; e.before(w); w.appendChild(e); return w;
  };
  const unwrap = (w) => { if (w.classList.contains('bal-wrap') && w.children.length === 1) { w.before(w.firstElementChild); w.remove(); } };
  for (const row of rows()) {
    if (row.length !== 2) continue;
    let [a, b] = row;
    for (let i = 0; i < 4; i++) {
      const d = H(a) - H(b);
      if (Math.abs(d) <= 40) break;
      const T = d > 0 ? a : b; let U = d > 0 ? b : a;
      if (!isCol(T)) break;
      const kids = [...T.children].filter(vis);
      const c = kids[kids.length - 1];
      if (kids.length < 2 || !isCard(c) || c.classList.contains('no-bal')) break;
      const wasCard = isCard(U);
      U = asCol(U); if (T === a) b = U; else a = U;
      U.insertBefore(c, U.querySelector(':scope > .bal-moved'));
      c.classList.add('bal-moved'); BAL.moved.push([c, T]);
      if (Math.abs(H(a) - H(b)) >= Math.abs(d) - 8) {
        T.appendChild(c); c.classList.remove('bal-moved'); BAL.moved.pop();
        if (wasCard) { unwrap(U); if (T === a) b = row[1]; else a = row[0]; }
        break;
      }
    }
    // masih timpang: kolom yang lebih tinggi dikasih lebih lebar (tulisannya jadi lebih pendek), cari selisih paling kecil
    const span = (e) => { const m = [...e.classList].map((c) => /^c(\d+)$/.exec(c)).find(Boolean); return m ? +m[1] : 0; };
    if (innerWidth >= 1280 && Math.abs(H(a) - H(b)) > 40 && span(a) && span(b) && span(a) + span(b) === 12) {
      const sa = span(a); let best = [Math.abs(H(a) - H(b)), sa];
      const dir = H(a) > H(b) ? 1 : -1;
      for (let k = 1; k <= 2; k++) {
        const na = sa + dir * k; if (na < 4 || na > 8) break;
        keep(a); keep(b); a.style.gridColumn = `span ${na}`; b.style.gridColumn = `span ${12 - na}`;
        const dd = Math.abs(H(a) - H(b)); if (dd < best[0] - 12) best = [dd, na];
      }
      if (best[1] === sa) { a.style.gridColumn = ''; b.style.gridColumn = ''; } else { a.style.gridColumn = `span ${best[1]}`; b.style.gridColumn = `span ${12 - best[1]}`; }
    }
    const d = Math.abs(H(a) - H(b)), big = Math.max(H(a), H(b));
    if (d > 170 && d > big * 0.22) {
      // tetap timpang jauh: dua-duanya lebar penuh, kolom yang isinya beberapa kartu dijejerin ke samping
      [a, b].forEach((e) => {
        e.classList.add('bal-full');
        const k = [...e.children].filter(vis);
        if (isCol(e) && k.length > 1 && k.length <= 3 && k.every(isCard)) { e.classList.add('bal-row'); keep(e); e.style.setProperty('--n', k.length); k.forEach(fill); }
      });
      continue;
    }
    [a, b].forEach((e) => {
      if (isCard(e)) return fill(e);
      if (!isCol(e)) return;
      asCol(e);
      [...e.children].filter(vis).filter(isCard).forEach(fill);
    });
  }
  rows().filter((r) => r.length > 2).forEach((r) => r.filter(isCard).forEach(fill));
  g.classList.remove('bal-m');
  g.classList.add('bal');
  // kalau sisa ruangnya kebanyakan buat dibagi rata, isinya dirapetin di atas dan baris terakhir nempel di bawah
  g.querySelectorAll(':scope > .bal-fill, :scope > .bal-col > .bal-fill').forEach((c) => {
    const k = [...c.children].filter(vis); if (k.length < 3) return;
    const cs = getComputedStyle(c), gp = parseFloat(cs.rowGap) || 0;
    if (cs.display.includes('flex') && !cs.flexDirection.startsWith('column')) return;
    const used = k.reduce((t, x) => t + H(x), 0) + gp * (k.length - 1);
    const left = H(c) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - used;
    if (left / (k.length - 1) <= 28 && !c.classList.contains('pk')) return; // .pk = selalu rapet di atas
    if (cs.display.includes('grid') && cs.gridTemplateColumns.trim().split(/\s+/).length > 1) return;
    keep(c); keep(k[k.length - 1]); c.style.display = 'flex'; c.style.flexDirection = 'column'; c.style.justifyContent = 'flex-start'; c.style.alignContent = ''; c.style.gap = gp + 'px';
    k[k.length - 1].style.marginTop = 'auto';
  });
}
function fill(c) {
  c.classList.add('bal-fill'); keep(c);
  const cs = getComputedStyle(c);
  if (cs.display === 'block') { c.style.display = 'flex'; c.style.flexDirection = 'column'; c.style.justifyContent = 'space-between'; }
  else if (cs.display.includes('flex')) { if (cs.flexDirection.startsWith('column')) c.style.justifyContent = 'space-between'; else c.style.alignItems = 'center'; }
  else if (cs.display.includes('grid')) c.style.alignContent = 'space-between';
}
let balW = innerWidth;
addEventListener('resize', () => { clearTimeout(fill.t); fill.t = setTimeout(() => { if (innerWidth !== balW) { balW = innerWidth; rerender(); } }, 180); });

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
  rows = typeof ctBill === 'function' ? rows.map(ctBill) : rows;
  return typeof ctPat === 'function' ? rows.map(ctPat) : rows; // patungan: bagianmu + talangan per orang (pages8.js)
}
function ctImpact(rows) {
  const J = jatah();
  const spend = rows.filter((r) => r.k === 'out' && r.a && !r.bill && !r.cicil && !r.by).reduce((a, r) => a + r.a, 0); // dicicil & dibayarin temen: efeknya di ctImpactX (pages8.js)
  const inc = rows.filter((r) => r.k === 'in' && r.a).reduce((a, r) => a + r.a, 0);
  const out = [];
  if (spend) {
    const left = J.left - spend;
    if (!rows.some((r) => r.pat && r.pat.shares)) out.push(left >= 0 ? [ic('wallet', 15, 2), `Sisa jatah <b style="color:var(--ink)">${rp(left)}</b>`] : [ic('triangle-alert', 15, 2, ' style="color:var(--critical)"'), `Lewat jatah <b class="out">${rp(-left)}</b>, besok nyesuaiin`]);
    const c = rows.find((r) => r.k === 'out' && !r.bill && !r.cicil && !Array.isArray(r.split) && S.budget[r.cat]);
    if (c) { const p = period(); const used = spentBy(p.start, p.next, (x) => isSpend(x) && x.cat === c.cat) + rows.filter((r) => r.k === 'out' && r.cat === c.cat).reduce((a, r) => a + (r.mine ?? r.a), 0); const sisa = S.budget[c.cat] - used; out.push([ic('chart-pie', 15, 2), sisa >= 0 ? `Budget ${CAT[c.cat][0].split(/ & | /)[0].toLowerCase()} sisa ${rb(sisa)}` : `Budget ${CAT[c.cat][0].split(/ & | /)[0].toLowerCase()} lewat ${rb(-sisa)}`]); }
  }
  if (inc) { const p = period(); out.push([ic('trending-up', 15, 2, ' style="color:var(--positive)"'), `Jatah harian jadi <b style="color:var(--ink)">${rb(Math.floor((J.free + inc) / p.left / 500) * 500)}</b>`]); }
  if (rows.some((r) => r.k === 'move')) out.push([ic('info', 15, 2), 'Cuma pindah tempat, jatah nggak berubah']);
  if (typeof ctBillImpact === 'function') out.push(...ctBillImpact(rows, J));
  if (typeof ctImpactX === 'function') out.push(...ctImpactX(rows, J)); // patungan, dibayarin, cicilan, kartu, rincian (pages8.js)
  const jk =jamKerja(rows.filter((r) => r.k === 'out' && r.a).reduce((a, r) => a + r.a, 0));
  if (jk) out.push([ic('clock', 15, 2), `Setara <b style="color:var(--ink)">${jk.replace('≈ ', '')}</b>`]);
  return out.map(([i, t]) => `<span class="row cap ct-imp" style="gap:6px">${i}<span>${t}</span></span>`).join('');
}
function ctRow(r, i, many) {
  const lead = r.k === 'move' ? itile('arrow-left-right', '#6B7280', many ? 36 : 44) : tile(r.cat, many ? 36 : 44);
  const when = r.when ? relDay(r.when) + ', ' + hm(r.when) : 'Sekarang, ' + hm(new Date());
  const at = (r.k === 'in' ? '+' : r.k === 'out' ? '-' : '') + rp(r.a), fs = many ? (at.length > 10 ? 16 : 18) : at.length > 12 ? 20 : at.length > 10 ? 22 : 24; // nominal panjang mengecil, tetap sebaris sama judul
  const amt = r.a ? `<b class="num ${r.k === 'in' ? 'in' : r.k === 'out' ? 'out' : ''}" style="font-size:${fs}px;line-height:1.2;letter-spacing:-.02em;white-space:nowrap">${at}</b>`
    : '<span class="badge w">Nominalnya belum ada</span>';
  const chip = (inner, sel) => `<label class="pill chip">${inner}${sel}${ic('chevron-down', 14, 2.2)}</label>`;
  const catSel = r.k === 'move'
    ? chip(`${wlogo(r.to || 'gopay', 22, 7)}Ke ${esc(W(r.to)?.name || 'pilih')}`, selectBox(`ct.to.${i}`, S.wallets.filter((w) => w.id !== r.w).map((w) => [w.id, w.name]), r.to, 'Pindah ke dompet', 'ctov'))
    : r.payBy ? `<span class="pill chip">${tile('talangan', 22)}${esc(CAT.talangan[0])}</span>` // talangan balik: bukan kategori pemasukan
    : chip(`${tile(r.cat, 22)}${esc(CAT[r.cat][0])}`, selectBox(`ct.cat.${i}`, catOpts(r.k), r.cat, 'Kategori', 'ctov'));
  const wSel = r.by && !r.w ? `<span class="pill chip">${ic('hand-coins', 16, 2)}Dibayarin ${esc(r.by)}</span>` : chip(`${wlogo(r.w, 22, 7)}${r.k === 'move' ? 'Dari ' : ''}${esc(W(r.w)?.name || '?')}`, selectBox(`ct.w.${i}`, S.wallets.map((w) => [w.id, w.name]), r.w, r.k === 'move' ? 'Dari dompet' : 'Dompet', 'ctov'));
  const dSel = chip(`${ic('calendar', 15, 2)}${r.when ? relDay(r.when) : 'Hari ini'}`, selectBox(`ct.when.${i}`, [['0', 'Hari ini'], ['-1', 'Kemarin'], ['-2', '2 hari lalu'], ['-3', '3 hari lalu']], r.when ? diffD(r.when, today()) : 0, 'Tanggal', 'ctov'));
  return `<div style="display:grid;gap:10px;${many && i ? 'border-top:1px solid var(--separator);padding-top:12px' : ''}"><div class="ct-top">${lead}<div class="ct-nm"><b style="font-size:${many ? 16 : 17}px">${esc(r.n || CAT[r.cat]?.[0] || '')}</b><p class="cap">${when}</p></div>${amt}</div>`
    + `<div style="display:flex;flex-wrap:wrap;gap:6px">${catSel}${wSel}${dSel}</div>${typeof ctRowX === 'function' ? ctRowX(r, i, many) : ''}${typeof ctRow10 === 'function' ? ctRow10(r, i) : ''}</div>`;
}
function ctPreview() {
  const rows = ctRows();
  if (!rows.length) {
    const quick = QUICK.filter(([, , , w]) => W(w)).map(([c, n, a, w], i) => `<button type="button" class="pill" data-act="quick" data-i="${i}" style="padding-left:5px">${c === 'transport' && n === 'KRL' ? logo('krl', 26, 8) : tile(c, 26)}${n} <b class="num" style="font-weight:600">${rb(a)}</b></button>`).join('');
    return ((CT.mode || 'out') === 'out' ? `<div style="display:grid;gap:8px;padding:2px 4px"><p class="lbl" style="margin:0">Sekali klik</p><div style="display:flex;gap:8px;flex-wrap:wrap">${quick}</div></div>` : '') // cuma buat uang keluar
      + `<div style="display:grid;gap:6px;padding:12px 14px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)"><p class="lbl" style="margin:0 0 2px">Contoh nulis</p>`
      + [['kopi 25rb gopay', 'Jajan, dari GoPay'], ['makan 35rb, parkir 3rb', 'Jadi 2 catatan'], ['gaji 7,5jt bca', 'Uang masuk'], ['top up gopay 100rb dari bca', 'Pindah saldo'], ['kemarin bensin 20rb', 'Tanggalnya kemarin']]
        .map(([t, d]) => `<button type="button" class="row ex" data-act="example" data-t="${esc(t)}"><code>${esc(t)}</code><span class="cap">${d}</span></button>`).join('')
      + `<p class="cap row" style="gap:6px;margin-top:4px">${ic('lightbulb', 15, 2)}<span>Banyak sekaligus? Pisahin pakai koma, misal <b style="color:var(--ink)">kopi 25rb, krl 6rb</b></span></p></div>`;
  }
  const many = rows.length > 1, ok = rows.filter((r) => r.a);
  return `<div style="display:grid;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + `<p class="lbl" style="margin:0">${many ? `Kebaca ${rows.length} catatan` : 'Kebaca kayak gini'}</p>${rows.map((r, i) => ctRow(r, i, many)).join('')}`
    + (ok.length ? `<div class="ct-imps" style="border-top:1.5px dashed var(--separator);padding-top:10px;display:flex;gap:6px 18px;flex-wrap:wrap">${ctImpact(ok)}</div>` : '') + '</div>';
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
  const sel = (k, opts, cur, l, lead = '') => `<label class="inp fsel-w${lead ? ' fsel-i' : ''}">${lead ? `<span class="fsel-ic">${lead}</span>` : ''}${selectBox(k, opts, cur, l, 'cfSet')}</label>`;
  return `<div class="ct-jn"><span class="cap">Jenis</span>${ctSeg(f.k, 'cfKind')}</div>`
    + `<div style="display:grid;gap:14px;padding:14px 16px;border-radius:16px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + fld('Nominal', moneyIn('cf.a', '0', true, 'Nominal'))
    + `<div class="g2" style="gap:14px">` + (move ? fld('Dari', sel('cf.w', wo, f.w, 'Dari dompet', wlogo(f.w, 26, 8))) + fld('Ke', sel('cf.to', wo.filter(([id]) => id !== f.w), f.to, 'Ke dompet', wlogo(f.to, 26, 8)))
      : fld('Kategori', sel('cf.cat', catOpts(f.k), f.cat, 'Kategori', tile(f.cat, 26))) + fld(f.k === 'in' ? 'Masuk ke' : 'Dompet', sel('cf.w', wo, f.w, 'Dompet', wlogo(f.w, 26, 8)))) + '</div>'
    + `<div class="g2" style="gap:14px">${fld('Tanggal', `<label class="inp"><input class="fi" type="date" data-in="cf.d" value="${esc(f.d)}" max="${ymd(today())}" aria-label="Tanggal"></label>`)}${fld('Catatan (boleh kosong)', textIn('cf.n', move ? 'misal: Top up' : f.k === 'in' ? 'misal: Gaji Desember' : 'misal: Makan siang', 'Catatan', { max: 40 }))}</div></div>`;
}
// Hadiah kecil (aturan 53, 56, 57): hari ke-3, 7, 14, 30... nyatet beruntun. Cuma muncul di catatan pertama hari itu.
const STREAK_AT = [3, 7, 14, 30, 60, 100, 200, 365];
const dayKey = (d) => new Date(d).toDateString();
function nyatetHari() { const set = new Set(S.tx.filter((x) => !x.imp && !x.rutin).map((x) => dayKey(x.t))); let n = 0; const d = new Date(); while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function streakToast(msg, firstToday) { // msg "Judul. Detail" -> "Hari ke-7 nyatet beruntun!. Judul, detail"
  if (!firstToday) return null; const n = nyatetHari(); if (!STREAK_AT.includes(n)) return null;
  return `Hari ke-${n} nyatet beruntun! ${String(msg).replace(/\. (\S)/, (m, c) => ', ' + c.toLowerCase())}`;
}
const firstCatatToday = () => !S.tx.some((x) => !x.imp && !x.rutin && dayKey(x.t) === dayKey(new Date()));
function cfSave() {
  const f = cfVals(); if (!f.a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (f.k === 'move' && !f.to) { toast('Butuh dua dompet buat pindah saldo', null, 'circle-alert'); return; }
  const now = new Date(); let d = new Date(f.d + 'T00:00'); if (isNaN(d) || sameD(d, now)) d = now; else d.setHours(now.getHours(), now.getMinutes());
  const n = f.n || (f.k === 'move' ? 'Top up ' + W(f.to).name : CAT[f.cat][0]);
  const first = firstCatatToday();
  const x = addTx(f.k === 'move' ? { k: 'move', a: f.a, cat: 'move', w: f.w, to: f.to, n, t: iso(d) } : { k: f.k, a: f.a, cat: f.cat, w: f.w, n, t: iso(d) });
  if (f.k !== 'move') S.lastWallet[f.cat] = f.w;
  save(); closeCatat();
  const J = jatah();
  const m = f.k === 'out' ? `${rp(f.a)} kecatat. Aman hari ini ${rb(Math.max(0, J.left))}` : `${esc(n)} ${rp(f.a)} kecatat`, sk = streakToast(m, first);
  toast(sk || m, () => removeTx(x.id), sk ? 'flame' : undefined, typeof nyasarLink === 'function' ? nyasarLink([x.id]) : null);
  rerender();
}
function ctFoot() {
  const f10 = typeof ctFoot10 === 'function' ? ctFoot10() : null; if (f10) return f10; // panel struk/suara (pages10.js)
  const ok = CT.form ? (cfVals().a ? [{ a: cfVals().a }] : []) : ctRows().filter((r) => r.a);
  const tot = ok.reduce((a, r) => a + r.a, 0);
  const lbl = !ok.length ? 'Catat' : ok.length > 1 ? `Catat ${ok.length} sekaligus` : `Catat ${rp(tot)}`;
  return `<span class="cap row hide-s" style="gap:14px"><span class="row" style="gap:5px"><i class="kk">Enter</i>catat</span><span class="row" style="gap:5px"><i class="kk">Esc</i>tutup</span></span>`
    + `<span class="row" style="gap:8px;margin-left:auto"><button type="button" class="btn s sm" data-act="catatClose">Batal</button><button type="button" class="btn p sm" data-act="catatSave"${ok.length ? '' : ' disabled'}>${lbl}</button></span>`;
}
function ctModes() {
  const rows = ctRows(); const auto = rows[0] ? rows[0].k : 'out'; const cur = CT.mode || auto;
  return ctSeg(cur, 'ctMode');
}
// pilihan jenis: kontrol segmen satu bar (beda bentuk dari chip "Sekali klik" biar nggak dikira sama)
function ctSeg(cur, act) {
  return `<div class="ct-seg" role="radiogroup" aria-label="Jenis">${[['out', '<span class="dot" style="--c:var(--expense)"></span>Uang keluar'], ['in', '<span class="dot" style="--c:var(--income)"></span>Uang masuk'], ['move', ic('arrow-left-right', 14, 2) + 'Pindah saldo']].map(([m, t]) => `<button type="button" role="radio" aria-checked="${cur === m}" data-act="${act}" data-m="${m}"${cur === m ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`;
}
function catatPop() {
  LIVE.ctf = ctFoot;
  const segB = (t, on) => `<button type="button" data-act="ctForm" aria-pressed="${on}" style="display:inline-flex;align-items:center;gap:6px;border:0;font:inherit;font-size:14px;font-weight:600;min-height:32px;padding:0 12px;border-radius:9px;cursor:pointer;background:${on ? 'var(--surface)' : 'transparent'};color:${on ? 'var(--ink)' : 'var(--ink-3)'};${on ? 'box-shadow:0 1px 3px rgba(0,0,0,.14)' : ''}">${t}</button>`;
  const tabs = `<div class="between" style="gap:12px;padding:0 4px;flex-wrap:wrap"><b style="font-size:17px">Catat</b><span class="row" style="gap:8px;margin-left:auto"><span role="group" aria-label="Cara nyatet" style="display:inline-flex;gap:2px;padding:3px;border-radius:12px;background:var(--fill)">${segB(ic('pencil-line', 14, 2) + 'Ketik cepat', !CT.form)}${segB(ic('receipt-text', 14, 2) + 'Isi form', !!CT.form)}</span><button type="button" class="x only-s" data-act="catatClose" aria-label="Tutup">${ic('x', 18, 2.2)}</button></span></div>`;
  const shell = `<div class="dk-scrim ct-scrim" data-act="catatClose"></div><div class="dk-pop ct-pop" role="dialog" aria-modal="true" aria-label="Catat transaksi">`
    + tabs;
  if (CT.form) return shell + cfForm() + `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
  LIVE.ctp = ctPreview; LIVE.ctm = ctModes;
  const px = typeof ctPane10 === 'function' ? ctPane10() : null; // scan struk, suara, notifikasi (pages10.js)
  const foot = `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
  if (px && px.full) return shell + px.html + foot;
  return shell
    + `<label class="dk-cmd ct-in" style="max-width:none;height:54px;box-shadow:inset 0 0 0 2px var(--brand-text);color:var(--ink);font-size:17px">${ic('pencil-line', 18, 2)}<input id="ct-in" class="fi" data-in="ct.text" value="${esc(CT.text)}" placeholder="Abis beli apa? Misal &quot;kopi 25rb gopay&quot;" autocomplete="off" enterkeyhint="done" aria-label="Tulis transaksi">${typeof ctTools10 === 'function' ? ctTools10() : ''}</label>`
    + (px ? px.html : '')
    + `<div class="ct-jn"><span class="cap">Jenis</span><div data-live="ctm">${ctModes()}</div></div>`
    + `<div data-live="ctp" style="display:grid;gap:12px">${ctPreview()}</div>`
    + `<div class="between" data-live="ctf" style="border-top:1px solid var(--separator);padding:12px 4px 2px;flex-wrap:wrap">${ctFoot()}</div></div>`;
}
function ctFocus(sel) {
  const i = (sel && document.querySelector(`.ct-pop ${sel}`)) || document.getElementById('ct-in') || document.querySelector('.ct-pop [data-in="cf.a"]');
  if (!i) return; i.focus(); if (i.setSelectionRange && i.type !== 'date') try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* select */ }
}
function paintCatat(sel) {
  const c = document.getElementById('catat'); if (!c) return;
  if (c.dataset.out) { delete c.dataset.out; c.innerHTML = ''; }
  if (window.morphdom && c.firstElementChild) { const add = morphTo(c, catatPop()); moAfter(c, { added: add }); } else c.innerHTML = catatPop();
  ctFocus(sel);
}
function openCatat(text = '') { CT.open = true; CT.text = text; CT.mode = null; CT.ov = {}; CT.tool = null; CT.inb = null; if (text) CT.form = false; Object.keys(UI).forEach((k) => { if (k.startsWith('cf.')) delete UI[k]; }); paintCatat(); document.body.classList.add('ct-on'); }
ACT.ctForm = () => {
  const toForm = !CT.form;
  if (toForm) { const r = ctRows()[0]; if (r) { UI['cf.k'] = r.k; if (r.a) UI['cf.a'] = String(r.a); if (r.cat && r.k !== 'move') UI['cf.cat'] = r.cat; if (r.w) UI['cf.w'] = r.w; if (r.to) UI['cf.to'] = r.to; if (r.n) UI['cf.n'] = r.n; if (r.when) UI['cf.d'] = ymd(r.when); } }
  CT.form = toForm; paintCatat();
};
ACT.cfKind = (el) => { UI['cf.k'] = el.dataset.m; delete UI['cf.cat']; delete UI['cf.w']; paintCatat(); };
ACT.cfSet = (el) => { UI[el.dataset.k] = el.value; paintCatat(`[data-k="${el.dataset.k}"]`); };
function closeCatat() {
  CT.open = false; document.body.classList.remove('ct-on');
  if (typeof ctClose10 === 'function') ctClose10(); // berhentiin mic, buang foto struk (pages10.js)
  const c = document.getElementById('catat'); if (!c || !c.firstElementChild) return;
  if (moOff()) { c.innerHTML = ''; return; }
  c.dataset.out = '1'; [...c.children].forEach((e) => e.classList.add('m-gone'));
  setTimeout(() => { delete c.dataset.out; if (!CT.open) c.innerHTML = ''; }, 170);
}
ACT.catat = () => openCatat();
ACT.catatClose = () => closeCatat();
ACT.ctMode = (el) => { CT.mode = el.dataset.m; CT.ov = {}; refreshLive(); };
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
  const first = firstCatatToday();
  const ids = ok.map((r) => {
    const t = r.when ? iso(r.when) : iso(new Date());
    const x = r.bill ? payBill(r.bill, r.w, r.a).x : addTx(r.k === 'move' ? { k: 'move', a: r.a, cat: 'move', w: r.w, to: r.to || (S.wallets.find((w) => w.id !== r.w) || {}).id, n: r.n, t } : { k: r.k, a: r.a, cat: r.cat, w: r.w, n: r.n || CAT[r.cat][0], t });
    if (r.k !== 'move' && r.w) S.lastWallet[r.cat] = r.w;
    if (!r.bill && typeof ctSaveX === 'function') ctSaveX(r, x); // tag, rincian, patungan, dibayarin, talangan balik, cicilan (pages8.js)
    return x.id;
  });
  save(); closeCatat();
  const J = jatah(), t8 = typeof ctToastX === 'function' ? ctToastX(ok) : null;
  const m = t8 ? t8.msg : ok.length > 1 ? `${ok.length} catatan kesimpen. Aman hari ini ${rb(Math.max(0, J.left))}` : ok[0].k === 'out' ? `${rp(ok[0].a)} kecatat. Aman hari ini ${rb(Math.max(0, J.left))}` : `${esc(ok[0].n || CAT[ok[0].cat][0])} ${rp(ok[0].a)} kecatat`, sk = t8 ? null : streakToast(m, first);
  toast(sk || m, () => { ids.forEach(removeTx); if (typeof ctUndoX === 'function') ctUndoX(ids); }, sk ? 'flame' : undefined, t8 ? t8.link : typeof nyasarLink === 'function' ? nyasarLink(ids) : null);
  rerender();
};

// ---------- event ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'button')) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault();
  const r = moAct(() => f(el, e));
  if (r === 'render') rerender(); else if (r && typeof r.then === 'function') r.then((x) => { if (x === 'render') rerender(); });
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !(el.tagName === 'SELECT' || el.tagName === 'INPUT')) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  const r = moAct(() => f(el, e)); if (r === 'render') rerender();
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
// tanggal di bar atas laptop nggak punya latar, jadi pas discroll konten lewat di belakangnya: sembunyiin begitu halaman kegeser
const scd = () => document.documentElement.classList.toggle('scd', window.scrollY > 6);
window.addEventListener('scroll', scd, { passive: true });
window.addEventListener('hashchange', () => { closeCatat(); render(); const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.theme === 'auto') rerender(); });

function boot() {
  load();
  // localhost + versi coba (build --contoh): langsung masuk pakai data contoh tanpa daftar. Buka ?kosong buat liat versi akun baru
  if ((window.GB_CONTOH || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && !SESI && !/[?&]kosong\b/.test(location.search)) {
    demoMulai('raka'); if (!location.hash || /^#(landing|masuk|daftar)?$/.test(location.hash)) location.replace('#beranda');
  }
  if (diClaude()) setTimeout(dlNs, 0); // siapin unduhan duluan biar klik pertama nggak nunggu
  if (!location.hash) location.replace(!SESI ? '#landing' : S.onboarded ? '#beranda' : '#mulai-1');
  render();
}
