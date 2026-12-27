/* Gaboncosplis: format, tanggal, data tersimpan, hitungan jatah, parser Catat */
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
let S = null;
// Data disimpen per akun (lihat akun.js). Sebelum masuk, atau selama onboarding belum kelar, yang disimpen cuma pilihan tampilan.
function save() {
  if (!S) return;
  if (typeof MO !== 'undefined') MO.saveN++;
  prefSet({ theme: S.theme, pal: S.pal });
  if (SESI && S.onboarded) STORE.set(AKEY.data(SESI.id), S);
}
function load() {
  SESI = STORE.get(AKEY.sesi);
  if (SESI && !SESI.demo && !Object.values(akunList()).some((a) => a.id === SESI.id)) { STORE.del(AKEY.sesi); SESI = null; }
  const j = SESI && STORE.get(AKEY.data(SESI.id));
  if (j && j.v === 1) { S = migrate(j); return; }
  // belum ada data: kerangka buat halaman publik sama onboarding, nggak ikut disimpen
  const p = prefGet(); S = sample('raka'); S.onboarded = false; S.theme = p.theme || 'light'; S.pal = p.pal || 'biru';
}
function resetAll(onboard = true, who) { S = sample(who || S?.persona || 'raka'); S.onboarded = !onboard; save(); }

// Empat persona contoh dari riset: Raka (lajang, paylater), Dinda (nanggung ortu), Sekar (freelance), Fajar (nikah, 1 anak)
const PERSONA = {
  raka: { name: 'Raka', email: 'raka@contoh.com', P: 25, income: 7500000, daily: 81500, scale: 1,
    profile: { inc: 'tetap', tang: 'sendiri', anak: 0, pasKerja: false, pusing: 'paylater' } },
  dinda: { name: 'Dinda', email: 'dinda@contoh.com', P: 25, income: 9000000, daily: 120000, scale: 1.15,
    profile: { inc: 'tetap', tang: 'sendiri', anak: 0, pasKerja: false, pusing: 'ortu' } },
  sekar: { name: 'Sekar', email: 'sekar@contoh.com', P: 1, income: 6500000, low: 4000000, high: 9500000, daily: 70000, scale: .9, variable: true,
    profile: { inc: 'nggak', tang: 'sendiri', anak: 0, pasKerja: false, pusing: 'nabung' } },
  fajar: { name: 'Fajar', email: 'fajar@contoh.com', P: 25, income: 11000000, daily: 150000, scale: 1.5,
    profile: { inc: 'campur', tang: 'pasangan', anak: 1, pasKerja: false, pusing: 'tagihan' } },
};
// file halaman lain boleh nambah data contoh: SAMPLE_HOOKS.push((s, who, ctx) => {...})
const SAMPLE_HOOKS = [];
function sample(who = 'raka') {
  const ps0 = PERSONA[who] || PERSONA.raka, T = today(), P = ps0.P;
  const at = (daysAgo, t) => { const [h, m] = t.split('.').map(Number); const d = addD(T, -daysAgo); d.setHours(h, m); return iso(d); };
  const s = {
    v: 1, onboarded: false, theme: 'light', pal: 'biru', persona: who,
    situasi: { raka: 'paylater', dinda: 'ortu', sekar: 'sendiri', fajar: 'nikah' }[who] || 'sendiri',
    profile: { ...ps0.profile, jam: true, jamBulan: 173 },
    user: { name: ps0.name, email: ps0.email, payday: P, income: ps0.income, low: ps0.low || 0, high: ps0.high || 0, plan: 'gratis', variable: !!ps0.variable },
    wallets: [
      { id: 'bca', brand: 'bca', name: 'BCA', type: 'bank', sub: ps0.variable ? 'Bayaran klien masuk ke sini' : 'Gaji masuk ke sini', bal: 1420000 },
      { id: 'gopay', brand: 'gopay', name: 'GoPay', type: 'ewallet', sub: '', bal: 265000 },
      { id: 'shopee', brand: 'shopee', name: 'ShopeePay', type: 'ewallet', sub: '', bal: 140000 },
      { id: 'kmt', brand: 'kmt', name: 'KMT', type: 'kartu', sub: 'Kartu KRL', bal: 60000 },
      { id: 'cash', brand: 'cash', name: 'Cash', type: 'tunai', sub: 'Di dompet fisik', bal: 565000 },
    ],
    tx: [], bills: [], targets: [], assets: [], budget: { ...BUDGET0 }, lastWallet: {}, read: [], hist: [],
    talangan: [], acara: [], rutin: [], periode: { aturan: {}, done: {} }, bawa: {}, pwa: { visits: 3, nanti: 0, shown: 0 },
  };
  // dompet per persona: kartu kredit ikut batas 5 dompet, jadi ada yang diganti
  const WSWAP = {
    raka: ['shopee', { id: 'bcacc', brand: 'bca', name: 'BCA Kartu Kredit', type: 'kredit', sub: 'Limit Rp5jt', bal: 0, limit: 5000000, cetak: 5, tempo: 20 }],
    sekar: ['shopee', { id: 'jago', brand: 'jago', name: 'Jago', type: 'bank', sub: 'Kantong pajak', bal: 850000 }],
    fajar: ['kmt', { id: 'mdrcc', brand: 'mandiri', name: 'Mandiri Kartu Kredit', type: 'kredit', sub: 'Limit Rp10jt', bal: 0, limit: 10000000, cetak: 12, tempo: 27 }],
  }[who];
  if (WSWAP) { const i = s.wallets.findIndex((w) => w.id === WSWAP[0]); s.wallets.splice(i, 1); s.wallets.push(WSWAP[1]); }
  const hasW = (id) => s.wallets.some((w) => w.id === id);
  const tx = (daysAgo, t, cat, n, w, a, k = 'out', extra = {}) => {
    if (w === 'kmt' && !hasW('kmt')) { w = 'cash'; if (n === 'KRL') { n = 'Bensin'; a = Math.max(a, 20000); } }
    else if (w && !hasW(w)) w = 'gopay';
    const x = { id: uid(), t: at(daysAgo, t), k, a, cat, w, n, ...extra }; s.tx.push(x); return x;
  };
  const sc = (v) => Math.round(v * ps0.scale / 500) * 500;
  SAMPLE_RECENT.forEach(([d, t, c, n, w, a]) => tx(d, t, c, n, w, sc(a)));
  tx(4, '20.00', 'move', 'Top up GoPay', 'bca', 200000, 'move', { to: 'gopay' });
  // hari-hari sebelumnya (6 hari terakhir udah di atas): Jumat-Sabtu lebih boros
  const per = { start: (() => { let n = payOn(T.getFullYear(), T.getMonth(), P); if (n <= T) n = payOn(T.getFullYear(), T.getMonth() + 1, P); return payOn(n.getFullYear(), n.getMonth() - 1, P); })() };
  const back = diffD(T, per.start);
  for (let k = 6; k <= back + 31; k++) { // sampai periode sebelumnya juga, biar laporan bisa dibandingin
    const dow = addD(T, -k).getDay(), wk = dow > 0 && dow < 6;
    const v = sc((dow === 5 || dow === 6 ? [104, 126, 118, 99][k % 4] : [62, 74, 70, 55, 48, 66, 60, 52, 58, 71][k % 10]) * 1000); // weekend boros, kayak di mockup
    let left = v;
    if (wk) { tx(k, '07.38', 'transport', 'KRL', 'kmt', 6000); left -= 6000; }
    const ms = Math.round(left * .5 / 500) * 500; tx(k, '12.15', 'makan', wk ? 'Makan siang' : 'Makan bareng', 'gopay', ms); left -= ms;
    if (who === 'fajar' && k % 4 === 1) { const a = Math.round(left * .6 / 500) * 500; tx(k, '18.20', 'anak', ['Susu UHT Kia', 'Popok', 'Biskuit bayi', 'Vitamin anak'][k % 4 === 1 ? (k / 4 | 0) % 4 : 0], 'shopee', a); left -= a; }
    if (left > 0) tx(k, wk ? '16.05' : '19.40', dow === 5 || dow === 6 ? 'jajan' : ['jajan', 'belanja', 'pribadi'][k % 3], dow === 5 || dow === 6 ? 'Nongkrong' : ['Kopi sore', 'Alfamart', 'Kaos'][k % 3], k % 2 ? 'shopee' : 'gopay', left);
  }
  // awal periode: pemasukan, kirim ortu, belanja bulanan
  const sd = diffD(T, per.start);
  const sp = diffD(T, payOn(per.start.getFullYear(), per.start.getMonth() - 1, P)); // awal periode sebelumnya
  const gname = (d) => 'Gaji ' + BULAN[addD(T, -d + 10).getMonth()];
  if (who === 'sekar') {
    tx(Math.max(sd - 2, 1), '10.20', 'proyek', 'DP proyek website klien', 'bca', 2500000, 'in');
    tx(Math.min(4, sd), '15.05', 'proyek', 'Proyek ilustrasi buku', 'bca', 1800000, 'in');
    tx(sp - 5, '11.00', 'proyek', 'Pelunasan proyek website', 'bca', 4000000, 'in');
    tx(sp - 18, '16.40', 'proyek', 'Proyek logo kedai kopi', 'bca', 3000000, 'in');
  } else {
    tx(sd, '09.00', 'gaji', gname(sd), 'bca', ps0.income, 'in');
    tx(sp, '09.00', 'gaji', gname(sp), 'bca', ps0.income, 'in');
    if (who === 'fajar') { tx(Math.max(sd - 6, 1), '20.15', 'proyek', 'Proyek desain kemasan', 'bca', 2000000, 'in'); tx(sp - 9, '19.30', 'proyek', 'Proyek desain menu', 'bca', 1500000, 'in'); }
  }
  if (who !== 'dinda') { const ko = who === 'sekar' ? 300000 : who === 'fajar' ? 500000 : 200000; tx(sd, '10.15', 'kirim', 'Kirim ortu', 'bca', ko); tx(sp, '10.15', 'kirim', 'Kirim ortu', 'bca', ko); }
  tx(sd, '16.30', 'belanja', 'Belanja bulanan', 'bca', sc(280000)); tx(sp, '16.30', 'belanja', 'Belanja bulanan', 'bca', sc(310000));
  tx(sd, '20.10', 'move', 'Top up GoPay', 'bca', 300000, 'move', { to: 'gopay' });
  // langganan kecil yang dibayar sendiri tiap bulan (bahan detektor langganan bocor)
  const subs = { raka: [['YouTube Premium', 59000, 'shopee'], ['iCloud 50GB', 15000, 'gopay'], ['Gym', 299000, 'bca'], ['Spotify', 54990, 'gopay'], ['Google One', 26900, 'bca']], dinda: [['iCloud 50GB', 15000, 'gopay'], ['Disney+ Hotstar', 54000, 'gopay']],
    sekar: [['Figma', 230000, 'bca'], ['ChatGPT Plus', 330000, 'bca'], ['iCloud 200GB', 45000, 'gopay']], fajar: [['YouTube Premium Family', 99000, 'shopee'], ['iCloud 200GB', 45000, 'gopay']] }[who] || [];
  // tanggal bayar sama tiap bulan: yang bulan lalu pakai tanggal yang sama, biar detektornya kebaca pola bulanan
  subs.forEach(([n, a, w], i) => { const d1 = 1 + i * 3; tx(d1, '07.05', 'langganan', n, w, a); tx(diffD(T, addM(addD(T, -d1), -1)), '07.05', 'langganan', n, w, a); });
  // kewajiban
  const nx = (n) => iso(addD(T, n));
  const nextPay = (() => { let n = payOn(T.getFullYear(), T.getMonth(), P); if (n <= T) n = payOn(T.getFullYear(), T.getMonth() + 1, P); return n; })();
  const after = (day) => { let d = payOn(nextPay.getFullYear(), nextPay.getMonth(), day); if (d < nextPay) d = payOn(nextPay.getFullYear(), nextPay.getMonth() + 1, day); return iso(d); };
  const BILLS = {
    raka: [
      { id: 'spl', brand: 'shopee', name: 'SPayLater', note: 'Cicilan HP', kind: 'cicilan', amt: 450000, next: nx(1), total: 12, paid: 4, rate: 2.95, w: 'bca' },
      { id: 'nfx', brand: 'netflix', name: 'Netflix', note: 'Langganan', kind: 'langganan', amt: 54000, next: nx(4), w: 'bca' },
      { id: 'krd', brand: 'kredivo', name: 'Kredivo', note: 'Cicilan laptop', kind: 'cicilan', amt: 780000, next: nx(6), total: 12, paid: 8, rate: 2.6, w: 'bca' },
      { id: 'kos', brand: 'kos', name: 'Kos', note: 'Bayar ke Bu Sri', kind: 'tinggal', amt: 1800000, next: after(1), w: 'bca' },
      { id: 'pln', brand: 'pln', name: 'Listrik', note: 'Token, kira-kira', kind: 'tagihan', amt: 300000, vary: true, next: after(5), w: 'bca' },
      { id: 'bpjs', brand: 'bpjs', name: 'BPJS Kesehatan', note: 'Iuran bulanan', kind: 'asuransi', amt: 100000, next: after(10), w: 'bca' },
    ],
    dinda: [
      { id: 'ortu', icon: 'hand-heart', name: 'Kiriman ortu', note: 'Buat Mama di Solo', kind: 'kirim', amt: 1500000, next: after(1), w: 'bca' },
      { id: 'krd', brand: 'kredivo', name: 'Kredivo', note: 'Cicilan kulkas ortu', kind: 'cicilan', amt: 520000, next: nx(3), total: 10, paid: 6, rate: 2.6, w: 'bca' },
      { id: 'nfx', brand: 'netflix', name: 'Netflix', note: 'Langganan', kind: 'langganan', amt: 54000, next: nx(5), w: 'bca' },
      { id: 'kos', brand: 'kos', name: 'Kos', note: 'Kos dekat kantor', kind: 'tinggal', amt: 1600000, next: after(1), w: 'bca' },
      { id: 'pln', brand: 'pln', name: 'Listrik rumah ortu', note: 'Token, kira-kira', kind: 'tagihan', amt: 250000, vary: true, next: after(3), w: 'bca' },
      { id: 'bpjs', brand: 'bpjs', name: 'BPJS Kesehatan', note: 'Iuran bulanan', kind: 'asuransi', amt: 100000, next: after(10), w: 'bca' },
    ],
    sekar: [
      { id: 'kos', brand: 'kos', name: 'Kos', note: 'Bayar tiap tanggal 5', kind: 'tinggal', amt: 1500000, next: nx(3), w: 'bca' },
      { id: 'net', icon: 'smartphone', name: 'Internet kos', note: 'Wifi bulanan', kind: 'pulsa', amt: 350000, next: nx(5), w: 'bca' },
      { id: 'adb', brand: 'adobe', name: 'Adobe Creative Cloud', note: 'Buat kerja', kind: 'langganan', amt: 300000, next: nx(8), w: 'bca' },
      { id: 'cnv', brand: 'canva', name: 'Canva Pro', note: 'Buat kerja', kind: 'langganan', amt: 95000, next: nx(11), w: 'bca' },
      { id: 'spot', brand: 'spotify', name: 'Spotify', note: 'Langganan', kind: 'langganan', amt: 54990, next: nx(13), w: 'gopay' },
      { id: 'bpjs', brand: 'bpjs', name: 'BPJS Kesehatan', note: 'Mandiri kelas 2', kind: 'asuransi', amt: 100000, next: after(10), w: 'bca' },
    ],
    fajar: [
      { id: 'kontrak', icon: 'house', name: 'Kontrakan', note: 'Bayar ke Pak Haji', kind: 'tinggal', amt: 2800000, next: after(1), w: 'bca' },
      { id: 'day', icon: 'baby', name: 'Daycare Kia', note: 'Bulanan', kind: 'anak', amt: 1800000, next: after(3), w: 'bca' },
      { id: 'mtr', icon: 'bike', name: 'Cicilan motor', note: 'Leasing, 36 bulan', kind: 'cicilan', amt: 1100000, next: nx(2), total: 36, paid: 22, rate: 1.4, flat: true, w: 'bca' },
      { id: 'bpjs', brand: 'bpjs', name: 'BPJS keluarga', note: '3 orang', kind: 'asuransi', amt: 300000, next: nx(5), w: 'bca' },
      { id: 'pln', brand: 'pln', name: 'Listrik', note: 'Token, kira-kira', kind: 'tagihan', amt: 450000, vary: true, next: after(5), w: 'bca' },
      { id: 'mdr', brand: 'mandiri', name: 'Kartu kredit Mandiri', note: 'Sisa tagihan lama, bayar Rp600rb sebulan', kind: 'cicilan', card: 'mdrcc', revolve: true, amt: 600000, sisa: 4800000, next: nx(3), rate: 1.75, w: 'bca' },
    ],
  };
  s.bills = BILLS[who] || BILLS.raka;
  // yang udah dibayar periode ini dan periode lalu (bukan cicilan, biar tenor nggak dobel)
  s.bills.filter((b) => !b.total).forEach((b, i) => {
    const c = CAT[b.kind] ? b.kind : 'tagihan';
    if (new Date(b.next) >= nextPay) tx(Math.max(sd - 1 - i * 2, 0), '08.30', c, b.name, 'bca', b.amt, 'out', { bill: b.id });
    tx(sp - 1 - i * 2, '08.30', c, b.name, 'bca', b.amt, 'out', { bill: b.id });
  });
  // target
  const ps = per.start, dep = (m, a) => ({ t: iso(addM(ps, -m)), a, w: 'bca', note: 'Otomatis pas gajian' });
  const TG = {
    raka: [
      { id: 'dd', name: 'Dana darurat', icon: 'shield', color: '#0F8BA0', price: 8200000, saved: 4600000, start: iso(addM(ps, -11)), due: iso(addM(T, 12)), monthly: 300000, reserved: 300000, place: 'SeaBank',
        deps: [450000, 300000, 300000, 450000, 300000, 300000, 300000, 300000, 300000, 300000, 300000].map((a, i) => dep(i + 1, a)) },
      { id: 'vespa', name: 'Vespa Darling', icon: 'scooter', color: '#D9447E', price: 38000000, saved: 0, start: iso(T), due: iso(addM(T, 35)), monthly: 1060000, reserved: 0, place: '', deps: [] },
      { id: 'bali', name: 'Liburan Bali', icon: 'plane', color: '#E8590C', price: 6000000, saved: 1800000, start: iso(addM(ps, -3)), due: iso(addM(T, 6)), monthly: 700000, reserved: 0, place: 'Jago', deps: [1, 2, 3].map((m) => dep(m, 600000)) },
    ],
    dinda: [
      { id: 'reno', name: 'Renovasi atap rumah ortu', icon: 'house', color: '#C2255C', price: 15000000, saved: 6000000, start: iso(addM(ps, -6)), due: iso(addM(T, 9)), monthly: 1000000, reserved: 500000, place: 'BCA', deps: [1, 2, 3, 4, 5, 6].map((m) => dep(m, 1000000)) },
      { id: 'dd', name: 'Dana darurat', icon: 'shield', color: '#0F8BA0', price: 18000000, saved: 7200000, start: iso(addM(ps, -8)), due: iso(addM(T, 18)), monthly: 600000, reserved: 0, place: 'SeaBank', deps: [1, 2, 3, 4, 5, 6, 7, 8].map((m) => dep(m, 900000)) },
    ],
    sekar: [
      { id: 'cad', name: 'Dana cadangan bulan sepi', icon: 'shield', color: '#0F8BA0', price: 12000000, saved: 5400000, start: iso(addM(ps, -7)), due: iso(addM(T, 10)), monthly: 650000, reserved: 300000, place: 'Jago', deps: [1, 2, 3, 4, 5, 6].map((m) => dep(m, 900000)) },
      { id: 'lap', name: 'Laptop kerja baru', icon: 'briefcase', color: '#6741D9', price: 18000000, saved: 3000000, start: iso(addM(ps, -2)), due: iso(addM(T, 14)), monthly: 1000000, reserved: 0, place: 'BCA', deps: [1, 2].map((m) => dep(m, 1500000)) },
    ],
    fajar: [
      { id: 'sek', name: 'Dana pendidikan Kia', icon: 'graduation-cap', color: '#0E8F6E', price: 60000000, saved: 8000000, start: iso(addM(ps, -10)), due: iso(addM(T, 48)), monthly: 1100000, reserved: 500000, place: 'Reksadana', deps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => dep(m, 800000)) },
      { id: 'dd', name: 'Dana darurat keluarga', icon: 'shield', color: '#0F8BA0', price: 36000000, saved: 12000000, start: iso(addM(ps, -14)), due: iso(addM(T, 24)), monthly: 1000000, reserved: 0, place: 'SeaBank', deps: [1, 2, 3, 4, 5, 6].map((m) => dep(m, 1000000)) },
    ],
  };
  s.targets = TG[who] || TG.raka;
  // aset (di luar dompet harian)
  const k = { raka: 1, dinda: 1.6, sekar: 1.2, fajar: 2.6 }[who] || 1;
  s.assets = [
    { id: 'a1', kind: 'tabungan', name: 'Dana darurat', sub: 'Di SeaBank', val: s.targets.find((t) => t.id === 'dd')?.saved || 4600000, hist: [2.8, 3.1, 3.4, 3.9, 4.3, 4.6] },
    { id: 'a2', kind: 'reksadana', name: 'Reksadana', sub: 'Pasar uang', val: Math.round(3200000 * k), hist: [2.4, 2.55, 2.7, 2.85, 3.05, 3.2].map((v) => +(v * k).toFixed(2)), gain: '+2,1%' },
    { id: 'a3', kind: 'emas', name: 'Emas', sub: 'Update 1 Des', val: Math.round(2900000 * k), hist: [2.3, 2.4, 2.55, 2.6, 2.8, 2.9].map((v) => +(v * k).toFixed(2)), gain: '+4,3%' },
  ];
  if (who === 'fajar') s.budget = { ...BUDGET0, makan: 2000000, belanja: 1600000, anak: 1200000, jajan: 400000, hobi: 100000 };
  if (who === 'dinda') s.budget = { ...BUDGET0, kirim: 0 };
  // ringkasan 12 bulan ke belakang (buat grafik tren di Laporan Pro)
  for (let m = 12; m >= 1; m--) {
    const d = addM(per.start, -m), wob = [1.04, .97, 1.1, .93, 1.0, 1.06, .95, 1.12, .99, 1.03, .96, 1.08][(d.getMonth() + 12) % 12];
    const inc = ps0.variable ? Math.round([.7, 1.4, .9, .6, 1.5, 1.1, .8, 1.3, .65, 1.2, 1, .75][d.getMonth()] * ps0.income / 1e4) * 1e4 : ps0.income;
    s.hist.push({ m: iso(d), in: inc, out: Math.round(inc * .86 * wob / 1e4) * 1e4 });
  }
  sampleFitur(s, who, { tx, at, T, P, per, sd, nextPay, sc });
  SAMPLE_HOOKS.forEach((f) => f(s, who, { tx, at, T, P, per, sd, nextPay, sc }));
  s.tx.sort((a, b) => b.t.localeCompare(a.t));
  // saldo BCA disetel biar jatah harian contoh pas sama persona, kapan pun dibuka
  const left = diffD(nextPay, T);
  const locked = s.bills.filter((b) => new Date(b.next) < nextPay && !b.stmt).reduce((a, b) => a + b.amt, 0);
  const reserved = s.targets.reduce((a, t) => a + (t.reserved || 0), 0);
  const spentToday = s.tx.filter((x) => sameD(x.t, T) && x.k === 'out' && !x.bill && !x.target && !x.cicil && x.w).reduce((a, x) => a + x.a, 0);
  const others = s.wallets.filter((w) => w.id !== 'bca' && !w.simpan).reduce((a, w) => a + w.bal, 0);
  const ex = (() => { const keep = S; S = s; try { return lockExtra(period(T, P)); } finally { S = keep; } })();
  s.wallets[0].bal = Math.max(250000, Math.round((ps0.daily * left + locked + ex.rutin + ex.tal + reserved - spentToday - others) / 1000) * 1000);
  s.user.since = iso(addD(T, -sd));
  return s;
}
// isi yang belum ada di data lama (versi sebelum ada profil dan paket)
function migrate(s) {
  if (!s.profile) s.profile = { inc: s.user.variable ? 'nggak' : 'tetap', tang: s.situasi === 'nikah' ? 'pasangan' : 'sendiri', anak: 0, pasKerja: false, pusing: { paylater: 'paylater', ortu: 'ortu', nikah: 'tagihan' }[s.situasi] || 'nabung', jam: true, jamBulan: 173 };
  if (!s.user.plan) s.user.plan = 'gratis';
  if (!s.hist) s.hist = [];
  ['talangan', 'acara', 'rutin'].forEach((k) => { if (!s[k]) s[k] = []; });
  if (!s.periode) s.periode = { aturan: {}, done: {} };
  if (!s.bawa) s.bawa = {};
  if (!s.pwa) s.pwa = { visits: 0, nanti: 0, shown: 0 };
  return s;
}

// ---------- paket: Gratis, coba Pro, Pro ----------
const LIMIT = { dompet: 5, kewajiban: 5, target: 1 };
const PRICE = { bulan: 25000, tahun: 199000 };
const isPro = () => S.user.plan === 'trial' || S.user.plan === 'pro';
const trialOver = () => S.user.plan === 'habis';
const countOf = (k) => k === 'dompet' ? S.wallets.length : k === 'kewajiban' ? S.bills.filter((b) => !b.done && !b.stmt).length : S.targets.length; // tagihan kartu yang kecetak nggak ngitung ke batas
const canAdd = (k) => isPro() || countOf(k) < LIMIT[k];
// lewat batas Gratis: datanya tetap ada, cuma jadi baca-saja (urutan dibuat yang paling akhir kekunci)
function lockedIds(k) {
  if (isPro()) return new Set();
  const list = k === 'dompet' ? S.wallets : k === 'kewajiban' ? S.bills.filter((b) => !b.done && !b.stmt) : S.targets;
  return new Set(list.slice(LIMIT[k]).map((x) => x.id));
}
// ---------- profil: hasil jawaban onboarding, bisa diubah di Akun > Situasi kamu ----------
const prof = () => S.profile || {};
const isVar = () => !!S.user.variable;
const isFam = () => prof().tang === 'pasangan' || (prof().anak || 0) > 0;
// rata-rata pemasukan sebulan dari 3 bulan terakhir (buat freelance)
function avgIncome() {
  if (!isVar()) return S.user.income || 0;
  const T = today(); const sum = txIn(addD(T, -90), addD(T, 1)).filter((x) => x.k === 'in').reduce((a, x) => a + x.a, 0);
  const h = (S.hist || []).slice(-3).reduce((a, x) => a + x.in, 0);
  return Math.round(Math.max(sum, h) / 3) || S.user.income || 0;
}
// "setara jam kerja": nominal dibagi pendapatan per jam (173 jam kerja sebulan = 40 jam x 52 minggu / 12)
function jamKerja(a) {
  if (!S.profile || S.profile.jam === false || !a) return '';
  const perJam = avgIncome() / (S.profile.jamBulan || 173); if (!perJam) return '';
  const h = a / perJam;
  if (h < .95) return `≈ ${Math.max(5, Math.round(h * 60 / 5) * 5)} menit kerja`;
  if (h < 10) return `≈ ${String(Math.round(h * 2) / 2).replace('.', ',')} jam kerja`;
  if (h < 8 * 22) return `≈ ${Math.round(h)} jam kerja`;
  return `≈ ${String(Math.round(h / 173 * 10) / 10).replace('.', ',')} bulan kerja`;
}

// ---------- hitungan ----------
const W = (id) => S.wallets.find((w) => w.id === id);
const totalBal = () => S.wallets.reduce((a, w) => a + w.bal, 0);
const txIn = (from, to) => S.tx.filter((x) => { const t = new Date(x.t); return t >= from && t < to; });
const isSpend = (x) => x.k === 'out' && !x.bill && !x.target && !x.cicil;
function billsDue(p = period()) { return S.bills.filter((b) => !b.done && new Date(b.next) < p.next).sort((a, b) => a.next.localeCompare(b.next)); }
function billsLater(p = period()) { return S.bills.filter((b) => !b.done && new Date(b.next) >= p.next).sort((a, b) => a.next.localeCompare(b.next)); }
function jatah() {
  const p = period(), T = today();
  const spentToday = txIn(T, addD(T, 1)).filter((x) => isSpend(x) && !x.fun && x.w).reduce((a, x) => a + x.a, 0); // jajan dari uang bebas (x.fun) nggak makan jatah; dibayarin temen (tanpa dompet) masuk utang ke temen
  const total = spendBal(); // dompet simpanan (kantong pajak dll) nggak ikut
  const lockBills = billsDue(p).filter((b) => !b.stmt).reduce((a, b) => a + b.amt + (b.extra || 0), 0); // tagihan kartu yang udah kecetak udah ada di saldo minus kartunya
  const ex = lockExtra(p);
  const locked = lockBills + ex.rutin + ex.tal;
  const reserved = S.targets.reduce((a, t) => a + (t.reserved || 0), 0);
  const fun = S.fun ? Math.max(0, S.fun.left || 0) : 0; // uang bebas dari uang nyasar, dipisah dari jatah
  const free = Math.max(0, total + spentToday - locked - reserved - fun);
  const daily = Math.floor(free / Math.max(1, p.left) / 500) * 500;
  const left = daily - spentToday;
  return { p, total, spentToday, locked, lockBills, lockRutin: ex.rutin, lockTal: ex.tal, reserved, fun, free, daily, left, pct: daily ? Math.max(0, left / daily) : 0 };
}
function spentBy(from, to, fn = isSpend) { return txIn(from, to).filter(fn).reduce((a, x) => a + x.a, 0); }
function dailySeries(n = 20) {
  const T = today();
  return Array.from({ length: n }, (_, i) => { const d = addD(T, i - n + 1); return { d, v: spentBy(d, addD(d, 1)) }; });
}
function catSpend(from, to) {
  const m = {};
  txIn(from, to).filter((x) => x.k === 'out' && !x.target).forEach((x) => {
    if (x.split) x.split.forEach((l) => { m[l.cat] = (m[l.cat] || 0) + l.a; }); // transaksi pecahan: dihitung per baris rinciannya
    else m[x.cat] = (m[x.cat] || 0) + own(x);
  });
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
  const w = W(x.w); if (!w || x.cicil) return; // belanja dicicil: limit kepake lewat cicilannya, saldo kartu nggak langsung turun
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
  // saldo kartu yang minus = tagihan berjalan, dihitung utang; talangan yang belum balik = piutang
  const cards = S.wallets.filter((w) => w.bal < 0).reduce((a, w) => a - w.bal, 0);
  const piutang = talOpen('in').reduce((a, t) => a + t.a - t.paid, 0);
  const keTemen = talOpen('out').reduce((a, t) => a + t.a - t.paid, 0);
  const assets = S.assets.reduce((a, x) => a + x.val, 0) + totalBal() + cards + piutang;
  const debt = S.bills.filter((b) => !b.done && (b.total || b.revolve)).reduce((a, b) => a + billSisa(b), 0) + cards + keTemen;
  return { assets, debt, net: assets - debt, cards, piutang, keTemen };
}

// ---------- parser Catat: "kopi 25rb gopay", banyak sekaligus pisah koma ----------
const has = (words, s) => words.split(' ').some((w) => w && new RegExp('(^|\\s)' + w.replace(/[-]/g, '\\-') + '($|\\s)').test(s));
function walletAliases() {
  const m = [];
  const kartu = S.wallets.filter((w) => w.type === 'kredit' || w.type === 'paylater');
  S.wallets.forEach((w) => {
    let al;
    if (w.type === 'kredit') { // "bca cc", "cc bca", "kartu kredit bca"; "cc" aja kalau kartunya cuma satu
      const b = (W_ALIAS[w.brand] || w.brand).split(' ')[0];
      al = new Set([b + ' cc', 'cc ' + b, b + ' kk', 'kartu kredit ' + b, 'kartu kredit', w.name.toLowerCase(), w.id, ...(kartu.length === 1 ? ['cc', 'kk'] : [])]);
    } else if (w.type === 'paylater') al = new Set([...(CARD_ALIAS[w.brand] || '').split(' ').map((x) => x.replace(/-/g, ' ')), w.name.toLowerCase(), w.id]);
    else al = new Set(((W_ALIAS[w.brand] || '') + ' ' + w.name.toLowerCase() + ' ' + w.id).split(' ').filter(Boolean));
    al.forEach((a) => a && m.push([a, w.id]));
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
  const fx = typeof ctExtra === 'function' ? ctExtra(s) : null; // kata baru fase 1b (#tag, cicil 12x, patungan, talangin, dibayarin, "dimas bayar"): pages8.js
  if (fx) s = fx.s;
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
  if (fx) ctApply(out, fx, !!wf);
  return out;
}
function parseLine(text) {
  // titik dua = rincian satu transaksi (ctSplitLine, pages8.js); koma tanpa titik dua tetap misahin beberapa transaksi
  const nt = typeof notifRows === 'function' ? notifRows(text) : null; if (nt) return nt; // teks notifikasi/SMS pembayaran yang ditempel (pages10.js)
  if (typeof spokenText === 'function') text = spokenText(text); // angka yang diucapin ("tiga puluh lima ribu", goceng), dipisah "terus"/"sama" (pages10.js)
  return text.split(/[;\n]/).flatMap((g) => g.includes(':') && typeof ctSplitLine === 'function' ? [ctSplitLine(g.trim())]
    : g.split(/,(?!\d)|\s+dan\s+(?=\D*\d)/i).map((x) => x.trim()).filter(Boolean).map((x) => parseOne(x))).filter((x) => x && x.src);
}

// warna utama yang bisa dipilih user: [nama, warna bulatan di pemilih]
const PALS = { biru: ['Biru', '#0549ac', 'Tenang dan fokus. Warna bawaan.'], burgundy: ['Burgundy', '#4d1821', 'Kalem dan elegan.'], pink: ['Pink', '#f4c8ce', 'Lembut dan santai.'], oranye: ['Oranye', '#f77314', 'Hangat dan semangat.'], citrus: ['Citrus', '#d5d85d', 'Segar dan cerah.'] };
