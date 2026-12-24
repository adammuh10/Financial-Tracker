/* Gaboncosplis: Cek dulu (beli barang, resign, pindah kos, nikah/anak) + Bagi-bagi uang nyasar */
'use strict';

// =====================================================================
// Cek dulu: hub #cek + empat cek #cek-<jenis>. Paket Pro.
// Gratis: 1 cek sebulan, hasilnya vonis aja (rinciannya dikunci pakai proCard, bukan popup).
// Semua dari data user sendiri. Nggak nawarin pinjaman, nggak nge-judge.
// Riwayat: S.cek = [{ id, jenis, title, verdict, lv, num, at, inp }], kuota: S.cekUsed = { month: 'YYYY-MM', n }
// =====================================================================
const CKJ = {
  barang: ['Beli atau nyicil barang', 'shopping-bag', '#E8590C', 'Bayar langsung, nyicil, atau nabung dulu'],
  resign: ['Resign jadi freelancer', 'briefcase', '#6741D9', 'Tabunganmu tahan berapa bulan'],
  kos: ['Pindah kos', 'key-round', '#0F8BA0', 'Selisih asli setelah ongkos jalan'],
  keluarga: ['Nikah atau punya anak', 'heart-handshake', '#D9447E', 'Jatah harian sekeluarga nanti'],
};
const CK_PREFIX = { barang: 'c.', resign: 'rs.', kos: 'ko.' }; // keluarga sengaja nggak nyimpen isian apa pun
const ckMonth = (d = today()) => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const ckUsed = () => (S.cekUsed && S.cekUsed.month === ckMonth() ? S.cekUsed.n || 0 : 0);
const ckNextFree = () => { const T = today(); return new Date(T.getFullYear(), T.getMonth() + 1, 1); };
const ckDef = (k, v) => { if (UI[k] == null) UI[k] = v == null ? '' : String(v); }; // isi awal dari data, sekali tiap buka halaman
const fmtBln = (m) => (m >= 24 ? 'lebih dari 24' : m < 1 ? 'kurang dari 1' : String(m < 10 ? Math.floor(m * 10) / 10 : Math.floor(m)).replace('.', ','));
const fmtJam = (h) => String(h >= 10 ? Math.round(h) : Math.round(h * 2) / 2).replace('.', ',');
const ckSub = (j) => (j === 'resign' && isVar() ? 'Kalau proyek sepi, tahan berapa bulan' : CKJ[j][3]);
function ckOrder() {
  const o = ['barang', 'resign', 'kos', 'keluarga'];
  const first = isFam() ? 'keluarga' : isVar() ? 'resign' : prof().pusing === 'paylater' ? 'barang' : null;
  return first ? [first, ...o.filter((j) => j !== first)] : o;
}
// pengeluaran sebulan dari data sendiri: semua kewajiban aktif + jajan dan belanja periode lalu
function ckBase() {
  const p = period(), pp = period(addD(p.start, -1));
  return { bills: S.bills.filter((b) => !b.done).reduce((a, b) => a + b.amt, 0), spend: Math.round(spentBy(pp.start, pp.next) / 1000) * 1000, pp };
}

// ---------- hub ----------
PAGES.cek = () => {
  const pro = isPro(), used = ckUsed(), L = S.cek || [];
  const chip = (pos, i, rot) => `<span class="ck-chip" style="${pos};--r:${rot}deg">${ic(i, 22, 2)}</span>`;
  const art = `<div class="ck-art only-l" aria-hidden="true">${orn.coin('left:6px;top:96px', 40, -16)}${orn.coin('right:4px;top:118px', 30, 14, true)}<span class="ck-core">${ic('scale', 56, 1.7)}</span>`
    + `${chip('left:36px;top:4px', 'shopping-bag', -10)}${chip('right:30px;top:0', 'briefcase', 8)}${chip('left:62px;bottom:0', 'key-round', 6)}${chip('right:52px;bottom:8px', 'heart-handshake', -8)}</div>`;
  const quota = pro ? `<p class="ck-q">${ic('sparkles', 16, 2)}<span>Pro: semua cek tanpa batas, lengkap sama rinciannya.</span></p>`
    : `<p class="ck-q">${ic('ticket', 16, 2)}<span><b>Gratis 1x sebulan, hasilnya vonis aja.</b> Pro: semua cek tanpa batas, lengkap sama rinciannya.</span></p>`
      + `<div class="row" style="gap:10px;flex-wrap:wrap;position:relative"><span class="ck-qs">${used ? `${ic('circle-check', 14, 2.4)}Cek gratis bulan ini udah kepake. Ada lagi ${dm(ckNextFree())}` : `${ic('ticket', 14, 2.4)}Sisa 1 cek gratis bulan ini`}</span><a class="btn sm" href="#pro" style="background:#fff;color:var(--brand-ink)">${trialOver() ? 'Lanjut Pro' : 'Coba Pro 7 hari'}</a></div>`;
  const hero = `<section class="ck-hero c12" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 320, 230)}${orn.rings('right:-80px;top:-90px', 280, .2)}${orn.spark('right:26px;top:24px', 14, '#eac6b8')}<span class="ck-abs only-l">${orn.spark('right:300px;bottom:22px', 10, '#faf6ed', .8)}</span>`
    + `<div class="ck-hl"><p class="ck-ht">Mau mutusin hal gede? Liat dulu efeknya ke uangmu.</p><p class="ck-hs">Dihitung dari catatanmu sendiri. Keputusannya tetap di kamu.</p>${quota}</div>${art}</section>`;
  const tiles = ckOrder().map((j) => {
    const [t, i, c] = CKJ[j], r = L.find((x) => x.jenis === j);
    return `<a href="#cek-${j}" class="ck-tile" style="--c:${c}"><span class="ck-tbg" aria-hidden="true">${ic(i, 104, 1.5)}</span>${stile(i, c, 44)}<div class="ck-tm"><b>${t}</b><p class="cap">${ckSub(j)}</p></div>`
      + `<div class="ck-tf">${r ? `${badge(esc(r.verdict), r.lv)}<span class="cap">${relDay(r.at)}</span>` : `<span class="ck-go">Mulai cek${ic('arrow-right', 15, 2.4)}</span>`}</div></a>`;
  }).join('');
  const rows = L.slice(0, 6).map((r) => {
    const [, i, c] = CKJ[r.jenis] || CKJ.barang;
    return `<div class="ck-li"><button type="button" class="ck-lib" data-act="ckOpen" data-id="${r.id}">${itile(i, c, 40)}<span class="m"><b>${esc(r.title)}</b><span>${relDay(r.at)}${pro && r.num ? ' · ' + esc(r.num) : ''}</span></span>${badge(esc(r.verdict), r.lv)}</button>`
      + `<button type="button" class="x" data-act="ckDel" data-id="${r.id}" aria-label="Hapus ${esc(r.title)}">${ic('x', 15, 2.2)}</button></div>`;
  }).join('');
  const last = card(ct('Cek terakhir', L.length ? `<span class="cap">${L.length} kesimpen</span>` : '')
    + (rows ? `<div>${rows}</div>` : `<div class="ck-none">${itile('bookmark', '#6741D9', 52)}<b>Belum ada cek yang disimpen</b><p class="cap">Abis ngecek, pencet Simpan hasil. Nanti nongol di sini, biar gampang dibandingin.</p></div>`), 'c7');
  const pr = [['notebook-pen', '#0F8BA0', 'Dari catatanmu sendiri', 'Saldo, kewajiban, target, sama jajanmu. Bukan rata-rata orang lain.'],
    ['ban', '#C2255C', 'Nggak nawarin pinjaman', 'Gaboncosplis nggak jualan utang. Isinya cuma angka buat bantu kamu mikir.'],
    ['scale', '#6741D9', 'Kamu yang mutusin', 'Hasilnya gambaran, bukan perintah. Angkanya bebas kamu ubah.']];
  const why = card(ct('Biar kamu tenang') + `<div style="display:grid;gap:14px">${pr.map(([i, c, t, s]) => `<div class="row" style="gap:12px;align-items:flex-start">${itile(i, c, 40)}<div><b style="font-size:15px">${t}</b><p class="cap">${s}</p></div></div>`).join('')}</div>`, 'c5');
  return head(`Cek dulu${pro ? '' : ' <span class="badge pro" style="vertical-align:6px">Pro</span>'}`, 'Timbang dulu sebelum mutusin hal gede')
    + `<div class="g12">${hero}</div><div class="between" style="padding:0 4px"><p class="h3">Mau ngecek apa?</p><span class="cap">${pro ? 'Semua kebuka' : 'Pilih satu'}</span></div><div class="ck-tiles">${tiles}</div><div class="g12">${last}${why}</div>`;
};
ACT.ckOpen = (el) => {
  const r = (S.cek || []).find((x) => x.id === el.dataset.id); if (!r) return;
  go('cek-' + r.jenis); render();
  if (r.inp) { Object.assign(UI, r.inp); UI['ck.shown'] = true; UI['ck.saved'] = CKC()[r.jenis]().key; }
  rerender(); window.scrollTo(0, 0);
};
ACT.ckDel = (el) => {
  const L = S.cek || [], i = L.findIndex((x) => x.id === el.dataset.id); if (i < 0) return;
  const [r] = L.splice(i, 1); save(); toast('Hasil cek dihapus', () => { L.splice(i, 0, r); }, 'trash-2'); return 'render';
};

// ---------- halaman tiap cek ----------
const CK_HEAD = {
  barang: 'Itung efeknya ke jatah harian sebelum checkout',
  resign: 'Kalau proyek belum masuk, tabunganmu tahan berapa lama',
  kos: 'Bandingin harga kos, ongkos, sama waktu ke kantor',
  keluarga: 'Liat jatah harian sekeluarga setelah ada biaya baru',
};
PAGES.cekJenis = (j) => {
  if (!CKJ[j]) return PAGES.cek();
  const body = { barang: ckbPage, resign: ckrPage, kos: ckkPage, keluarga: cklPage }[j]();
  const strip = isPro() ? '' : `<div class="ck-strip">${ic('ticket', 18, 2)}<p>${ckUsed() ? `Cek gratis bulan ini udah kepake, ada lagi ${dm(ckNextFree())}.` : 'Paket gratis: 1 cek sebulan, hasilnya vonis aja.'} Pro buka semua cek tanpa batas, lengkap sama rinciannya.</p><a class="btn sm" href="#pro" style="background:#111113;color:#fff">Liat Pro</a></div>`;
  return head(`${CKJ[j][0]}${isPro() ? '' : ' <span class="badge pro" style="vertical-align:6px">Pro</span>'}`, j === 'resign' && isVar() ? 'Kalau proyek lagi sepi, tabunganmu tahan berapa lama' : CK_HEAD[j], '', ['Cek dulu', '#cek']) + strip + body;
};
const ckFormHead = (j, t = 'Isi angkanya', s = 'Udah diisi dari datamu. Ubah aja kalau beda.') => `<div class="row" style="gap:12px">${stile(CKJ[j][1], CKJ[j][2], 42)}<div><h2 class="h3">${t}</h2><p class="cap">${s}</p></div></div>`;
const CK_EMPTY = { barang: 'Isi harga barangnya dulu', resign: 'Isi tabungan sama pengeluaran wajibmu', kos: 'Isi harga kos sekarang sama yang baru', keluarga: 'Isi biaya barunya dulu' };
const CK_LOCK = {
  barang: 'Jatah harian tiap pilihan, biaya asli paylater, sama efeknya ke target kamu.',
  resign: 'Tabunganmu tahan berapa bulan, grafiknya, sama saran biar lebih tenang.',
  kos: 'Selisih asli per bulan, waktu yang kebeli, sama efeknya ke jatah harian.',
  keluarga: 'Jatah harian sekeluarga, efeknya ke target, sama pilihan dana darurat.',
};
// hasil: kosong, gerbang Gratis, vonis aja (Gratis), atau lengkap (Pro)
function ckOut(j, R) {
  if (!R.ok) { UI['ck.anim'] = 0; return `<section class="card ck-empty"><span class="cek-scale" aria-hidden="true">${ic('scale', 44, 1.8)}</span><p class="h3">${CK_EMPTY[j]}</p><p class="cap" style="max-width:320px">Hasilnya langsung muncul di sini begitu angkanya keisi. Semua dihitung dari datamu sendiri.</p></section>`; }
  const st = UI['ck.anim'] ? ' cek-still' : ''; UI['ck.anim'] = 1;
  if (isPro()) return ckVerdict(j, R, false, st) + R.details(st);
  if (UI['ck.shown']) return ckVerdict(j, R, true, st) + `<div class="ck-lock"><div class="ck-blur" aria-hidden="true" inert>${R.details(' cek-still')}</div><div class="ck-lockin">${proCard('Rinciannya ada di Pro', CK_LOCK[j], { icon: 'lock' })}</div></div>`;
  if (!ckUsed()) {
    return `<section class="card ck-gate">${stile('ticket', '#E8590C', 52)}<div style="display:grid;gap:4px"><p class="h3">Cek gratis bulan ini masih ada 1x</p><p class="cap" style="max-width:360px">Hasilnya vonis aja: aman, mepet, atau belum aman. Angka sama rinciannya ada di Pro.</p></div>`
      + `${btn('Liat vonisnya', 'p', { icon: 'scale', is: 18, act: 'ckShow', style: 'width:auto;padding:0 26px' })}<p class="cap">Kepake 1x begitu kamu pencet. Ada lagi tiap tanggal 1.</p></section>`;
  }
  return `<section class="card ck-gate">${stile('calendar-clock', '#6B7280', 52)}<div style="display:grid;gap:4px"><p class="h3">Cek gratis bulan ini udah kepake</p><p class="cap" style="max-width:360px">Ada lagi ${dm(ckNextFree())}. Hasil yang udah kamu simpen tetap bisa dibuka di <a class="brand" href="#cek">Cek dulu</a>.</p></div></section>`
    + proCard('Mau ngecek sekarang?', 'Di Pro semua cek kebuka tanpa batas, lengkap sama angka dan rinciannya.', { icon: 'scale' });
}
function ckVerdict(j, R, lite, st) {
  const saved = UI['ck.saved'] === R.key;
  const sv = `<button type="button" class="btn s sm"${saved ? ' disabled' : ` data-act="ckSave" data-j="${j}"`}>${ic(saved ? 'bookmark-check' : 'bookmark', 15, 2)}${saved ? 'Kesimpen' : 'Simpan hasil'}</button>`;
  const body = lite ? `<p class="ck-vonis">${R.vonis}</p><p class="cap">Ini vonisnya aja. Angka sama rinciannya ada di Pro.</p>`
    : (R.big ? `<div>${R.pre ? `<p class="ck-pre">${R.pre}</p>` : ''}<p class="ck-big num${R.bigCls ? ' ' + R.bigCls : ''}">${R.big}</p>${R.bigCap ? `<p class="cap">${R.bigCap}</p>` : ''}</div>` : '')
      + (R.chips || '') + (R.head ? `<p class="h3">${R.head}</p>` : '') + (R.expl ? `<p class="ck-ex">${R.expl}</p>` : '');
  return `<section class="card ck-v ck-${R.lv} cek-in${st}" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 220, 150)}${orn.spark('right:34px;top:18px', 11, BLUSH)}<div class="row ck-vrow">${!lite && R.side ? R.side : ''}<div class="ck-vm"><div class="between" style="gap:8px;flex-wrap:wrap">${badge(R.chip, R.lv)}${sv}</div>${body}</div></div></section>`;
}
const CKC = () => ({ barang: ckbCalc, resign: ckrCalc, kos: ckkCalc, keluarga: cklCalc });
ACT.ckShow = () => { S.cekUsed = { month: ckMonth(), n: ckUsed() + 1 }; save(); UI['ck.shown'] = true; return 'render'; };
ACT.ckSave = (el) => {
  const j = el.dataset.j, R = CKC()[j](); if (!R.ok) return;
  const rec = { id: 'c' + uid(), jenis: j, title: R.title, verdict: R.chip, lv: R.lv, num: R.num, at: iso(new Date()) };
  if (CK_PREFIX[j]) rec.inp = Object.fromEntries(Object.entries(UI).filter(([k]) => k.startsWith(CK_PREFIX[j])));
  S.cek = [rec, ...(S.cek || [])].slice(0, 30); UI['ck.saved'] = R.key; save();
  toast('Kesimpen di Cek terakhir', () => { S.cek = S.cek.filter((r) => r !== rec); UI['ck.saved'] = ''; }, 'bookmark-check');
  refreshLive();
};

// ---------- 1. Beli atau nyicil barang (dipindah dari pages2, plus biaya asli paylater) ----------
const CKB_CATS = [['hobi', 'gamepad-2', 'Hobi'], ['pribadi', 'smartphone', 'Gadget'], ['rawat', 'sparkles', 'Perawatan'], ['tinggal', 'washing-machine', 'Rumah'], ['sehat', 'glasses', 'Kesehatan'], ['transport', 'bike', 'Kendaraan'], ['hadiah', 'gift', 'Hadiah']];
// bunga kira-kira: pakai bunga paylater user sendiri kalau ada
function ckbEst() { const b = S.bills.find((x) => x.rate && x.total && !x.done); return b ? { r: b.rate, nm: b.name } : { r: 2.95, nm: '' }; }
// IRR bulanan dari arus uang (cf[0] diterima hari ini, sisanya cicilan), dicari pakai bagi dua
function ckIrr(cf) {
  const npv = (r) => cf.reduce((a, c, k) => a + c / Math.pow(1 + r, k), 0);
  if (npv(0) >= -0.5) return 0;
  let lo = 0, hi = 1;
  while (npv(hi) < 0 && hi < 1e3) hi *= 2;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (npv(m) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const fmtPct = (v) => (v < .1 ? String(Math.round(v * 1000) / 10).replace('.', ',') : nf.format(Math.round(v * 100))) + '%';
function ckbScheme(price) {
  const n = +val('c.n', 12) || 12, mode = val('c.mode', 'cicil'), est = ckbEst();
  const own = numIn(val('c.m')), rs = String(val('c.r', '')).trim(), r = parseFloat(rs.replace(',', '.'));
  let cic, src;
  if (mode === 'cicil' && own) { cic = own; src = 'own'; }
  else if (mode === 'bunga' && rs !== '' && isFinite(r)) { cic = Math.round(price / n + price * r / 100); src = 'bunga'; }
  else { cic = Math.ceil((price / n + price * est.r / 100) / 1000) * 1000; src = 'est'; }
  const adm = numIn(val('c.adm')), admp = val('c.admp', 'trx'), lay = numIn(val('c.lay'));
  const once = (admp === 'trx' ? adm : 0) + lay, monthly = cic + (admp === 'bln' ? adm : 0);
  const total = once + n * monthly, extra = total - price;
  // hari ini dapet barang seharga cash, biaya sekali bayar pas checkout, cicilan mulai bulan depan
  const mr = price > once ? ckIrr([price - once, ...Array(n).fill(-monthly)]) : NaN;
  return { n, cic, monthly, once, total, extra, mr, yr: isFinite(mr) ? Math.pow(1 + mr, 12) - 1 : NaN, src, est, zero: cic * n <= price + n };
}
function ckbCalc() {
  const price = numIn(val('c.p')), J = jatah(), inc = S.user.income || avgIncome() || 1, p = J.p, sel = val('c.o', 'nabung');
  const nowJ = Math.floor((J.free - price) / p.left / 500) * 500;
  const per = Math.max(100000, Math.round(inc * .15 / 50000) * 50000), months = Math.ceil(price / per), ready = addM(today(), months);
  const X = ckbScheme(price), n = X.n;
  const cicJ = Math.floor((J.daily - X.monthly / 30) / 500) * 500, sav = Math.floor((J.daily - per / 30) / 500) * 500;
  const pct = price / inc, g = isVar() ? 'pemasukan' : 'gaji', gj = isVar() ? 'akhir bulan' : 'gajian';
  const L = pct < .2 ? (nowJ < 0 ? [isVar() ? 'Tunggu bulan depan' : 'Tunggu gajian', 'w', `Ringan buat ${g}mu, cuma uang bebas sampai ${gj} belum cukup.`] : ['Aman', 'ok', nowJ < J.daily * .5 ? `Ringan buat ${g}mu, tapi jatah sampai ${gj} jadi ketat.` : `Masih ringan buat ${g}mu.`]) : pct < .6 ? ['Mikir dulu', 'w', 'Lumayan gede. Mending direncanain.'] : ['Berat', 'bad', `Lebih dari setengah ${g} sebulan. Pelan-pelan aja mutusinnya.`];
  const nm = val('c.n0', '').trim() || 'Barang impian';
  const R = { ok: !!price, price, J, inc, pct, nowJ, per, months, ready, X, n, cicJ, sav, sel, g, lv: L[1], chip: L[0], vonis: L[2], head: L[2],
    key: ['b', price, n, sel, X.monthly, X.once, val('c.n0', ''), val('c.c', '')].join('|'), title: `${nm} ${rb(price)}`, num: `${Math.round(pct * 100)}% dari ${g} sebulan` };
  R.side = ckbGauge(R);
  R.expl = `Kalau dibeli sekarang pakai uang yang ada, jatah harianmu ${nowJ < 0 ? `<b class="out">nggak cukup sampai ${gj}</b>` : `jadi <b>${rb(nowJ)}</b> dari ${rb(J.daily)}`}.`
    + `<span class="ck-fx">${ic('target', 15, 2)}<span>${ckbFx(R)}</span></span>`;
  R.details = (st) => ckbDetails(R, st);
  return R;
}
function ckbFx(R) {
  const tg = S.targets.filter((t) => t.saved < t.price), sumPer = tg.reduce((a, t) => a + targetPlan(t).per, 0);
  if (R.sel === 'nabung') return `Jadi target baru: setoran semua target ${rb(sumPer)} sebulan jadi ${rb(sumPer + R.per)}.`;
  if (R.sel === 'cicil') return R.cicJ < 0 ? 'Cicilannya lebih gede dari jatah harian. Biar kebayar, setoran target bulan depan kemungkinan kepotong.' : `Cicilan ${rb(R.X.monthly)} dikunci tiap bulan kayak kewajiban lain. Target tetap jalan, yang turun jatah harian.`;
  const gap = R.price - R.J.free;
  return gap > 0 ? `Uang bebasmu kurang ${rb(gap)}. Kalau tetap beli sekarang, kekurangannya kepaksa ambil dari ${tg[0] ? esc(tg[0].name) : 'tabungan'}.` : 'Target kamu nggak kesentuh, yang kepotong jatah harian.';
}
function ckbGauge(R) {
  // speedometer: pita 0 sampai 100% gaji, jarum (warna teks kartu) nunjuk posisinya (lewat 100% mentok di ujung kanan)
  const cx = 110, cy = 110, r = 90, a = Math.min(1, Math.max(0, R.pct)), f1 = (n) => n.toFixed(1);
  const gc = `var(--${R.lv === 'ok' ? 'positive' : R.lv === 'w' ? 'warning' : 'critical'})`;
  const at = (t, rr) => { const g = Math.PI * (1 - t); return [cx + rr * Math.cos(g), cy - rr * Math.sin(g)]; };
  const tk = (t) => { const [x1, y1] = at(t, 70), [x2, y2] = at(t, 77); return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="color-mix(in srgb,var(--ink) 55%,transparent)" stroke-width="2" stroke-linecap="round"/>`; };
  const arc = `M20 ${cy} A${r} ${r} 0 0 1 200 ${cy}`;
  const ndl = `${cx - 66},${cy - 4.5} ${cx - 106},${cy} ${cx - 66},${cy + 4.5}`; // digambar ngadep kiri (0%), terus diputer
  return `<svg class="ck-gauge" width="220" height="136" viewBox="0 0 220 136" role="img" aria-label="${Math.round(R.pct * 100)}% dari ${R.g} sebulan"><path d="${arc}" fill="none" stroke="var(--fill)" stroke-width="16" stroke-linecap="round"/>${tk(.2)}${tk(.6)}`
    + `<path class="cek-arc" pathLength="100" d="${arc}" fill="none" stroke="${gc}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${f1(a * 100)} 100"/>`
    + `<g class="cek-ndl" style="transform:rotate(${f1(a * 180)}deg)"><polygon points="${ndl}" fill="rgba(0,0,0,.3)" stroke="rgba(0,0,0,.3)" stroke-width="5" stroke-linejoin="round"/><polygon points="${ndl}" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<circle cx="${cx - 66}" cy="${cy}" r="6.5" fill="var(--ink)" stroke="rgba(0,0,0,.3)" stroke-width="2"/><circle cx="${cx - 66}" cy="${cy}" r="2.6" fill="${gc}"/></g>`
    + `<text x="${cx}" y="${cy - 12}" text-anchor="middle" font-size="30" font-weight="800" fill="var(--ink)">${Math.round(R.pct * 100)}%</text><text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="12" fill="var(--ink-2)">dari ${R.g} sebulan</text>`
    + `<text x="20" y="${cy + 24}" text-anchor="middle" font-size="11" fill="var(--ink-2)">0%</text><text x="200" y="${cy + 24}" text-anchor="middle" font-size="11" fill="var(--ink-2)">100%</text></svg>`;
}
function ckbDetails(R, st) {
  const X = R.X, D = R.J.daily;
  const jc = (v) => (v >= D * .8 ? 'var(--positive)' : 'var(--warning)'); // nggak menghakimi: paling keras warning
  const jrows = [['Belum beli', D, 'var(--brand)'], ['Nabung dulu', R.sav], [`Cicilan ${R.n}x`, R.cicJ], ['Beli sekarang', R.nowJ]];
  const jmax = Math.max(1, ...jrows.map((r) => r[1]));
  // jatah harian = uang aman buat jajan per hari sampai gajian; tiap pilihan motong jatah ini dengan cara beda
  const chart = card(ct('Jatah jajan per hari, tiap pilihan', '<span class="cap">per hari</span>')
    + `<p class="cap" style="margin-top:-6px">Jatah harian itu uang yang aman kamu pakai jajan tiap hari sampai ${R.g === 'gaji' ? 'gajian' : 'akhir bulan'}, setelah tagihan sama tabungan dikunci. Makin pendek batangnya, makin ketat hari-harimu.</p>` + jrows.map(([l, v, c], i) => `<div class="cek-jr"><span style="font-size:14px;font-weight:600">${l}</span><div class="cek-track"><i style="width:${Math.max(0, Math.min(100, v / jmax * 100)).toFixed(1)}%;background:${c || jc(v)};animation-delay:${250 + i * 110}ms"></i></div><b class="num${v < 0 ? ' warn' : ''}" style="text-align:right">${v < 0 ? 'Nggak cukup' : rb(v)}</b></div>`).join(''), 'cek-in' + st, 'animation-delay:80ms');
  let oi = 0;
  const opt = (id, i, c, t, b, rows) => `<button type="button" class="card opt cek-in${st}${R.sel === id ? ' on' : ''}" style="animation-delay:${160 + 80 * oi++}ms" data-act="setr" data-k="c.o" data-v="${id}" aria-pressed="${R.sel === id}"><div class="row" style="gap:12px">${itile(i, c, 40)}<b style="flex:1;font-size:16px;text-align:left">${t}</b>${b}</div><div class="st3" style="grid-template-columns:repeat(3,minmax(0,1fr))">${rows.map(([l, v, cls]) => `<div style="display:grid;gap:2px;text-align:left"><span class="cap">${l}</span><b class="num ${cls || ''}" style="font-size:15px">${v}</b></div>`).join('')}</div></button>`;
  const opts = opt('nabung', 'piggy-bank', '#D9447E', 'Nabung dulu', badge('Paling aman', 'ok'), [['Kebeli', myLong(R.ready)], ['Jatah per hari', rb(Math.max(0, R.sav))], ['Disisihin/bulan', rb(R.per)]])
    + opt('cicil', 'calendar-range', '#257de0', `Cicilan ${R.n}x`, R.cicJ < 0 || X.monthly / 30 > D * .5 ? badge('Berat', 'bad') : badge('Ketat', 'w'), [['Cicilan/bulan', rb(X.monthly)], ['Jatah per hari', R.cicJ < 0 ? 'Nggak cukup' : rb(R.cicJ), R.cicJ < 0 ? 'warn' : ''], ['Biaya tambahan', X.extra > 0 ? '+' + rb(X.extra) : 'Rp0', X.extra > 0 ? 'out' : '']])
    + opt('now', 'zap', '#E8590C', 'Beli sekarang', R.nowJ < 0 ? badge('Nggak cukup', 'bad') : badge('Bisa', 'n'), [['Kebeli', 'Hari ini'], ['Jatah per hari', R.nowJ < 0 ? 'Nggak cukup' : rb(R.nowJ), R.nowJ < 0 ? 'warn' : ''], ['Sampai', isVar() ? 'Akhir bulan' : 'Gajian']]);
  const note = X.src === 'est' ? `Cicilan dikira-kira pakai bunga ${X.est.nm ? esc(X.est.nm) + ' kamu' : 'contoh'}, ${String(X.est.r).replace('.', ',')}% sebulan.${R.sel === 'cicil' ? ' Isi angka dari checkout di bawah biar pas.' : ' Pilih Cicilan buat isi angka aslinya dari checkout.'}`
    : `Cicilan pakai angka dari checkout: ${rb(X.monthly)} x ${R.n}${X.once ? ` + ${rb(X.once)} di awal` : ''}.`;
  return chart + `<div class="between" style="padding:6px 4px 0"><p class="h3">3 cara biar tetep kebeli</p><span class="cap num">jatah sekarang ${rb(D)}/hari</span></div><p class="cap" style="padding:0 4px;margin-top:-4px">Angka per bulan itu yang kamu sisihin atau bayar tiap bulan. Uang itu dikunci duluan, jadi jatah jajan per hari ikut turun.</p>${opts}<p class="cap" style="padding:0 4px">${note}</p>`;
}
function ckbHero() {
  const c = val('c.c', 'hobi'), icn = (CKB_CATS.find((x) => x[0] === c) || [, 'package'])[1], col = CAT[c][2], nm = val('c.n0', '').trim() || 'Barang impian', price = numIn(val('c.p'));
  return `<div class="cek-hero" style="--c:${col};--c2:${shade(col, .62)}">` + orn.dots('right:0;top:0', 220, 180) + orn.rings('right:-60px;top:-64px', 210, .22)
    + `<span class="cek-tw">${orn.spark('right:136px;top:24px', 13, '#fff', .9)}</span><span class="cek-tw">${orn.spark('right:14px;top:124px', 10, '#fff', .8)}</span>`
    + `<span class="cek-float" aria-hidden="true">${ic(icn, 50, 1.7)}</span>`
    + `<span class="badge" style="justify-self:start;position:relative;background:transparent;color:var(--on-hero);box-shadow:inset 0 0 0 1px var(--on-hero-2)">${ic(icn, 12, 2.4)}${esc(CAT[c][0])}</span><b class="cek-nm">${esc(nm)}</b><span class="num cek-pr">${price ? rp(price) : 'Rp...'}</span></div>`;
}
// kartu "Biaya asli": isiannya di luar bagian live biar fokus ketikan nggak ilang
function ckbSchemeCard() {
  const mode = val('c.mode', 'cicil'), admp = val('c.admp', 'trx');
  const seg = `<div class="seg2 ck-seg" role="group" aria-label="Yang tertulis di checkout">${[['cicil', 'Cicilan per bulan'], ['bunga', 'Bunga per bulan']].map(([v, t]) => `<button type="button" class="${mode === v ? 'on' : ''}" data-act="setr" data-k="c.mode" data-v="${v}" aria-pressed="${mode === v}">${t}</button>`).join('')}</div>`;
  const inp = mode === 'cicil' ? moneyIn('c.m', '0', false, 'Cicilan per bulan')
    : `<label class="inp ck-unit"><input class="fi num" inputmode="decimal" autocomplete="off" data-in="c.r" value="${esc(val('c.r'))}" placeholder="0" aria-label="Bunga per bulan"><span>% sebulan</span></label>`;
  const per = `<div class="row" style="gap:6px;flex-wrap:wrap">${[['trx', 'Sekali per transaksi'], ['bln', 'Tiap cicilan']].map(([v, t]) => `<button type="button" class="pill${admp === v ? ' on' : ''}" data-act="pick" data-k="c.admp" data-v="${v}" aria-pressed="${admp === v}">${t}</button>`).join('')}</div>`;
  return `<section class="card ck-sch" style="display:grid;gap:14px">${ct(`${ic('receipt-text', 18, 2)} Biaya asli cicilan ini`, live('cbn', () => `<span class="cap num">bayar ${val('c.n', 12)}x</span>`, 'span'))}`
    + `<p class="cap" style="margin-top:-6px">Paylater dan cicilan 0% sering ada admin sama biaya layanan. Isi sesuai halaman checkout, kita itung yang beneran kamu bayar.</p>`
    + fld('Yang tertulis di checkout', seg + inp) + `<div class="g2 ck-g2">${fld('Biaya admin', moneyIn('c.adm', '0', false, 'Biaya admin'))}${fld('Dihitungnya', per)}</div>`
    + fld('Biaya layanan (sekali, boleh kosong)', moneyIn('c.lay', '0', false, 'Biaya layanan')) + live('cba', ckbSchemeRes) + '</section>';
}
function ckbSchemeRes() {
  const price = numIn(val('c.p')); if (!price) return '';
  const X = ckbScheme(price), jk = jamKerja(Math.max(0, X.extra)), yr = isFinite(X.yr) ? fmtPct(X.yr) : '-';
  const hl = X.extra <= 0 ? 'Beneran nggak ada biaya tambahan.' : X.zero ? `Cicilan 0%, tapi totalnya nambah ${rb(X.extra)}. Setara bunga ${yr} setahun.` : `Totalnya nambah ${rb(X.extra)}, setara bunga ${yr} setahun.`;
  const w1 = Math.min(price, X.total) / Math.max(1, X.total) * 100;
  return `<div class="ck-ba"><p class="ck-bah">${hl}</p><div class="st3">${stat('Total yang dibayar', rp(X.total), `${X.n}x ${rb(X.monthly)}${X.once ? ` + ${rb(X.once)} di awal` : ''}`)}${stat('Biaya tambahan', X.extra > 0 ? '+' + rb(X.extra) : 'Rp0', jk || 'di luar harga barang', '')}${stat('Setara bunga', yr, 'setahun')}</div>`
    + `<div class="ck-cbt" style="height:12px" aria-hidden="true"><i style="width:${w1.toFixed(1)}%;background:var(--chart-1)"></i><i style="flex:1;background:var(--chart-2)"></i></div>${keys([['var(--chart-1)', `Harga barang ${rb(price)}`], ['var(--chart-2)', 'Biaya tambahan']])}`
    + `<p class="cap ck-how">${ic('calculator', 14, 2)}<span>${X.src === 'est' ? 'Cicilannya masih kira-kira, isi angka dari checkout biar pas. ' : ''}Cara ngitung: hari ini kamu dapet barang seharga ${rb(price)}, biaya sekali bayar dianggap lunas pas checkout, cicilan mulai bulan depan. Dari arus uang itu dicari bunga per bulannya (IRR), terus disetahunin: (1 + bunga sebulan) pangkat 12, dikurang 1.</span></p></div>`;
}
function ckbFoot() {
  if (!isPro() || !numIn(val('c.p'))) return '';
  const sel = val('c.o', 'nabung');
  return `<div class="row" style="gap:10px;justify-content:flex-end;flex-wrap:wrap">${btn(sel === 'cicil' ? 'Tambah ke kewajiban' : sel === 'now' ? 'Catat pembelian' : 'Jadiin target', 'p', { act: 'ckbGo', icon: sel === 'cicil' ? 'calendar-clock' : sel === 'now' ? 'pencil-line' : 'target', is: 18, style: 'width:auto;padding:0 22px' })}</div>`;
}
function ckbPage() {
  const c = val('c.c', 'hobi'), sel = val('c.o', 'nabung'), n = +val('c.n', 12);
  const form = card(`<div><h2 class="h3">Mau beli apa?</h2><p class="cap" style="margin-top:2px">Kita timbang dulu efeknya ke jatah harian sama target kamu.</p></div>` + live('ch', ckbHero)
    + fld('Namanya', textIn('c.n0', 'misal: PS5 Slim, HP baru, liburan', 'Nama barang', { f: true, max: 28 })) + fld('Harganya', moneyIn('c.p', '0', true, 'Harga'))
    + fld('Kategorinya', `<div style="display:flex;gap:6px;flex-wrap:wrap">${CKB_CATS.map(([k, i, nm]) => `<button type="button" class="pill${c === k ? ' on' : ''}" data-act="pick" data-k="c.c" data-v="${k}" style="padding-left:6px">${itile(i, CAT[k][2], 22)}${nm}</button>`).join('')}</div>`)
    + fld('Kalau dicicil, berapa kali?', `<div style="display:flex;gap:6px;flex-wrap:wrap">${[3, 4, 6, 12, 24].map((k) => `<button type="button" class="pill${n === k ? ' on' : ''}" data-act="pick" data-k="c.n" data-v="${k}" aria-pressed="${n === k}">${k}x</button>`).join('')}</div>`)
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('receipt-text', 15, 2)}<span>${isPro() ? 'Admin, bunga, sama biaya layanan dari checkout bisa diisi pas kamu pilih Cicilan.' : 'Biaya asli paylater (admin, bunga, biaya layanan) keitung lengkap di Pro.'}</span></p>`, 'c5');
  return `<div class="g12">${form}<div class="c7 ck-col">${live('cr', () => ckOut('barang', ckbCalc()), 'div', ' class="ck-col"')}${isPro() && sel === 'cicil' && numIn(val('c.p')) ? ckbSchemeCard() : ''}${live('ckf', ckbFoot)}</div></div>`;
}
ACT.ckbGo = () => {
  const R = ckbCalc(), c = val('c.c', 'hobi'), nm = val('c.n0', '').trim() || 'Barang impian', icn = (CKB_CATS.find((x) => x[0] === c) || [, 'package'])[1];
  if (R.sel === 'nabung') {
    const t = { id: 't' + uid(), name: nm, icon: icn, color: CAT[c][2], price: R.price, saved: 0, start: iso(today()), due: iso(R.ready), monthly: R.per, reserved: 0, place: '', deps: [] };
    S.targets.push(t); save(); go('target-' + t.id); toast(`Target ${esc(nm)} jadi`, () => { S.targets = S.targets.filter((x) => x !== t); });
  } else if (R.sel === 'cicil') {
    const b = { id: 'k' + uid(), brand: 'custom', icon: 'calendar-range', name: nm, note: R.X.src === 'est' ? 'Cicilan, nominal kira-kira' : 'Cicilan', kind: 'cicilan', amt: R.X.monthly, next: iso(addM(today(), 1)), total: R.n, paid: 0, rate: isFinite(R.X.mr) ? +(R.X.mr * 100).toFixed(2) : 0, w: (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id };
    S.bills.push(b); save(); go('kewajiban-' + b.id); toast(`Cicilan ${esc(nm)} masuk ke kewajiban`, () => { S.bills = S.bills.filter((x) => x !== b); });
  } else openCatat(`${nm.toLowerCase()} ${R.price}`);
};

// ---------- 2. Resign jadi freelancer ----------
function ckrPre() {
  const tg = S.targets.filter((t) => /darurat|cadangan/i.test(t.name) && t.saved > 0), banks = S.wallets.filter((w) => w.type === 'bank' && w.bal > 0);
  return { tg, banks, tab: tg.reduce((a, t) => a + t.saved, 0) + banks.reduce((a, w) => a + w.bal, 0), ...ckBase() };
}
function ckrPage() {
  const P = ckrPre(), tgt = +val('rs.tgt', 6);
  ckDef('rs.tab', P.tab); ckDef('rs.w', P.bills + P.spend);
  if (isVar()) { ckDef('rs.lo', S.user.low || ''); ckDef('rs.hi', Math.round(avgIncome() / 1e5) * 1e5 || ''); }
  const src = [...P.tg.map((t) => `${esc(t.name)} ${rb(t.saved)}`), ...P.banks.map((w) => `saldo ${esc(w.name)} ${rb(w.bal)}`)].join(' + ');
  const mini = (k, t) => `<div style="display:grid;gap:6px"><span class="cap" style="font-weight:600">${t}</span>${moneyIn(k, '0', false, t)}</div>`;
  const form = card(ckFormHead('resign')
    + fld('Tabungan yang bisa dipakai', moneyIn('rs.tab', '0', true, 'Tabungan yang bisa dipakai')) + (src ? `<p class="cap">Dari ${src}.</p>` : '')
    + fld('Pengeluaran wajib sebulan', moneyIn('rs.w', '0', true, 'Pengeluaran wajib sebulan')) + `<p class="cap">Kewajiban ${rb(P.bills)} + jajan dan belanja periode lalu ${rb(P.spend)}.${isVar() ? '' : ' Setelah resign, iuran BPJS sama alat kerja bisa jadi tanggunganmu sendiri, masukin juga ya.'}</p>`
    + fld(isVar() ? 'Pemasukan freelance sebulan' : 'Perkiraan pemasukan freelance sebulan', `<div class="g2 ck-g2 ck-g2s">${mini('rs.lo', 'Paling sepi')}${mini('rs.hi', 'Biasanya')}</div>`)
    + `<p class="cap">${isVar() ? 'Diisi dari profil sama rata-rata 3 bulan terakhir.' : 'Boleh kosong. Kalau belum ada klien, biarin 0.'}</p>`
    + fld('Pengen tahan berapa bulan tanpa proyek?', `<div style="display:flex;gap:6px;flex-wrap:wrap">${[3, 6, 9, 12].map((m) => `<button type="button" class="pill${tgt === m ? ' on' : ''}" data-act="pick" data-k="rs.tgt" data-v="${m}" aria-pressed="${tgt === m}">${m} bulan</button>`).join('')}</div>`)
    + '<p class="cap">Ini patokanmu sendiri buat nentuin aman atau belum.</p>', 'c5');
  return `<div class="g12">${form}${live('ckr', () => ckOut('resign', ckrCalc()), 'div', ' class="c7 ck-col"')}</div>`;
}
function ckrCalc() {
  const tab = numIn(val('rs.tab')), w = numIn(val('rs.w')), lo = numIn(val('rs.lo')), hi = numIn(val('rs.hi')), tgt = +val('rs.tgt', 6) || 6;
  const run = (inc) => (inc >= w ? Infinity : tab / (w - inc));
  const m0 = w ? tab / w : 0, m1 = lo ? run(lo) : null, m2 = hi ? run(hi) : null;
  const lv = m0 >= tgt ? 'ok' : m0 >= tgt / 2 ? 'w' : 'bad', N = fmtBln(m0), need = Math.max(0, tgt * w - tab), jk = jamKerja(need);
  const R = { ok: !!(tab && w), tab, w, lo, hi, tgt, m0, m1, m2, need, lv, chip: { ok: 'Aman', w: 'Mepet', bad: 'Belum aman' }[lv],
    key: ['rs', tab, w, lo, hi, tgt].join('|'), title: isVar() ? 'Tahan berapa bulan kalau sepi' : 'Resign jadi freelancer', num: `Tahan ${N} bulan` };
  R.vonis = { ok: 'Tabunganmu udah cukup buat jaga-jaga.', w: 'Lumayan, tapi masih mepet.', bad: isVar() ? 'Belum aman kalau proyek sepi lama.' : 'Belum aman buat resign sekarang.' }[lv];
  R.pre = 'Tabunganmu cukup buat'; R.big = `${N} bulan`; R.bigCap = 'kalau proyek belum masuk sama sekali';
  const sepi = m1 == null ? '' : isFinite(m1) ? ` Kalau lagi sepi dapet ${rb(lo)}, tahan <b>${fmtBln(m1)} bulan</b>.` : ` Kalau lagi sepi dapet ${rb(lo)}, pengeluaran wajibnya udah ketutup.`;
  R.expl = `Pengeluaran wajibmu ${rb(w)} sebulan, tabungan ${rb(tab)}.${sepi}` + (need ? ` Biar tahan ${tgt} bulan, kurang <b>${rb(need)}</b>${jk ? ` (${jk})` : ''}.` : ` Udah lewat patokan ${tgt} bulanmu.`);
  R.details = (st) => ckrDetails(R, st);
  return R;
}
function ckrChart(R, W_ = 620, H = 240, fs = 11) {
  const L = 6, Rr = 18, T = 20, B = 28, pw = W_ - L - Rr, ph = H - T - B, N = 12;
  const ser = [['Belum ada proyek', 0, 'var(--chart-1)']];
  if (R.lo) ser.push(['Lagi sepi', R.lo, 'var(--chart-2)']);
  if (R.hi) ser.push(['Biasanya', R.hi, 'var(--chart-3)']);
  const max = Math.max(R.tab, ...ser.map(([, inc]) => Math.min(R.tab + N * (inc - R.w), R.tab * 3)), 1) * 1.08, cid = 'ckrc' + W_;
  const X = (m) => L + m / N * pw, Y = (v) => T + ph - Math.max(0, v) / max * ph;
  const unit = max >= 2e6 ? 1e6 : 1e5, tick = [1, 2, 5, 10, 20, 50].map((k) => k * unit).find((k) => max / k <= 4) || unit * 100;
  let s = `<defs><clipPath id="${cid}"><rect x="${L - 6}" y="${T}" width="${pw + 12}" height="${ph + 8}"/></clipPath></defs>`;
  s += `<line x1="${L}" x2="${W_ - Rr}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" ${G_BASE}/>`;
  if (R.tgt < N) s += `<line x1="${X(R.tgt).toFixed(1)}" x2="${X(R.tgt).toFixed(1)}" y1="${T - 6}" y2="${Y(0).toFixed(1)}" ${G_REF}/>` + gt(X(R.tgt) + 6, T + 4, `Patokan ${R.tgt} bln`, { fs });
  ser.forEach(([, inc, c], i) => {
    const d = R.w - inc, end = d > 0 ? Math.min(N, R.tab / d) : N, P = [];
    for (let k = 0; k < end; k++) P.push([k, R.tab - k * d]);
    P.push([end, R.tab - end * d]);
    const pts = P.map(([m, v]) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    if (!i) s += `<polygon points="${X(0).toFixed(1)},${Y(0).toFixed(1)} ${pts} ${X(end).toFixed(1)},${Y(0).toFixed(1)}" fill="${c}" opacity=".12"/>`;
    s += `<polyline points="${pts}" clip-path="url(#${cid})" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (d > 0 && R.tab / d <= N) {
      s += `<circle cx="${X(end).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="5" fill="var(--surface)" stroke="${c}" stroke-width="2.5"/>`;
      if (!i) s += `<text x="${(X(end) + (end < 1.5 ? 4 : 0)).toFixed(1)}" y="${(Y(0) - 12).toFixed(1)}" text-anchor="${end < 1.5 ? 'start' : end > 10.5 ? 'end' : 'middle'}" font-size="${fs + 1}" font-weight="700" fill="var(--ink)">Habis ${fmtBln(end)} bln</text>`;
    }
  });
  [0, 3, 6, 9, 12].forEach((m) => { s += `<text x="${X(m).toFixed(1)}" y="${H - 6}" text-anchor="${m === 0 ? 'start' : m === N ? 'end' : 'middle'}" font-size="${fs}" fill="var(--ink-3)">${m ? m + ' bln' : 'Sekarang'}</text>`; });
  return `<svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="Sisa tabungan 12 bulan ke depan. Tanpa proyek habis dalam ${fmtBln(R.m0)} bulan.">${s}</svg>`;
}
function ckrDetails(R, st) {
  const leg = keys([['var(--chart-1)', 'Belum ada proyek', R.m0], ...(R.lo ? [['var(--chart-2)', `Lagi sepi ${rb(R.lo)}`, R.m1]] : []), ...(R.hi ? [['var(--chart-3)', `Biasanya ${rb(R.hi)}`, R.m2]] : []), ['ref', `Patokan ${R.tgt} bln`]]
    .map(([c, t, m]) => [c, m === undefined ? t : `${t} · <b style="color:var(--ink)">${isFinite(m) ? fmtBln(m) + ' bln' : 'nggak habis'}</b>`]));
  const chart = card(ct('Sisa tabungan bulan ke bulan', '<span class="cap">12 bulan</span>') + `<div class="only-l fit">${ckrChart(R)}</div><div class="only-s fit">${ckrChart(R, 330, 210, 10)}</div>`
    + leg, 'cek-in' + st, 'animation-delay:80ms');
  const inc = isVar() ? avgIncome() : S.user.income || 0, surplus = Math.round((inc - R.w) / 1e4) * 1e4;
  const subs = S.bills.filter((b) => !b.done && b.kind === 'langganan' && !/kerja/i.test(b.note || '')).reduce((a, b) => a + b.amt, 0);
  const items = [];
  if (R.lv === 'ok') items.push(['party-popper', '#2B8A3E', 'Udah lewat patokanmu', `Tahan ${fmtBln(R.m0)} bulan, lebih dari ${R.tgt} bulan yang kamu pengen. Pisahin di target sendiri biar nggak kepake jajan.`]);
  else if (surplus > 0) {
    const k = Math.ceil(R.need / surplus), n3 = Math.max(0, 3 * R.w - R.tab), k3 = Math.ceil(n3 / surplus);
    if (k <= 18) items.push(['calendar-clock', '#6741D9', isVar() ? `Nambah cadangan ${k} bulan dulu` : `Nunda resign ${k} bulan`, `Sambil nyisihin ${rb(surplus)} sebulan ke cadangan, tabunganmu bisa tahan ${R.tgt} bulan.`]);
    else if (R.tgt > 3 && n3 && k3 <= 18) items.push(['calendar-clock', '#6741D9', 'Kejar cadangan 3 bulan dulu', `Kurang ${rb(n3)}. Nyisihin ${rb(surplus)} sebulan, kekumpul dalam ${k3} bulan${isVar() ? '' : ', abis itu baru mikirin resign'}.`]);
    else items.push(['calendar-clock', '#6741D9', 'Nambah cadangan pelan-pelan', `Sisa ${rb(surplus)} sebulan bisa jadi awal. Gabung sama saran di bawah biar lebih cepet kekumpul.`]);
  }
  else items.push(['piggy-bank', '#D9447E', 'Cari celah nambah cadangan', 'Sekarang pemasukan sama pengeluaran wajibmu hampir pas. Mulai dari pengeluaran yang paling gampang dikurangin.']);
  if (R.lo && isFinite(R.m1)) items.push(['handshake', '#0F8BA0', isVar() ? 'Kunci satu klien rutin' : 'Cari klien pertama dulu', `Kalau ${isVar() ? '' : 'sebelum resign '}udah ada klien yang bayar ${rb(R.lo)} sebulan, tabunganmu tahan ${fmtBln(R.m1)} bulan, bukan ${fmtBln(R.m0)}.`]);
  else if (!R.lo) items.push(['handshake', '#0F8BA0', 'Cari klien pertama dulu', 'Ambil proyek kecil sambil masih kerja. Begitu ada angkanya, isi di kolom Paling sepi buat liat bedanya.']);
  if (subs && R.w > subs && R.tab / (R.w - subs) - R.m0 >= .2 && items.length < 3) items.push(['scissors', '#E8590C', 'Pause langganan dulu', `Langgananmu ${rb(subs)} sebulan. Kalau dipause, tabungan tahan ${fmtBln(R.tab / (R.w - subs))} bulan tanpa proyek.`]);
  const sg = card(ct('Biar lebih tenang') + `<div style="display:grid;gap:10px">${items.slice(0, 3).map(([i, c, t, s]) => `<div class="ck-sgi">${itile(i, c, 36)}<div><b>${t}</b><p class="cap">${s}</p></div></div>`).join('')}</div>`
    + '<p class="cap">Cara ngitung: tabungan dibagi selisih pengeluaran wajib sama pemasukan. Belum termasuk biaya dadakan.</p>', 'cek-in' + st, 'animation-delay:160ms');
  return chart + sg;
}

// ---------- 3. Pindah kos ----------
function ckkPre() {
  const kos = S.bills.find((b) => !b.done && b.kind === 'tinggal'), T = today();
  let wd = 0; for (let k = 1; k <= 30; k++) { const g = addD(T, -k).getDay(); if (g > 0 && g < 6) wd++; }
  const tr = spentBy(addD(T, -30), T, (x) => isSpend(x) && x.cat === 'transport');
  return { kos, o: wd && tr ? Math.round(tr / wd / 500) * 500 : 0 };
}
const ckNum = (k, d = 0) => parseInt(String(val(k, '')).replace(/[^\d]/g, ''), 10) || d;
function ckkPage() {
  const P = ckkPre();
  ckDef('ko.h1', P.kos ? P.kos.amt : ''); ckDef('ko.o1', P.o || '');
  const unit = (k, u, ph, lbl) => `<label class="inp ck-unit"><input class="fi num" inputmode="numeric" autocomplete="off" data-in="${k}" value="${esc(val(k))}" placeholder="${ph}" aria-label="${lbl}"><span>${u}</span></label>`;
  const hd = (i, c, t) => `<span class="ck-vh">${itile(i, c, 30)}${t}</span>`;
  const grid = `<div class="ck-vs">${hd('house', '#6B7280', 'Sekarang')}${hd('key-round', '#0F8BA0', 'Kos baru')}`
    + `<span class="ck-vl">Harga kos sebulan</span>${moneyIn('ko.h1', '0', false, 'Harga kos sekarang')}${moneyIn('ko.h2', '0', false, 'Harga kos baru')}`
    + `<span class="ck-vl">Ongkos ke kantor per hari, pulang-pergi</span>${moneyIn('ko.o1', '0', false, 'Ongkos per hari sekarang')}${moneyIn('ko.o2', '0', false, 'Ongkos per hari dari kos baru')}`
    + `<span class="ck-vl">Waktu di jalan per hari, pulang-pergi</span>${unit('ko.t1', 'menit', '0', 'Waktu di jalan sekarang')}${unit('ko.t2', 'menit', '0', 'Waktu di jalan dari kos baru')}</div>`;
  const note = [P.kos ? `harga kos sekarang dari kewajiban ${esc(P.kos.name)}` : '', P.o ? 'ongkosnya dari catatan transport 30 hari terakhir' : ''].filter(Boolean).join(', ');
  const form = card(ckFormHead('kos') + grid + `<p class="cap">${note ? cap1(note) + '. ' : ''}Ongkos: KRL, ojol, bensin, parkir.</p>`
    + `<div class="g2 ck-g2">${fld('Hari kerja sebulan', `<label class="inp ck-unit"><input class="fi num" inputmode="numeric" autocomplete="off" data-in="ko.d" value="${esc(val('ko.d', '22'))}" placeholder="22" aria-label="Hari kerja sebulan"><span>hari</span></label>`)}${fld('Biaya pindahan, sekali', moneyIn('ko.pin', '0', false, 'Biaya pindahan'))}</div>`
    + '<p class="cap">Biaya pindahan boleh kosong: deposit, angkut barang, perabot.</p>', 'c5');
  return `<div class="g12">${form}${live('ckr', () => ckOut('kos', ckkCalc()), 'div', ' class="c7 ck-col"')}</div>`;
}
function ckkCalc() {
  const h1 = numIn(val('ko.h1')), h2 = numIn(val('ko.h2')), o1 = numIn(val('ko.o1')), o2 = numIn(val('ko.o2')), d = ckNum('ko.d', 22), t1 = ckNum('ko.t1'), t2 = ckNum('ko.t2'), pin = numIn(val('ko.pin'));
  const c1 = h1 + o1 * d, c2 = h2 + o2 * d, diff = c2 - c1, hrs = (t1 - t2) * d / 60, hasT = !!(t1 || t2);
  const same = Math.abs(diff) < Math.max(50000, c1 * .03), lv = same ? 'n' : diff < 0 ? 'ok' : 'w';
  const R = { ok: !!(h1 && h2), h1, h2, o1, o2, d, t1, t2, pin, c1, c2, diff, hrs, hasT, same, lv, chip: same ? 'Mirip aja' : diff < 0 ? 'Lebih hemat' : 'Lebih mahal',
    key: ['ko', h1, h2, o1, o2, d, t1, t2, pin].join('|'), title: `Pindah ke kos ${rb(h2)}`, num: `${diff <= 0 ? 'Hemat' : 'Nambah'} ${rb(Math.abs(diff))} sebulan` };
  R.vonis = same ? 'Bedanya tipis. Pilih yang bikin kamu lebih nyaman.' : diff < 0 ? 'Kos baru lebih hemat, udah dihitung sama ongkosnya.' : 'Kos baru lebih mahal kalau ongkosnya ikut dihitung.';
  R.pre = 'Selisih asli';
  R.big = diff === 0 ? 'Rp0' : diff < 0 ? `Hemat ${rb(-diff)}` : `+${rb(diff)}`;
  R.bigCls = same ? '' : diff < 0 ? 'in' : 'out';
  const jk = diff > 0 ? jamKerja(diff) : '';
  R.bigCap = `sebulan, udah termasuk ongkos ke kantor${jk ? ` · ${jk}` : ''}`;
  R.chips = hasT && hrs ? `<span class="ck-pill${hrs > 0 ? ' ok' : ''}">${ic('clock', 15, 2.2)}${hrs > 0 ? 'Hemat' : 'Nambah'} ${fmtJam(Math.abs(hrs))} jam sebulan di jalan</span>` : '';
  const parts = [h2 === h1 ? 'harga kosnya sama' : `harga kos ${h2 < h1 ? 'lebih murah' : 'lebih mahal'} <b>${rb(Math.abs(h2 - h1))}</b>`];
  const od = (o2 - o1) * d; if (o1 || o2) parts.push(od === 0 ? 'ongkosnya sama' : `ongkos ${od < 0 ? 'hemat' : 'nambah'} <b>${rb(Math.abs(od))}</b> sebulan`);
  R.expl = cap1(parts.join(', ')) + '.';
  R.details = (st) => ckkDetails(R, st);
  return R;
}
function ckkDetails(R, st) {
  const mx = Math.max(R.c1, R.c2, 1);
  const bar = (lbl, i, c, h, o, tot, t) => `<div class="ck-cb"><div class="between"><span class="row" style="gap:8px">${itile(i, c, 28)}<b style="font-size:15px">${lbl}</b></span><b class="num">${rp(tot)}</b></div>`
    + `<div class="ck-cbt" style="width:${Math.max(4, tot / mx * 100).toFixed(1)}%"><i style="flex:${h};background:${c}"></i><i style="flex:${o};background:color-mix(in srgb,${c} 40%,var(--surface))"></i></div>`
    + `<span class="cap">Kos ${rb(h)} + ongkos ${rb(o)}${R.hasT ? ` · ${fmtJam(t * R.d / 60)} jam di jalan` : ''}</span></div>`;
  const jd = Math.round(-R.diff / 30 / 500) * 500;
  const cmp = card(ct('Sebulan, sekarang vs kos baru', `<span class="cap">${R.d} hari kerja</span>`) + bar('Sekarang', 'house', '#6B7280', R.h1, R.o1 * R.d, R.c1, R.t1) + bar('Kos baru', 'key-round', '#0F8BA0', R.h2, R.o2 * R.d, R.c2, R.t2)
    + `<div class="ck-fxrow">${ic('wallet', 16, 2)}<span>Efek ke jatah harian: ${jd === 0 ? 'hampir nggak berubah' : `${jd > 0 ? 'naik' : 'turun'} sekitar <b>${rb(Math.abs(jd))}</b> sehari`}.</span></div>`, 'cek-in' + st, 'animation-delay:80ms');
  const ph = (S.profile && S.profile.jam !== false) ? avgIncome() / ((S.profile && S.profile.jamBulan) || 173) : 0, h = Math.abs(R.hrs);
  let line;
  if (R.same) line = `Bedanya cuma ${rb(Math.abs(R.diff))} sebulan.${R.hasT && R.hrs > 0 ? ` Plus hemat ${fmtJam(h)} jam di jalan, lumayan buat istirahat.` : ' Pilih yang lingkungannya bikin kamu betah.'}`;
  else if (R.diff < 0 && R.hrs >= 0) line = R.pin ? `Biaya pindahan ${rb(R.pin)} balik modal dalam ${Math.ceil(R.pin / -R.diff)} bulan, abis itu hematnya kerasa tiap bulan.` : 'Lebih hemat dan nggak nambah waktu di jalan. Tinggal cek biaya pindahannya.';
  else if (R.diff < 0) line = `Hemat ${rb(-R.diff)} sebulan, tapi ${fmtJam(h)} jam lebih lama di jalan. Coba bayangin capeknya juga, itu setara ${rb(-R.diff / h)} per jam.`;
  else if (R.hrs > 0) line = `Kamu bayar sekitar ${rb(R.diff / h)} buat tiap jam yang kebeli${ph ? `, ${R.diff / h < ph ? 'lebih murah' : 'lebih mahal'} dari penghasilanmu per jam (${rb(ph)})` : ''}. Kalau waktunya kepake buat istirahat atau proyekan, bisa jadi sepadan.`;
  else if (R.hrs < 0 && R.h2 < R.h1) line = `Harga kosnya lebih murah, tapi ongkos bikin totalnya nambah ${rb(R.diff)} sebulan, plus ${fmtJam(h)} jam lebih lama di jalan. Coba cari yang lebih deket kantor.`;
  else line = `${R.hrs < 0 ? `Lebih mahal ${rb(R.diff)} dan ${fmtJam(h)} jam lebih lama di jalan.` : `Lebih mahal ${rb(R.diff)} sebulan.`} Kalau alasannya lebih nyaman atau lebih aman, tetap masuk akal, tinggal disiapin.`;
  const sg = card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('lightbulb', '#E8590C', 38)}<div style="display:grid;gap:2px"><b>Saran</b><p class="ck-ex">${line}</p></div></div>`, 'cek-in' + st, 'animation-delay:160ms');
  return cmp + sg;
}

// ---------- 4. Nikah atau punya anak (yang disimpen cuma jumlah anak, kalau user minta) ----------
const KL = {
  anak: [['kl.a1', 'Susu & popok', 'milk'], ['kl.a2', 'Daycare atau ART', 'baby'], ['kl.a3', 'BPJS tambah anggota', 'shield-plus'], ['kl.a4', 'Kontrakan lebih gede', 'house-plus']],
  nikah: [['kl.n1', 'Kontrakan lebih gede', 'house-plus'], ['kl.n2', 'Makan & belanja nambah', 'shopping-cart'], ['kl.n3', 'BPJS tambah anggota', 'shield-plus']],
};
const cklDefJ = () => (prof().tang === 'pasangan' || (prof().anak || 0) > 0 ? 'anak' : 'nikah');
function cklPre() {
  const { pp } = ckBase(), members = 1 + (prof().tang === 'pasangan' ? 1 : 0) + (prof().anak || 0);
  const bp = S.bills.find((b) => !b.done && /bpjs/i.test(b.name)), day = S.bills.find((b) => !b.done && b.kind === 'anak');
  const r = (v) => Math.round(v / 1e4) * 1e4;
  return { bp, day, members, bpjs: bp ? r(bp.amt / members) : 0, anak: r(spentBy(pp.start, pp.next, (x) => isSpend(x) && x.cat === 'anak')), makan: r(spentBy(pp.start, pp.next, (x) => isSpend(x) && (x.cat === 'makan' || x.cat === 'belanja'))) };
}
function cklPage() {
  const jn = val('kl.j', cklDefJ()), P = cklPre(), n = prof().anak || 0;
  if (jn === 'anak') { ckDef('kl.a1', P.anak || ''); ckDef('kl.a2', P.day ? P.day.amt : ''); ckDef('kl.a3', P.bpjs || ''); }
  else { ckDef('kl.n2', P.makan || ''); ckDef('kl.n3', P.bpjs || ''); }
  const seg = `<div class="seg2 ck-seg" role="group" aria-label="Mau ngecek apa">${[['nikah', 'heart', 'Nikah'], ['anak', 'baby', 'Punya anak']].map(([v, i, t]) => `<button type="button" class="${jn === v ? 'on' : ''}" data-act="setr" data-k="kl.j" data-v="${v}" aria-pressed="${jn === v}">${ic(i, 16, 2)}${t}</button>`).join('')}</div>`;
  const src = { 'kl.a1': P.anak ? 'Dari belanja kategori Anak periode lalu' : '', 'kl.a2': P.day ? `Kayak ${esc(P.day.name)} sekarang` : '', 'kl.a3': P.bp ? `${esc(P.bp.name)} dibagi ${P.members} orang` : '', 'kl.n2': P.makan ? 'Makan dan belanjamu sendiri periode lalu' : '', 'kl.n3': P.bp ? `Kayak ${esc(P.bp.name)} kamu` : '' };
  const lines = KL[jn].map(([k, t, i]) => `<div class="ck-cl">${itile(i, '#D9447E', 36)}<div style="flex:1;min-width:0;display:grid;gap:6px"><span class="lbl" style="margin:0">${t}</span>${moneyIn(k, '0', false, t)}${src[k] ? `<span class="cap">${src[k]}</span>` : ''}</div></div>`).join('');
  const kid = jn === 'anak' ? `<div class="ck-note">${ic('baby', 16, 2)}<span>Dihitung buat anak ke-${n + 1}.${n < 3 ? ` Udah lahir? <button type="button" class="ck-lnk" data-act="cklKid">Update profil jadi ${n + 1} anak</button>` : ''}</span></div>`
    : `<div class="ck-note">${ic('info', 16, 2)}<span>Udah nikah? Ubah di <a class="brand" href="#situasi" style="font-weight:600">Situasi kamu</a> biar sarannya ikut nyesuaiin.</span></div>`;
  const form = card(ckFormHead('keluarga', 'Biaya baru per bulan') + seg + lines + fld('Pemasukan pasangan sebulan (boleh kosong)', moneyIn('kl.pas', '0', false, 'Pemasukan pasangan'))
    + '<p class="cap">Isi kalau uangnya belum ikut kecatat di sini. Isian ini nggak disimpen.</p>' + kid, 'c5');
  return `<div class="g12">${form}${live('ckr', () => ckOut('keluarga', cklCalc()), 'div', ' class="c7 ck-col"')}</div>`;
}
function cklCalc() {
  const jn = val('kl.j', cklDefJ()), C = KL[jn].reduce((a, [k]) => a + numIn(val(k)), 0), I = numIn(val('kl.pas')), J = jatah(), net = C - I;
  const nd = Math.floor((J.daily - net / 30) / 500) * 500, ratio = J.daily ? nd / J.daily : 0;
  const lv = nd <= 0 ? 'bad' : ratio >= .8 ? 'ok' : ratio >= .5 ? 'w' : 'bad', who = jn === 'nikah' ? 'berdua' : 'sekeluarga';
  const R = { ok: C > 0 || I > 0, jn, C, I, J, net, nd, lv, who, chip: nd <= 0 ? 'Belum cukup' : { ok: 'Aman', w: 'Mepet', bad: 'Berat' }[lv],
    key: ['kl', jn, C, I].join('|'), title: 'Cek nikah atau punya anak', num: `${rb(Math.max(0, nd))} sehari` };
  R.vonis = { ok: 'Masih longgar buat biaya baru ini.', w: 'Bisa, tapi jatah harian jadi lebih ketat.', bad: nd <= 0 ? 'Belum cukup kalau cuma dari pemasukan sekarang.' : 'Berat kalau cuma dari pemasukan sekarang.' }[lv];
  R.pre = 'Aman belanja'; R.big = rp(Math.max(0, nd)); R.bigCap = nd > 0 ? `sehari buat ${who}` : 'sehari. Jatah sekarang belum nutup biaya barunya';
  const jk = jamKerja(C);
  R.expl = `Biaya baru <b>${rb(C)}</b> sebulan${jk ? ` (${jk})` : ''}${I ? `, ditambah pemasukan pasangan <b class="in">${rb(I)}</b>` : ''}. Jatah harian dari ${rb(J.daily)} jadi <b>${rb(Math.max(0, nd))}</b>.`;
  R.details = (st) => cklDetails(R, st);
  return R;
}
function cklDetails(R, st) {
  const plans = S.targets.filter((t) => t.saved < t.price).map((t) => ({ t, P: targetPlan(t) })), sumPer = plans.reduce((a, x) => a + x.P.per, 0), gap = Math.max(0, R.net);
  let body;
  if (!plans.length) body = '<p class="cap">Belum ada target yang jalan.</p>';
  else if (!gap) body = `<p class="ck-ex">Target aman. Malah ada sisa <b class="in">${rb(-R.net)}</b> sebulan kalau mau ditambahin ke target.</p>`;
  else {
    body = `<p class="ck-ex">Kalau jatah harian mau tetap <b>${rb(R.J.daily)}</b>, setoran target perlu dikurangin <b>${rb(gap)}</b> sebulan. Kira-kira jadinya:</p>`
      + lst(plans.map(({ t, P }) => {
        const np = Math.max(0, Math.round((P.per - (sumPer ? Math.min(P.per, gap * P.per / sumPer) : 0)) / 1000) * 1000), nm = np > 0 ? Math.ceil(P.need / np) : 0;
        return li(itile(t.icon, t.color, 36), esc(t.name), `Setoran ${rb(P.per)} jadi ${rb(np)}`, `<span class="v num" style="font-size:14px">${nm ? `${my(t.due)} → ${my(addM(today(), nm))}` : 'Berhenti dulu'}</span>`);
      }).join(''))
      + (gap > sumPer ? `<p class="cap">Masih kurang ${rb(gap - sumPer)} sebulan walau setoran target distop. Sisanya kepotong dari jatah harian.</p>` : '');
  }
  const tc = card(ct('Efek ke target', `<span class="cap">${plans.length} target jalan</span>`) + body, 'cek-in' + st, 'animation-delay:80ms');
  const B = ckBase(), spendM = B.bills + B.spend + R.C, dd = S.targets.find((t) => /darurat|cadangan/i.test(t.name)), saved = dd ? dd.saved : 0;
  const m = +val('kl.dd', 3), cov = spendM ? saved / spendM : 0, goal = Math.round(m * spendM / 1e5) * 1e5, need = Math.max(0, goal - saved);
  const ddc = card(ct('Dana darurat', dd ? `<span class="cap">${esc(dd.name)}</span>` : '')
    + `<p class="ck-ex">Sekarang ${rb(saved)}, tahan sekitar <b>${fmtBln(cov)} bulan</b> pengeluaran ${R.who} nanti (${rb(spendM)} sebulan).</p>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap"><span class="cap" style="font-weight:600">Mau tahan berapa bulan?</span>${[3, 6, 9, 12].map((k) => `<button type="button" class="pill${m === k ? ' on' : ''}" data-act="pick" data-k="kl.dd" data-v="${k}" aria-pressed="${m === k}">${k} bulan</button>`).join('')}</div>`
    + (need ? `<div class="ck-sgi">${itile('shield', '#0F8BA0', 36)}<div style="flex:1;min-width:0"><b>Butuh ${rb(need)} lagi</b><p class="cap">Kalau dikejar setahun, sekitar ${rb(Math.ceil(need / 12 / 1e4) * 1e4)} sebulan.</p></div>${btn(dd ? `Ubah target jadi ${rb(goal)}` : 'Bikin targetnya', 's sm', { act: 'cklDD', data: { m } })}</div>`
      : `<div class="ck-sgi">${itile('circle-check', '#1a7a3a', 36)}<div><b>Udah cukup buat ${m} bulan</b><p class="cap">Sisanya bisa buat target lain.</p></div></div>`)
    + '<p class="cap">Angka bulannya kamu yang nentuin, sesuai rasa aman masing-masing.</p>', 'cek-in' + st, 'animation-delay:160ms');
  return tc + ddc;
}
ACT.cklDD = (el) => {
  const R = cklCalc(), m = +el.dataset.m, B = ckBase(), goal = Math.round(m * (B.bills + B.spend + R.C) / 1e5) * 1e5;
  const dd = S.targets.find((t) => /darurat|cadangan/i.test(t.name));
  if (dd) { const old = dd.price; dd.price = goal; save(); toast(`Target ${esc(dd.name)} jadi ${rb(goal)}`, () => { dd.price = old; }); return 'render'; }
  if (!canAdd('target')) { toast('Target di paket gratis udah penuh', null, 'circle-alert'); return; }
  const t = { id: 't' + uid(), name: 'Dana darurat keluarga', icon: 'shield', color: '#0F8BA0', price: goal, saved: 0, start: iso(today()), due: iso(addM(today(), 12)), monthly: Math.ceil(goal / 12 / 1e3) * 1e3, reserved: 0, place: '', deps: [] };
  S.targets.push(t); save(); toast(`Target ${esc(t.name)} ${rb(goal)} dibikin`, () => { S.targets = S.targets.filter((x) => x !== t); }); return 'render';
};
ACT.cklKid = () => { const n0 = prof().anak || 0; S.profile.anak = Math.min(3, n0 + 1); save(); toast(`Profil diupdate: ${S.profile.anak} anak`, () => { S.profile.anak = n0; }, 'baby'); return 'render'; };

// buat mockup: isi beberapa hasil cek contoh di hub. Jalanin cekDemo() di console.
function cekDemo() {
  const at = (d) => iso(addD(new Date(), -d));
  S.cek = [
    { id: 'c' + uid(), jenis: 'barang', title: 'HP baru Rp4,5jt', verdict: 'Mikir dulu', lv: 'w', num: '60% dari gaji sebulan', at: at(0), inp: { 'c.n0': 'HP baru', 'c.p': '4500000', 'c.c': 'pribadi', 'c.n': '12', 'c.o': 'cicil' } },
    { id: 'c' + uid(), jenis: 'kos', title: 'Pindah ke kos Rp1,5jt', verdict: 'Lebih hemat', lv: 'ok', num: 'Hemat Rp168rb sebulan', at: at(3), inp: { 'ko.h1': '1800000', 'ko.h2': '1500000', 'ko.o1': '6000', 'ko.o2': '12000', 'ko.t1': '50', 'ko.t2': '80' } },
    { id: 'c' + uid(), jenis: 'resign', title: 'Resign jadi freelancer', verdict: 'Belum aman', lv: 'bad', num: 'Tahan 1,5 bulan', at: at(9) },
  ];
  save(); render();
}

// =====================================================================
// Bagi-bagi uang nyasar (Gratis): pemasukan nggak rutin >= Rp1jt ditawarin dibagi tiga
// Contoh buat mockup: addTx({ k: 'in', a: 3000000, cat: 'bonus', w: 'bca', n: 'Bonus akhir tahun' }); save(); render();
// Uang bebas: S.fun = { a, left, from }, dikeluarin dari jatah harian di jatah() (core.js)
// =====================================================================
const NYS_MIN = 1e6;
function nyasarOk(x) {
  if (!x || x.k !== 'in' || x.target || x.a < NYS_MIN) return false;
  const bonus = /\b(thr|bonus|insentif|angpao)\b/i.test(x.n || '');
  if (x.cat === 'gaji') return bonus;
  if (x.cat === 'proyek' && isVar()) return bonus; // buat freelancer, bayaran proyek itu pemasukan rutin
  return ['bonus', 'proyek', 'usaha'].includes(x.cat) || bonus;
}
function nyasarPending() { const from = addD(today(), -21); return S.tx.filter((x) => !x.split && !x.nyskip && new Date(x.t) >= from && nyasarOk(x)); }
function nyasarLink(ids) { const x = (ids || []).map((id) => S.tx.find((t) => t.id === id)).find(nyasarOk); return x ? { label: 'Bagi sekarang', href: '#nyasar-' + x.id } : null; }
// kartu Beranda: yang belum dibagi; kalau nggak ada tapi masih ada uang bebas, tampil sisa uang bebas; selain itu ''
function nyasarCard(cls = '') {
  const L = nyasarPending(), F = S.fun;
  if (L.length) {
    const x = L[0], tot = L.reduce((a, y) => a + y.a, 0);
    return `<section class="card nys-card ${cls}"><span class="nys-bg" aria-hidden="true">${ic('hand-coins', 120, 1.4)}</span><div class="nys-cr">${stile('hand-coins', '#0F766E', 44)}<div class="nys-cm"><b class="nys-ct">${L.length > 1 ? `Ada ${L.length} uang nyasar ${rb(tot)} belum dibagi` : `Ada uang nyasar ${rb(x.a)} belum dibagi`}</b><p class="cap">${esc(x.n)} · ${relDay(x.t)}. Mau dibagi buat utang, cadangan, sama seneng-seneng?</p></div>`
      + `<div class="nys-ca">${btn('Bagi sekarang', 'p sm', { href: '#nyasar-' + x.id, icon: 'split', is: 15 })}</div></div><button type="button" class="x nys-x" data-act="nysSkip" data-id="${x.id}" aria-label="Tutup, nggak usah dibagi">${ic('x', 16, 2.2)}</button></section>`;
  }
  if (F && F.left > 0) {
    return `<section class="card nys-card nys-fun ${cls}"><span class="nys-bg" aria-hidden="true">${ic('party-popper', 120, 1.4)}</span><div class="nys-cr">${stile('party-popper', '#E8590C', 44)}<div class="nys-cm"><b class="nys-ct">Uang bebas tinggal ${rb(F.left)}</b><p class="cap">Dari uang nyasar. Pakai tanpa ngurangin jatah harian.</p></div>`
      + `<div class="nys-ca">${btn('Pakai', 's sm', { href: '#nyasar-' + F.from })}</div></div></section>`;
  }
  return '';
}
const nysDebts = () => S.bills.filter((b) => b.total && !b.done && b.total - (b.paid || 0) > 0).sort((a, b) => (b.rate || 0) - (a.rate || 0));
const nysTargets = () => { const lk = lockedIds('target'), dd = (t) => (/darurat|cadangan/i.test(t.name) ? 1 : 0); return S.targets.filter((t) => !lk.has(t.id) && t.saved < t.price).sort((a, b) => dd(b) - dd(a)); };
function nysSuggest(x, mode = 'saran') {
  const a = x.a, D = nysDebts(), T = nysTargets(), b = D.find((d) => d.id === val('ny.b')) || D[0], r10 = (v) => Math.round(v / 1e4) * 1e4;
  let l = 0, c = 0;
  if (mode === 'rata') { l = b ? r10(a / (T.length ? 3 : 2)) : 0; c = T.length ? r10(a / (b ? 3 : 2)) : 0; }
  else if (mode === 'cadangan') c = T.length ? a : 0;
  else if (b) { const k = Math.floor(a * .5 / b.amt); l = k ? Math.min(k, b.total - (b.paid || 0)) * b.amt : r10(a * .5); c = T.length ? r10(a * .3) : 0; }
  else c = T.length ? r10(a * .6) : 0;
  if (b) l = Math.min(l, (b.total - (b.paid || 0)) * b.amt);
  return { l, c };
}
function nysVals(x) { const l = nysDebts().length ? numIn(val('ny.l')) : 0, c = nysTargets().length ? numIn(val('ny.c')) : 0; return { l, c, f: x.a - l - c }; }
const NYS_COL = ['#C5B5FF', '#8EE3EF', '#FFD8A8'];
function nysBar(v, a) {
  const parts = [['Lunasin', v.l], ['Cadangan', v.c], ['Bebas', Math.max(0, v.f)]];
  return `<div class="nys-bar" role="img" aria-label="Lunasin ${rb(v.l)}, cadangan ${rb(v.c)}, bebas ${rb(Math.max(0, v.f))} dari ${rb(a)}">${parts.map(([, n], i) => (n > 0 ? `<i style="flex:${n};background:${NYS_COL[i]}"></i>` : '')).join('')}</div>`
    + `<div class="nys-leg">${parts.map(([t, n], i) => `<div><span class="row" style="gap:6px"><i class="nys-dot" style="background:${NYS_COL[i]}"></i>${t}</span><b class="num">${rb(n)}</b></div>`).join('')}</div>`;
}
const nysFix = (k, v, t) => `<button type="button" class="pill sm" data-act="pick" data-k="${k}" data-v="${v}" data-money="1">${t}</button>`;
function nysNoteL() {
  const b = S.bills.find((y) => y.id === val('ny.b')), l = numIn(val('ny.l'));
  if (!b) return '';
  const rem = b.total - (b.paid || 0), max = rem * b.amt;
  if (!l) return `<p class="cap">Isi 0 kalau nggak mau lunasin apa-apa. Sisa utangnya ${rb(max)}.</p>`;
  if (l > max) return `<div class="nys-n"><p class="cap">Sisa utang ${esc(b.name)} cuma ${rb(max)}.</p>${nysFix('ny.l', max, `Pasin ke ${rb(max)}`)}</div>`;
  const k = Math.floor(l / b.amt), r = l - k * b.amt;
  const main = k ? (k === rem ? `<b>Lunas!</b> ${esc(b.name)} beres, ${rb(b.amt)} sebulan balik ke jatahmu.` : `Nutup <b>${k} cicilan</b> terdekat. Sisa ${rem}x jadi <b>${rem - k}x</b>, berikutnya ${myLong(addM(new Date(b.next), k))}.`) : `Belum nutup 1 cicilan penuh (${rb(b.amt)}).`;
  const soon = k && k < rem && new Date(b.next) < period().next ? ` Tagihan yang jatuh tempo ${inDays(b.next)} ikut ketutup, jatah harianmu naik.` : '';
  return `<div class="nys-n">${pbar(((b.paid || 0) + k) / b.total, '#6741D9')}<p class="cap">${main}${soon}${r > 0 ? ` Sisa ${rb(r)} kecatat bayar sebagian, tenornya belum kepotong.` : ''}</p>${r > 0 && (k ? k * b.amt : b.amt) <= max ? nysFix('ny.l', k ? k * b.amt : b.amt, `Bulatin ke ${k || 1} cicilan`) : ''}</div>`;
}
function nysNoteC() {
  const t = S.targets.find((y) => y.id === val('ny.t')), c = numIn(val('ny.c'));
  if (!t) return '';
  const nv = t.saved + c, p = Math.min(1, nv / t.price);
  return `<div class="nys-n">${pbar(p, t.color)}<p class="cap">${c ? `${esc(t.name)} jadi <b>${rb(nv)}</b> dari ${rb(t.price)} (${Math.round(p * 100)}%).` : `${esc(t.name)} sekarang ${rb(t.saved)} dari ${rb(t.price)}.`}${c > t.price - t.saved ? ' Udah lewat targetnya, kelebihannya tetap kesimpen.' : ''}</p></div>`;
}
function nysNoteF(x) {
  const { f } = nysVals(x);
  return `<p class="nys-f num${f < 0 ? ' out' : ''}">${f < 0 ? '-' : ''}${rp(Math.abs(f))}</p><p class="cap">${f < 0 ? `Kelebihan ${rb(-f)}. Kurangin bagian lunasin atau cadangan.` : 'Otomatis sisa dari dua bagian lain. Dipisah dari jatah harian, jadi jajan dari sini nggak bikin jatahmu turun.'}</p>${f > 0 ? `<p class="ck-note">${ic('pencil-line', 16, 2)}<span>Abis dibagi, catat jajannya dari halaman ini. Sisanya bisa digabung ke jatah harian kapan aja.</span></p>` : ''}`;
}
function nysFoot(x) {
  const v = nysVals(x), w = W(x.w), out = v.l + v.c, low = !!w && out > w.bal, bad = v.f < 0 || low;
  const msg = v.f < 0 ? `Kelebihan ${rb(-v.f)} dari uang nyasarnya` : low ? `Saldo ${esc(w.name)} tinggal ${rp(w.bal)}, kurang buat bayar ${rb(out)}` : `Lunasin ${rb(v.l)} · Cadangan ${rb(v.c)} · Bebas ${rb(v.f)}`;
  return `<div class="card nys-ft"><div class="row" style="gap:10px;flex:1 1 260px;min-width:0">${ic(bad ? 'circle-alert' : 'circle-check', 22, 2, ` style="color:var(--${bad ? 'warning' : 'positive'});flex:none"`)}<div style="min-width:0"><b style="font-size:15px">${bad ? 'Belum pas' : 'Udah pas, totalnya ' + rb(x.a)}</b><p class="cap">${msg}</p></div></div>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto">${btn('Nggak usah dibagi', 'g sm', { act: 'nysSkip', data: { id: x.id } })}${btn(`Bagi ${rb(x.a)}`, 'p', { act: 'nysSave', data: { id: x.id }, disabled: bad, icon: 'split', is: 18, style: 'width:auto;padding:0 24px' })}</div></div>`;
}
const nysHero = (x, inner, right, cls = '') => `<section class="nys-hero c12 ${cls}" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 320, 230)}${orn.rings('left:-90px;bottom:-130px', 280, .16)}<span class="ck-abs only-l">${orn.coin('left:40%;top:20px', 46, -14)}${orn.coin('left:calc(40% + 48px);top:62px', 28, 12, true)}</span>${orn.spark('right:24px;top:18px', 14, '#eac6b8')}`
  + `<div class="nys-hl">${inner}</div><div class="nys-hr">${right}</div></section>`;
PAGES.nyasar = (id) => {
  const x = S.tx.find((t) => t.id === id);
  if (!x || x.k !== 'in') return head('Bagi-bagi uang nyasar', '', '', ['Beranda', '#beranda']) + card(`<div style="display:grid;gap:10px;justify-items:center;text-align:center;padding:30px">${itile('hand-coins', '#0F766E', 56)}<p class="h3">Catatannya udah nggak ada</p><p class="cap">Mungkin udah dihapus. Uang nyasar baru bakal muncul di Beranda.</p>${btn('Ke Beranda', 'p sm', { href: '#beranda' })}</div>`);
  return x.split ? nysDone(x) : nysForm(x);
};
function nysForm(x) {
  const D = nysDebts(), T = nysTargets(), w = W(x.w), m = val('ny.m', 'saran');
  if (UI['ny.b'] == null) UI['ny.b'] = D[0] ? D[0].id : '';
  if (UI['ny.t'] == null) UI['ny.t'] = T[0] ? T[0].id : '';
  if (UI['ny.l'] == null) { const s = nysSuggest(x); UI['ny.l'] = String(s.l); UI['ny.c'] = String(s.c); }
  const cat = CAT[x.cat] || ['Uang masuk', 'banknote'];
  const hero = nysHero(x, `<span class="nys-tag">${ic(cat[1], 14, 2.2)}${esc(cat[0])}</span><p class="nys-lb">Uang nyasar masuk</p><p class="nys-big num">+${rp(x.a)}</p><p class="nys-sub">${esc(x.n)} · ${esc(w ? w.name : '')} · ${relDay(x.t)}</p>`, live('nyb', () => nysBar(nysVals(x), x.a)));
  const pre = `<div class="nys-pre c12"><span class="cap" style="font-weight:600">Pembagian</span>${[['saran', 'Saran kami'], ['rata', 'Bagi rata'], ['cadangan', 'Semua ke cadangan']].map(([k, t]) => `<button type="button" class="pill${m === k ? ' on' : ''}" data-act="nysPreset" data-id="${x.id}" data-m="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}`
    + `<span class="cap nys-pc">${D.length ? 'Saran kami: setengah buat utang, 30% cadangan, sisanya bebas.' : 'Saran kami: 60% cadangan, sisanya bebas.'} Nominalnya bebas kamu ubah.</span></div>`;
  const bk = (i, c, t, s, body, cls = '') => card(`<div class="row" style="gap:12px">${stile(i, c, 42)}<div style="flex:1;min-width:0"><p class="h3">${t}</p><p class="cap">${s}</p></div></div>${body}`, 'c4 nys-bk ' + cls);
  const sel = (k, opts, lbl) => `<label class="inp fsel-w">${selectBox(k, opts, val(k), lbl)}</label>`;
  const b1 = bk('receipt-text', '#6741D9', 'Lunasin utang', 'Paylater atau cicilan', D.length
    ? fld('Bayar yang mana', sel('ny.b', D.map((b) => [b.id, `${b.name} · sisa ${b.total - (b.paid || 0)}x ${rb(b.amt)}`]), 'Cicilan yang mau dilunasin')) + fld('Nominal', moneyIn('ny.l', '0', false, 'Buat lunasin')) + live('nyl', nysNoteL)
    : `<div class="nys-none">${itile('circle-check', '#2B8A3E', 44)}<b>Nggak ada utang yang jalan</b><p class="cap">Bagian ini dilewat. Uangnya dibagi ke dua bagian lain.</p></div>`, D.length ? '' : 'nys-e');
  const b2 = bk('shield', '#0F8BA0', 'Cadangan', 'Disetor ke target', T.length
    ? fld('Masuk ke target', sel('ny.t', T.map((t) => [t.id, `${t.name} · ${Math.round(t.saved / t.price * 100)}%`]), 'Target')) + fld('Nominal', moneyIn('ny.c', '0', false, 'Buat cadangan')) + live('nyc', nysNoteC)
    : `<div class="nys-none">${itile('target', '#0F8BA0', 44)}<b>Belum ada target</b><p class="cap"><a class="brand" href="#target-baru" style="font-weight:600">Bikin target</a> dulu, atau biarin bagian ini kosong.</p></div>`, T.length ? '' : 'nys-e');
  const b3 = bk('party-popper', '#E8590C', 'Bebas dipakai tanpa rasa bersalah', 'Nggak ngurangin jatah harian', live('nyf', () => nysNoteF(x), 'div', ' style="display:grid;gap:8px"'), 'nys-fb');
  return head('Bagi-bagi uang nyasar', 'Biar uang yang nggak rutin ini kerasa manfaatnya', '', ['Beranda', '#beranda'])
    + `<div class="g12">${hero}${pre}${b1}${b2}${b3}${live('nyft', () => nysFoot(x), 'div', ' class="c12"')}</div>`;
}
function nysDone(x) {
  const I = x.splitInfo || {}, b = I.bill && S.bills.find((y) => y.id === I.bill), t = I.tg && S.targets.find((y) => y.id === I.tg);
  const hero = nysHero(x, `<span class="nys-tag">${ic('circle-check', 14, 2.4)}Udah kebagi</span><p class="nys-lb">${esc(x.n)}</p><p class="nys-big num">${rp(x.a)}</p><p class="nys-sub">Masuk ke ${esc(W(x.w)?.name || '')} · ${relDay(x.t)}</p>`, nysBar({ l: I.l || 0, c: I.c || 0, f: I.f || 0 }, x.a), 'nys-done');
  const row = (i, c, tt, sub, v) => li(stile(i, c, 40), tt, sub, `<span class="v num">${rb(v)}</span>`);
  const rows = (I.l ? row('receipt-text', '#6741D9', b ? esc(b.name) : 'Lunasin utang', `Lunasin · ${b ? (b.done ? 'lunas, beres' : I.k ? `${I.k} cicilan kebayar, sisa ${b.total - b.paid}x` : 'bayar sebagian') : ''}`, I.l) : '')
    + (I.c ? row('shield', '#0F8BA0', t ? esc(t.name) : 'Cadangan', t ? `Cadangan · sekarang ${Math.round(Math.min(1, t.saved / t.price) * 100)}% dari ${rb(t.price)}` : 'Cadangan', I.c) : '')
    + (I.f ? row('party-popper', '#E8590C', 'Uang bebas', 'Dipisah dari jatah harian', I.f) : '');
  const sum = card(ct('Ke mana aja', `<span class="cap">${I.at ? relDay(I.at) : ''}</span>`) + lst(rows || li(itile('info', '#6B7280', 40), 'Nggak ada yang dibagi')) + `<a class="brand" href="#beranda" style="font-weight:600;font-size:14px">Balik ke Beranda</a>`, 'c7');
  return head('Uang nyasar udah kebagi', 'Tinggal dinikmatin', '', ['Beranda', '#beranda']) + `<div class="g12">${hero}${sum}${nysFunCard()}</div>`;
}
function nysFunCard() {
  const F = S.fun, J = jatah();
  if (!F || !F.a) return card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('shield-check', '#2B8A3E', 40)}<div><b>Jatah harianmu ${rb(J.daily)}</b><p class="cap">Semua udah masuk ke utang sama cadangan. Rapi.</p></div></div>`, 'c5');
  const used = F.a - F.left;
  const inp = `<label class="inp"><input class="fi" data-in="ny.u" data-enter="nysFun" value="${esc(val('ny.u'))}" placeholder="misal: sepatu lari 450rb" aria-label="Abis beli apa pakai uang bebas" autocomplete="off"></label>`;
  return card(ct('Uang bebas', badge('Jatah harian aman', 'ok', 'shield-check'))
    + `<div><p class="nys-f num">${rp(F.left)}</p><p class="cap">tinggal dari ${rb(F.a)}${used ? `, udah kepake ${rb(used)}` : ''}</p></div>${pbar(F.a ? F.left / F.a : 0, '#E8590C')}`
    + (F.left > 0 ? fld('Abis beli apa pakai uang ini?', inp) + live('nyu', nysUse, 'div', ' style="display:grid;gap:10px"') + `<button type="button" class="ck-lnk" data-act="nysRelease" style="justify-self:start">Gabungin sisanya ke jatah harian</button>` : '<p class="cap">Uang bebasnya udah kepake semua.</p>')
    + `<p class="cap">Jatah harianmu sekarang ${rb(J.daily)}. Uang bebas dipisah, jadi jajan dari sini nggak bikin jatahmu turun.</p>`, 'c5');
}
function nysUse() {
  const F = S.fun, s = val('ny.u', '').trim();
  if (!s) return '<p class="cap">Ketik kayak di Catat. Nanti dikurangin dari uang bebas, bukan dari jatah harian.</p>';
  const r = parseOne(s); if (!r.a) return '<p class="cap">Nominalnya belum kebaca. Misal: <b>sepatu 450rb</b></p>';
  const cat = r.k === 'out' ? r.cat : 'hobi', over = r.a > F.left;
  return `<div class="row" style="gap:10px">${tile(cat, 32)}<div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.n || CAT[cat][0])}</b><span class="cap">${esc(CAT[cat][0])} · ${esc(W(r.w)?.name || '')}</span></div><b class="num out">-${rp(r.a)}</b></div>`
    + (over ? `<p class="cap out" style="font-weight:600">Lebih gede ${rb(r.a - F.left)} dari sisa uang bebas.</p>` : '') + btn(`Catat ${rb(r.a)} dari uang bebas`, 'p sm', { act: 'nysFun', disabled: over, style: 'justify-self:start' });
}
ACT.nysPreset = (el) => { const x = S.tx.find((t) => t.id === el.dataset.id); if (!x) return; const s = nysSuggest(x, el.dataset.m); UI['ny.l'] = String(s.l); UI['ny.c'] = String(s.c); UI['ny.m'] = el.dataset.m; return 'render'; };
ACT.nysSkip = (el) => {
  const x = S.tx.find((t) => t.id === el.dataset.id); if (!x) return;
  x.nyskip = true; save(); toast('Oke, nggak dibagi. Uangnya ikut jatah harian biasa', () => { delete x.nyskip; });
  if (ROUTE.name === 'nyasar') { go('beranda'); return; }
  return 'render';
};
ACT.nysSave = (el) => {
  const x = S.tx.find((t) => t.id === el.dataset.id); if (!x || x.split) return;
  const v = nysVals(x); if (v.f < 0) return;
  const b = v.l > 0 ? S.bills.find((y) => y.id === val('ny.b')) : null, t = v.c > 0 ? S.targets.find((y) => y.id === val('ny.t')) : null;
  const undo = [], info = { l: 0, c: 0, f: v.f, at: iso(new Date()) };
  if (b) {
    const snap = { paid: b.paid, next: b.next, done: b.done }, k = Math.min(b.total - (b.paid || 0), Math.floor(v.l / b.amt));
    const y = addTx({ k: 'out', a: v.l, cat: CAT[b.kind] ? b.kind : 'cicilan', w: x.w, n: `${b.name} (lunasin ${k ? k + ' cicilan' : 'sebagian'})`, bill: b.id, nys: x.id });
    b.paid = (b.paid || 0) + k; if (b.paid >= b.total) b.done = true; else if (k) b.next = iso(addM(new Date(b.next), k));
    Object.assign(info, { l: v.l, bill: b.id, k });
    undo.push(() => { removeTx(y.id); Object.assign(b, snap); });
  } else info.f += v.l;
  if (t) {
    const y = addTx({ k: 'out', a: v.c, cat: 'save', w: x.w, n: 'Setor ke ' + t.name, target: t.id, nys: x.id });
    t.saved += v.c; t.deps = t.deps || []; t.deps.unshift({ t: y.t, a: v.c, w: x.w, tx: y.id, note: 'Dari ' + x.n });
    Object.assign(info, { c: v.c, tg: t.id });
    undo.push(() => removeTx(y.id));
  } else info.f += v.c;
  const fun0 = S.fun ? { ...S.fun } : null;
  if (info.f > 0) S.fun = { a: (fun0 && fun0.left > 0 ? fun0.a : 0) + info.f, left: (fun0 ? fun0.left : 0) + info.f, from: x.id };
  undo.push(() => { if (fun0) S.fun = fun0; else delete S.fun; });
  x.split = true; x.splitInfo = info;
  undo.push(() => { delete x.split; delete x.splitInfo; });
  save(); window.scrollTo(0, 0);
  toast(`${rb(x.a)} udah kebagi${info.f ? `. Uang bebas ${rb(info.f)} siap dipakai` : ''}`, () => undo.reverse().forEach((u) => u()));
  return 'render';
};
ACT.nysFun = () => {
  const F = S.fun, r = parseOne(val('ny.u', '')); if (!F || !r.a || r.a > F.left) return;
  const cat = r.k === 'out' ? r.cat : 'hobi', y = addTx({ k: 'out', a: r.a, cat, w: r.w, n: r.n || CAT[cat][0], fun: true });
  F.left -= r.a; S.lastWallet[cat] = r.w; UI['ny.u'] = ''; save();
  toast(`${esc(y.n)} ${rp(r.a)} kecatat dari uang bebas`, () => { removeTx(y.id); F.left += r.a; });
  return 'render';
};
ACT.nysRelease = () => { const F = S.fun; if (!F) return; const v = F.left; F.left = 0; save(); toast(`${rb(v)} digabung ke jatah harian`, () => { F.left = v; }); return 'render'; };
