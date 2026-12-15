/* Gaboncosplis prototype: format, tanggal, data tersimpan, hitungan jatah, parser Catat */
'use strict';

// ---------- format ----------
const nf = new Intl.NumberFormat('id-ID');
const rp = (n) => (n < 0 ? '-' : '') + 'Rp' + nf.format(Math.round(Math.abs(n)));
function rb(n) { // Rp81,5rb / Rp1,28jt
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  const d = (v, k) => v.toFixed(k).replace(/\.?0+$/, '').replace('.', ',');
  if (a >= 1e9) return s + 'Rp' + d(a / 1e9, 2) + 'M';
  if (a >= 1e6) return s + 'Rp' + d(a / 1e6, 2) + 'jt';
  if (a >= 1e3) return s + 'Rp' + d(a / 1e3, 1) + 'rb';
  return s + 'Rp' + nf.format(a);
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap1 = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
const uid = () => Math.random().toString(36).slice(2, 9);

// ---------- tanggal ----------
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAY = 864e5;
const d0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const today = () => d0(new Date());
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, dim(x))); return x; };
const dim = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
const diffD = (a, b) => Math.round((d0(a) - d0(b)) / DAY);
const sameD = (a, b) => d0(a).getTime() === d0(b).getTime();
const iso = (d) => new Date(d).toISOString();
const hm = (d) => { d = new Date(d); return String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'); };
const dm = (d) => { d = new Date(d); return d.getDate() + ' ' + BLN[d.getMonth()]; };
const my = (d) => { d = new Date(d); return BLN[d.getMonth()] + ' ' + d.getFullYear(); };
const myLong = (d) => { d = new Date(d); return BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
function relDay(d) { // "Hari ini", "Besok", "Jumat, 18 Des"
  const k = diffD(d, today());
  if (k === 0) return 'Hari ini'; if (k === 1) return 'Besok'; if (k === -1) return 'Kemarin';
  if (k > 1 && k < 7) return HARI[new Date(d).getDay()] + ', ' + dm(d);
  return dm(d);
}
const inDays = (d) => { const k = diffD(d, today()); return k === 0 ? 'hari ini' : k === 1 ? 'besok' : k > 1 ? k + ' hari lagi' : -k + ' hari lalu'; };
function payOn(year, month, day) { const x = new Date(year, month, 1); x.setDate(Math.min(day, dim(x))); return d0(x); }
function period(ref = today(), P = S.user.payday) { // [awal, gajian berikutnya)
  ref = d0(ref);
  let next = payOn(ref.getFullYear(), ref.getMonth(), P);
  if (next <= ref) next = payOn(ref.getFullYear(), ref.getMonth() + 1, P);
  const start = payOn(next.getFullYear(), next.getMonth() - 1, P);
  return { start, next, len: diffD(next, start), left: diffD(next, ref), day: diffD(ref, start) + 1, name: BULAN[start.getMonth() === next.getMonth() ? next.getMonth() : (P <= 15 ? start.getMonth() : next.getMonth())] };
}

// ---------- data tersimpan ----------
const KEY = 'gaboncosplis-proto-v1';
let S = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* mode privat */ } }
function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) { S = j; return; } } catch (e) { /* rusak, bikin baru */ }
  S = sample(); save();
}
function resetAll(onboard = true) { S = sample(); S.onboarded = !onboard; save(); }

function sample() {
  const T = today(), P = 25;
  const at = (daysAgo, t) => { const [h, m] = t.split('.').map(Number); const d = addD(T, -daysAgo); d.setHours(h, m); return iso(d); };
  const s = {
    v: 1, onboarded: false, theme: 'light', situasi: 'sendiri',
    user: { name: 'Raka', email: 'raka@contoh.com', payday: P, income: 7500000, plan: 'gratis', variable: false },
    wallets: [
      { id: 'bca', brand: 'bca', name: 'BCA', type: 'bank', sub: 'Gaji masuk ke sini', bal: 1420000 },
      { id: 'gopay', brand: 'gopay', name: 'GoPay', type: 'ewallet', sub: '', bal: 265000 },
      { id: 'shopee', brand: 'shopee', name: 'ShopeePay', type: 'ewallet', sub: '', bal: 140000 },
      { id: 'kmt', brand: 'kmt', name: 'KMT', type: 'kartu', sub: 'Kartu KRL', bal: 60000 },
      { id: 'cash', brand: 'cash', name: 'Cash', type: 'tunai', sub: 'Di dompet fisik', bal: 565000 },
    ],
    tx: [], bills: [], targets: [], assets: [], budget: { ...BUDGET0 }, lastWallet: {}, read: [],
  };
  const tx = (daysAgo, t, cat, n, w, a, k = 'out', extra = {}) => s.tx.push({ id: uid(), t: at(daysAgo, t), k, a, cat, w, n, ...extra });
  SAMPLE_RECENT.forEach(([d, t, c, n, w, a]) => tx(d, t, c, n, w, a));
  tx(4, '20.00', 'move', 'Top up GoPay', 'bca', 200000, 'move', { to: 'gopay' });
  // hari-hari sebelumnya (6 hari terakhir udah di atas): Jumat-Sabtu lebih boros
  const per = { start: (() => { let n = payOn(T.getFullYear(), T.getMonth(), P); if (n <= T) n = payOn(T.getFullYear(), T.getMonth() + 1, P); return payOn(n.getFullYear(), n.getMonth() - 1, P); })() };
  const back = diffD(T, per.start);
  for (let k = 6; k <= back + 31; k++) { // sampai periode sebelumnya juga, biar laporan bisa dibandingin
    const dow = addD(T, -k).getDay(), wk = dow > 0 && dow < 6;
    const v = (dow === 5 || dow === 6 ? [104, 126, 118, 99][k % 4] : [62, 74, 70, 55, 48, 66, 60, 52, 58, 71][k % 10]) * 1000; // weekend boros, kayak di mockup
    let left = v;
    if (wk) { tx(k, '07.38', 'transport', 'KRL', 'kmt', 6000); left -= 6000; }
    const ms = Math.round(left * .5 / 500) * 500; tx(k, '12.15', 'makan', wk ? 'Makan siang' : 'Makan bareng', 'gopay', ms); left -= ms;
    if (left > 0) tx(k, wk ? '16.05' : '19.40', dow === 5 || dow === 6 ? 'jajan' : ['jajan', 'belanja', 'pribadi'][k % 3], dow === 5 || dow === 6 ? 'Nongkrong' : ['Kopi sore', 'Alfamart', 'Kaos'][k % 3], k % 2 ? 'shopee' : 'gopay', left);
  }
  // awal periode: gaji, kirim ortu, belanja bulanan
  const sd = diffD(T, per.start);
  tx(sd, '09.00', 'gaji', 'Gaji ' + BULAN[addD(T, -sd + 10).getMonth()], 'bca', 7500000, 'in');
  tx(sd, '10.15', 'kirim', 'Kirim ortu', 'bca', 200000);
  tx(sd, '16.30', 'belanja', 'Belanja bulanan', 'bca', 280000);
  tx(sd, '20.10', 'move', 'Top up GoPay', 'bca', 300000, 'move', { to: 'gopay' });
  const sp = diffD(T, payOn(per.start.getFullYear(), per.start.getMonth() - 1, P)); // awal periode sebelumnya
  tx(sp, '09.00', 'gaji', 'Gaji ' + BULAN[addD(T, -sp + 10).getMonth()], 'bca', 7500000, 'in');
  tx(sp, '10.15', 'kirim', 'Kirim ortu', 'bca', 200000);
  tx(sp, '16.30', 'belanja', 'Belanja bulanan', 'bca', 310000);
  [['kos', 'Kos', 1800000, 'tinggal'], ['pln', 'Listrik', 280000, 'tagihan'], ['bpjs', 'BPJS Kesehatan', 100000, 'asuransi'], ['spot', 'Spotify', 54990, 'langganan']]
    .forEach(([id, n, a, c], i) => tx(sp - 3 - i * 3, '08.30', c, n, 'bca', a, 'out', { bill: id }));
  // kewajiban
  const nx = (n) => iso(addD(T, n));
  const nextPay = (() => { let n = payOn(T.getFullYear(), T.getMonth(), P); if (n <= T) n = payOn(T.getFullYear(), T.getMonth() + 1, P); return n; })();
  const after = (day) => { let d = payOn(nextPay.getFullYear(), nextPay.getMonth(), day); if (d < nextPay) d = payOn(nextPay.getFullYear(), nextPay.getMonth() + 1, day); return iso(d); };
  s.bills = [
    { id: 'spl', brand: 'shopee', name: 'SPayLater', note: 'Cicilan HP', kind: 'cicilan', amt: 450000, next: nx(1), total: 12, paid: 4, w: 'bca' },
    { id: 'nfx', brand: 'netflix', name: 'Netflix', note: 'Langganan', kind: 'langganan', amt: 54000, next: nx(4), w: 'bca' },
    { id: 'krd', brand: 'kredivo', name: 'Kredivo', note: 'Cicilan laptop', kind: 'cicilan', amt: 780000, next: nx(6), total: 12, paid: 8, w: 'bca' },
    { id: 'kos', brand: 'kos', name: 'Kos', note: 'Bayar ke Bu Sri', kind: 'tinggal', amt: 1800000, next: after(1), w: 'bca' },
    { id: 'pln', brand: 'pln', name: 'Listrik', note: 'Token, kira-kira', kind: 'tagihan', amt: 300000, vary: true, next: after(5), w: 'bca' },
    { id: 'bpjs', brand: 'bpjs', name: 'BPJS Kesehatan', note: 'Iuran bulanan', kind: 'asuransi', amt: 100000, next: after(10), w: 'bca' },
  ];
  // yang udah dibayar periode ini
  [['kos', 'Kos', 1800000, 'tinggal'], ['pln', 'Listrik', 300000, 'tagihan'], ['bpjs', 'BPJS Kesehatan', 100000, 'asuransi'], ['spot', 'Spotify', 54990, 'langganan']]
    .forEach(([id, n, a, c], i) => tx(Math.max(sd - 3 - i * 3, 0), '08.30', c, n, 'bca', a, 'out', { bill: id }));
  // target
  const ps = per.start, dep = (m, a) => ({ t: iso(addM(ps, -m)), a, w: 'bca', note: 'Otomatis pas gajian' });
  s.targets = [
    { id: 'dd', name: 'Dana darurat', icon: 'shield', color: '#0F8BA0', price: 8200000, saved: 4600000, start: iso(addM(ps, -11)), due: iso(addM(T, 12)), monthly: 300000, reserved: 300000, place: 'SeaBank',
      deps: [450000, 300000, 300000, 450000, 300000, 300000, 300000, 300000, 300000, 300000, 300000].map((a, i) => dep(i + 1, a)) },
    { id: 'vespa', name: 'Vespa Darling', icon: 'scooter', color: '#D9447E', price: 38000000, saved: 0, start: iso(T), due: iso(addM(T, 35)), monthly: 1060000, reserved: 0, place: '', deps: [] },
    { id: 'bali', name: 'Liburan Bali', icon: 'plane', color: '#E8590C', price: 6000000, saved: 1800000, start: iso(addM(ps, -3)), due: iso(addM(T, 6)), monthly: 700000, reserved: 0, place: 'Jago',
      deps: [1, 2, 3].map((m) => dep(m, 600000)) },
  ];
  // aset (di luar dompet harian)
  s.assets = [
    { id: 'a1', kind: 'tabungan', name: 'Dana darurat', sub: 'Di SeaBank', val: 4600000, hist: [2.8, 3.1, 3.4, 3.9, 4.3, 4.6] },
    { id: 'a2', kind: 'reksadana', name: 'Reksadana', sub: 'Pasar uang', val: 3200000, hist: [2.4, 2.55, 2.7, 2.85, 3.05, 3.2], gain: '+2,1%' },
    { id: 'a3', kind: 'emas', name: 'Emas', sub: 'Update 1 Des', val: 2900000, hist: [2.3, 2.4, 2.55, 2.6, 2.8, 2.9], gain: '+4,3%' },
  ];
  s.tx.sort((a, b) => b.t.localeCompare(a.t));
  // saldo BCA disetel biar jatah harian contoh sekitar Rp81.500, kapan pun dibuka
  const left = diffD(nextPay, T);
  const locked = s.bills.filter((b) => new Date(b.next) < nextPay).reduce((a, b) => a + b.amt, 0);
  const spentToday = SAMPLE_RECENT.filter((r) => r[0] === 0).reduce((a, r) => a + r[5], 0);
  const others = s.wallets.filter((w) => w.id !== 'bca').reduce((a, w) => a + w.bal, 0);
  s.wallets[0].bal = Math.max(250000, Math.round((81500 * left + locked + 300000 - spentToday - others) / 1000) * 1000);
  s.user.since = iso(addD(T, -sd));
  return s;
}

// ---------- hitungan ----------
const W = (id) => S.wallets.find((w) => w.id === id);
const totalBal = () => S.wallets.reduce((a, w) => a + w.bal, 0);
const txIn = (from, to) => S.tx.filter((x) => { const t = new Date(x.t); return t >= from && t < to; });
const isSpend = (x) => x.k === 'out' && !x.bill && !x.target;
function billsDue(p = period()) { return S.bills.filter((b) => !b.done && new Date(b.next) < p.next).sort((a, b) => a.next.localeCompare(b.next)); }
function billsLater(p = period()) { return S.bills.filter((b) => !b.done && new Date(b.next) >= p.next).sort((a, b) => a.next.localeCompare(b.next)); }
function jatah() {
  const p = period(), T = today();
  const spentToday = txIn(T, addD(T, 1)).filter(isSpend).reduce((a, x) => a + x.a, 0);
  const total = totalBal();
  const locked = billsDue(p).reduce((a, b) => a + b.amt, 0);
  const reserved = S.targets.reduce((a, t) => a + (t.reserved || 0), 0);
  const free = Math.max(0, total + spentToday - locked - reserved);
  const daily = Math.floor(free / Math.max(1, p.left) / 500) * 500;
  const left = daily - spentToday;
  return { p, total, spentToday, locked, reserved, free, daily, left, pct: daily ? Math.max(0, left / daily) : 0 };
}
function spentBy(from, to, fn = isSpend) { return txIn(from, to).filter(fn).reduce((a, x) => a + x.a, 0); }
function dailySeries(n = 20) {
  const T = today();
  return Array.from({ length: n }, (_, i) => { const d = addD(T, i - n + 1); return { d, v: spentBy(d, addD(d, 1)) }; });
}
function catSpend(from, to) {
  const m = {};
  txIn(from, to).filter((x) => x.k === 'out' && !x.target).forEach((x) => { m[x.cat] = (m[x.cat] || 0) + x.a; });
  return m;
}
function nextDue(b) { return new Date(b.next); }
function payBill(id, wid, amt) {
  const b = S.bills.find((x) => x.id === id); const w = W(wid);
  const x = addTx({ k: 'out', a: amt || b.amt, cat: CAT[b.kind] ? b.kind : 'tagihan', w: wid, n: b.name + (b.total ? ` (cicilan ke-${(b.paid || 0) + 1})` : ''), bill: id });
  b.paid = (b.paid || 0) + 1; b.w = wid;
  if (b.total && b.paid >= b.total) b.done = true; else b.next = iso(addM(new Date(b.next), 1));
  save(); return { b, w, x };
}
function addTx(x) {
  x = { id: uid(), t: x.t || iso(new Date()), ...x };
  S.tx.unshift(x); S.tx.sort((a, b) => b.t.localeCompare(a.t));
  applyTx(x, 1); return x;
}
function applyTx(x, sign) {
  const w = W(x.w); if (!w) return;
  if (x.k === 'out') w.bal -= sign * (x.a + (x.fee || 0));
  else if (x.k === 'in') w.bal += sign * x.a;
  else if (x.k === 'move') { w.bal -= sign * (x.a + (x.fee || 0)); const t = W(x.to); if (t) t.bal += sign * x.a; }
}
function removeTx(id) {
  const i = S.tx.findIndex((x) => x.id === id); if (i < 0) return;
  const x = S.tx[i]; applyTx(x, -1); S.tx.splice(i, 1);
  if (x.bill) { const b = S.bills.find((b) => b.id === x.bill); if (b && b.paid) { b.paid--; b.done = false; if (!sameD(b.next, x.t)) b.next = iso(addM(new Date(b.next), -1)); } }
  if (x.target) { const t = S.targets.find((t) => t.id === x.target); if (t) { t.saved += x.wd ? x.a : -x.a; t.deps = t.deps.filter((d) => d.tx !== x.id); } }
}
function targetPlan(t) {
  const st = new Date(t.start), du = new Date(t.due), T = today();
  const months = Math.max(1, (du.getFullYear() - T.getFullYear()) * 12 + du.getMonth() - T.getMonth());
  const need = Math.max(0, t.price - t.saved);
  const per = Math.ceil(need / months / 1000) * 1000;
  const frac = Math.min(1, Math.max(0, (T - st) / Math.max(1, du - st)));
  const base = Math.max(0, t.saved - (t.deps || []).reduce((a, d) => a + (d.wd ? -d.a : d.a), 0));
  const expect = base + frac * (t.price - base);
  return { months, need, per, frac, expect, ahead: t.saved - expect, p: t.price ? t.saved / t.price : 0 };
}
function netWorth() {
  const assets = S.assets.reduce((a, x) => a + x.val, 0) + totalBal();
  const debt = S.bills.filter((b) => b.total && !b.done).reduce((a, b) => a + b.amt * (b.total - b.paid), 0);
  return { assets, debt, net: assets - debt };
}

// ---------- parser Catat: "kopi 25rb gopay", banyak sekaligus pisah koma ----------
const has = (words, s) => words.split(' ').some((w) => w && new RegExp('(^|\\s)' + w.replace(/[-]/g, '\\-') + '($|\\s)').test(s));
function walletAliases() {
  const m = [];
  S.wallets.forEach((w) => {
    const al = new Set(((W_ALIAS[w.brand] || '') + ' ' + w.name.toLowerCase() + ' ' + w.id).split(' ').filter(Boolean));
    al.forEach((a) => m.push([a, w.id]));
  });
  return m.sort((a, b) => b[0].length - a[0].length);
}
function parseAmount(s) {
  const re = /(?:^|\s)(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta|m)?(?=$|\s|[^\w])/gi;
  let m, best = null;
  while ((m = re.exec(s))) {
    const raw = m[1], suf = (m[2] || '').toLowerCase();
    let v;
    if (suf) {
      const num = parseFloat(raw.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      v = num * ({ rb: 1e3, ribu: 1e3, k: 1e3, jt: 1e6, juta: 1e6, m: 1e6 }[suf]);
    } else {
      v = parseInt(raw.replace(/[.,]/g, ''), 10);
      if (v < 1000) v *= 1000; // "kopi 25" = 25rb
    }
    if (!best || suf) best = { v: Math.round(v), text: m[0] };
    if (suf) break;
  }
  return best;
}
const ACRO = ['krl', 'mrt', 'lrt', 'tj', 'kfc', 'mcd', 'atm', 'pln', 'bpjs', 'ps5', 'thr', 'hp', 'bbm', 'pdam', 'ipl'];
function parseOne(src, ctx = {}) {
  let s = ' ' + src.toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
  const out = { src: src.trim(), k: 'out', a: 0, cat: null, w: null, to: null, n: '', when: null };
  const amt = parseAmount(s);
  if (amt) { out.a = amt.v; s = s.replace(amt.text, ' '); }
  // waktu
  const T = new Date();
  const timeW = [['kemarin malem', -1, 20], ['kemarin malam', -1, 20], ['kemarin', -1, 12], ['semalem', -1, 21], ['tadi pagi', 0, 8], ['tadi siang', 0, 12.5], ['tadi sore', 0, 16], ['tadi malem', 0, 19.5], ['tadi malam', 0, 19.5]];
  for (const [w, dd, h] of timeW) if (s.includes(' ' + w + ' ')) {
    const d = addD(today(), dd); d.setHours(Math.floor(h), (h % 1) * 60); if (dd === 0 && d > T) d.setTime(T.getTime());
    out.when = d; s = s.replace(' ' + w + ' ', ' '); break;
  }
  // pindah saldo: "top up gopay 100rb dari bca", "tarik tunai 200rb bca", "pindah 100rb bca ke gopay", "isi kmt 50rb"
  const al = walletAliases();
  const findW = (str) => { for (const [a, id] of al) if (new RegExp('(^|\\s)' + a.replace(/[-]/g, '\\-') + '($|\\s)').test(str)) return { a, id }; return null; };
  const isMove = /(^|\s)(top ?up|topup|isi saldo|isi|pindah|pindahin|transfer ke|tarik tunai|tarik|tf ke)(\s|$)/.test(s) && !/(kirim|ortu|mama|papa)/.test(s);
  if (isMove) {
    out.k = 'move'; out.cat = 'move';
    const tarik = /(tarik tunai|tarik)/.test(s);
    const keM = s.match(/\ske\s(.+)/), dariM = s.match(/\sdari\s(.+)/);
    let to = keM && findW(keM[1]), from = dariM && findW(dariM[1]);
    let rest = s;
    if (to) rest = rest.replace(new RegExp('\\ske\\s' + to.a), ' ');
    if (from) rest = rest.replace(new RegExp('\\sdari\\s' + from.a), ' ');
    if (tarik) { rest = rest.replace(/\s(tarik tunai|tarik)\s/, ' '); to = to || { id: W('cash') ? 'cash' : (S.wallets.find((w) => w.type === 'tunai') || {}).id }; from = from || findW(rest); }
    else { const other = findW(rest); if (!to && other) { to = other; rest = rest.replace(' ' + other.a + ' ', ' '); } if (!from) { const o2 = findW(rest); if (o2) from = o2; } }
    out.to = to && W(to.id) ? to.id : null; out.w = from ? from.id : (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id;
    if (out.to === out.w) out.to = null;
    out.n = tarik ? 'Tarik tunai' : out.to ? 'Top up ' + (W(out.to)?.name || '') : 'Pindah saldo';
    return out;
  }
  // dompet
  const wf = findW(s);
  if (wf) { out.w = wf.id; s = s.replace(new RegExp('(^|\\s)(pakai |pake |via |dari |ke |pakek )?' + wf.a.replace(/[-]/g, '\\-') + '(?=\\s|$)'), ' '); }
  // masuk atau keluar
  if (has(IN_TRIGGERS, s)) {
    out.k = 'in';
    out.cat = (IN_WORDS.find(([, w]) => has(w, s)) || ['gaji'])[0];
    if (out.cat === 'gaji' && !has('gaji gajian salary', s)) out.cat = 'proyek';
  } else {
    out.cat = (CAT_WORDS.find(([, w]) => has(w, s)) || [null])[0];
  }
  // sisa kata jadi catatan
  let note = s.replace(/\s(pakai|pake|via|dari|ke|buat|untuk|bayar|beli|tadi|sama)\s/g, ' ').replace(/\s+/g, ' ').trim();
  // balikin huruf besar-kecil dari ketikan aslinya, singkatan umum jadi kapital
  const orig = src.trim().split(/\s+/), used = new Set();
  note = note.split(' ').filter(Boolean).map((w) => { const o = orig.find((t, i) => !used.has(i) && t.toLowerCase() === w && used.add(i)); return ACRO.includes(w) ? w.toUpperCase() : (o || w); }).join(' ');
  out.n = cap1(note) || (out.cat ? CAT[out.cat][0] : '');
  if (!out.cat) out.cat = out.k === 'in' ? 'gaji' : (ctx.lastCat || 'jajan');
  if (!out.w) out.w = S.lastWallet[out.cat] || (out.k === 'in' ? (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id : (W('gopay') ? 'gopay' : S.wallets[0].id));
  return out;
}
function parseLine(text) {
  return text.split(/[;\n]|,(?!\d)|\s+dan\s+(?=\D*\d)/i).map((x) => x.trim()).filter(Boolean).map((x) => parseOne(x)).filter((x) => x.src);
}
