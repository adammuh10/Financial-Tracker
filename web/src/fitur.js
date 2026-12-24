/* Gaboncosplis: data fitur fase 1b (kartu & paylater, patungan/talangan, budget acara + tag, transaksi rutin, tutup periode) */
'use strict';

// ---------- umum ----------
const own = (x) => x.mine ?? x.a; // patungan: yang dihitung di Budget/Laporan cuma bagianmu
const isIncome = (x) => x.k === 'in' && x.cat !== 'talangan' && x.cat !== 'penyesuaian'; // talangan balik bukan pemasukan
const billSisa = (b) => b.revolve ? (b.sisa || 0) : b.total ? b.amt * Math.max(0, b.total - (b.paid || 0)) : b.amt;
// saldo yang boleh dipakai jajan: dompet simpanan (misal kantong pajak) nggak ikut
const spendBal = () => S.wallets.filter((w) => !w.simpan).reduce((a, w) => a + w.bal, 0);

// ---------- kartu kredit & paylater ----------
const isCardW = (w) => !!w && (w.type === 'kredit' || w.type === 'paylater');
const cards = () => S.wallets.filter(isCardW);
function cetakDate(w, ref = today(), dir = 1) { // tanggal cetak berikutnya (dir 1) atau terakhir (dir -1)
  let d = payOn(ref.getFullYear(), ref.getMonth(), w.cetak || 1);
  if (dir > 0 && d <= ref) d = payOn(ref.getFullYear(), ref.getMonth() + 1, w.cetak || 1);
  if (dir < 0 && d > ref) d = payOn(ref.getFullYear(), ref.getMonth() - 1, w.cetak || 1);
  return d;
}
function tempoFor(w, cetak) { // jatuh tempo buat tagihan yang dicetak tanggal itu
  const t = w.tempo || 20;
  return t > (w.cetak || 1) ? payOn(cetak.getFullYear(), cetak.getMonth(), t) : payOn(cetak.getFullYear(), cetak.getMonth() + 1, t);
}
function cardInfo(w) {
  const tagihan = Math.max(0, -w.bal);
  const cic = S.bills.filter((b) => b.card === w.id && !b.done);
  const cicilan = cic.reduce((a, b) => a + billSisa(b), 0);
  const next = cetakDate(w), last = cetakDate(w, today(), -1);
  const stmt = S.bills.find((b) => b.card === w.id && b.stmt && !b.done);
  return { tagihan, cicilan, cic, used: tagihan + cicilan, sisa: (w.limit || 0) - tagihan - cicilan, pct: w.limit ? Math.min(1, (tagihan + cicilan) / w.limit) : 0,
    cetak: next, tempo: tempoFor(w, next), lastCetak: last, stmt };
}

// ---------- patungan & talangan ----------
// dir 'in' = di temen (temen utang ke kamu), 'out' = ke temen (kamu utang). st: buka | sebagian | lunas | ikhlas
const talSisa = (t) => Math.max(0, t.a - (t.paid || 0));
const talOpen = (dir) => (S.talangan || []).filter((t) => (!dir || t.dir === dir) && t.st !== 'lunas' && t.st !== 'ikhlas' && talSisa(t) > 0);
function talStatus(t) { return t.st === 'ikhlas' ? 'diikhlasin' : talSisa(t) <= 0 ? 'lunas' : t.paid ? 'sebagian' : 'belum'; }
function talByPerson() { // hitung bersih per orang kalau saling talangin
  const m = {};
  (S.talangan || []).forEach((t) => {
    const k = t.who.trim().toLowerCase();
    const p = m[k] || (m[k] = { key: k.replace(/[^a-z0-9]+/g, ''), who: t.who.trim(), din: 0, dout: 0, items: [] });
    p.items.push(t);
    if (t.st !== 'ikhlas') { if (t.dir === 'in') p.din += talSisa(t); else p.dout += talSisa(t); }
  });
  return Object.values(m).map((p) => ({ ...p, net: p.din - p.dout })).sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
}

// ---------- budget acara + tag ----------
const tagOf = (s) => String(s || '').replace(/^#/, '').toLowerCase();
function acaraTx(a) { // transaksi (atau baris rincian) yang tag-nya acara ini, di tanggal berapa pun
  const out = [];
  S.tx.forEach((x) => {
    if (x.k !== 'out') return;
    if (x.split) x.split.filter((l) => tagOf(l.tag) === a.tag).forEach((l) => out.push({ x, a: l.a, n: l.n || x.n, cat: l.cat, line: true }));
    else if (tagOf(x.tag) === a.tag) out.push({ x, a: own(x), n: x.n, cat: x.cat });
  });
  return out;
}
const acaraSpent = (a) => acaraTx(a).reduce((s, r) => s + r.a, 0);
const acaraAktif = () => (S.acara || []).filter((a) => a.st !== 'selesai');

// ---------- transaksi rutin ----------
// sched: { t: 'bulan', day } | { t: 'minggu', dows: [1, 4] } | { t: 'masuk' } (tiap ada pemasukan, nominal bisa persen)
// mode: 'ingetin' (default) | 'catat' (cuma buat autodebet / transfer terjadwal)
const rutinMid = (r) => r.a || Math.round(((r.lo || 0) + (r.hi || 0)) / 2 / 500) * 500;
function rutinDates(r, from, to) {
  const out = [], s = r.sched || {};
  if (s.t === 'bulan') { for (let m = -1; m <= 2; m++) { const d = payOn(from.getFullYear(), from.getMonth() + m, s.day || 1); if (d >= d0(from) && d < to) out.push(d); } }
  else if (s.t === 'minggu') { for (let d = d0(from); d < to; d = addD(d, 1)) if ((s.dows || []).includes(d.getDay())) out.push(d); }
  return out;
}
const rutinDone = (r, d) => S.tx.some((x) => x.rutin === r.id && sameD(x.t, d)) || (r.skip || []).includes(ymdK(d));
const ymdK = (d) => { d = new Date(d); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function rutinNext(r, from = today()) { const p = rutinDates(r, from, addD(from, 70)).find((d) => !rutinDone(r, d)); return p || null; }
// dikunci di awal periode: pengeluaran rutin, plus pindah rutin ke dompet simpanan
const rutinLocks = (r) => !r.off && r.sched?.t !== 'masuk' && (r.k === 'out' || (r.k === 'move' && W(r.to)?.simpan));
function lockExtra(p = period()) {
  const T = today();
  const rutin = (S.rutin || []).filter(rutinLocks).reduce((a, r) => a + rutinDates(r, T, p.next).filter((d) => !rutinDone(r, d)).length * rutinMid(r), 0);
  const tal = talOpen('out').reduce((a, t) => a + talSisa(t), 0) // dibayarin temen: dikunci kayak kewajiban sampai kamu bayar
    + (typeof grupUtang === 'function' ? grupUtang() : 0); // plus utangmu di grup patungan (pages11.js), dikunci sampai lunas
  return { rutin, tal };
}
const rutinCount = () => (S.rutin || []).filter((r) => !r.gaji).length;

// ---------- tutup periode ----------
function prevPeriod() { const p = period(); return period(addD(p.start, -1)); }
function sisaPeriode(pp = prevPeriod()) { // sisa per kategori ber-budget di periode lalu
  const spent = catSpend(pp.start, pp.next);
  return Object.entries(S.budget).filter(([, v]) => v > 0).map(([cat, b]) => ({ cat, b: b + (S.bawa?.[cat] || 0), used: spent[cat] || 0 }))
    .map((r) => ({ ...r, sisa: r.b - r.used }));
}

// ---------- contoh data per persona ----------
function sampleFitur(s, who, { tx, T, P }) {
  const tal = (id, whoN, dir, a, paid, n, daysAgo, txId) => s.talangan.push({ id, who: whoN, dir, a, paid, n, t: iso(addD(T, -daysAgo)), tx: txId, st: paid >= a ? 'lunas' : 'buka' });
  if (who === 'raka') {
    tx(10, '16.10', 'belanja', 'Superindo', 'bcacc', 320000);
    tx(3, '20.30', 'makan', 'Hokben', 'bcacc', 115000);
    tx(6, '09.15', 'move', 'Bayar tagihan BCA Kartu Kredit', 'bca', 1450000, 'move', { to: 'bcacc' });
    const k = tx(8, '19.45', 'hadiah', 'Kado ultah Rani', 'gopay', 400000, 'out', { mine: 100000 });
    tal('r1', 'Dimas', 'in', 100000, 100000, 'Kado ultah Rani', 8, k.id); tal('r2', 'Sari', 'in', 100000, 0, 'Kado ultah Rani', 8, k.id); tal('r3', 'Ari', 'in', 100000, 0, 'Kado ultah Rani', 8, k.id);
    k.tal = ['r1', 'r2', 'r3'];
    tx(7, '10.20', 'talangan', 'Dimas bayar kado Rani', 'gopay', 100000, 'in', { talPay: 'r1' });
    s.rutin.push({ id: 'ru1', k: 'out', n: 'Laundry kiloan', a: 45000, sched: { t: 'minggu', dows: [6] }, w: 'cash', cat: 'belanja', mode: 'ingetin' },
      { id: 'ru2', k: 'move', n: 'Top up GoPay', a: 300000, sched: { t: 'bulan', day: P }, w: 'bca', to: 'gopay', mode: 'ingetin' });
  }
  if (who === 'dinda') {
    const k = tx(6, '19.30', 'makan', 'Makan bareng kantor', 'bca', 520000, 'out', { mine: 150000 });
    tal('d1', 'Bima', 'in', 150000, 150000, 'Makan bareng kantor', 6, k.id); tal('d2', 'Tika', 'in', 150000, 100000, 'Makan bareng kantor', 6, k.id); tal('d3', 'Yoga', 'in', 70000, 0, 'Makan bareng kantor', 6, k.id);
    k.tal = ['d1', 'd2', 'd3'];
    tx(6, '22.10', 'talangan', 'Bima bayar patungan', 'bca', 150000, 'in', { talPay: 'd1' });
    tx(4, '12.05', 'talangan', 'Tika bayar sebagian', 'gopay', 100000, 'in', { talPay: 'd2' });
    tx(2, '21.40', 'transport', 'Ojol pulang', '', 35000, 'out', { talOut: 'd4', by: 'Tika' });
    tal('d4', 'Tika', 'out', 35000, 0, 'Ojol pulang', 2);
    s.rutin.push({ id: 'ru1', k: 'out', n: 'Galon', a: 22000, sched: { t: 'minggu', dows: [0] }, w: 'cash', cat: 'belanja', mode: 'ingetin' });
  }
  if (who === 'sekar') {
    const j = s.wallets.find((w) => w.id === 'jago'); if (j) j.simpan = true;
    s.rutin.push({ id: 'ru1', k: 'in', n: 'Retainer Studio Arka', a: 2500000, sched: { t: 'bulan', day: 5 }, w: 'bca', cat: 'proyek', mode: 'ingetin' },
      { id: 'ru2', k: 'move', n: 'Sisihin pajak', pct: 10, sched: { t: 'masuk' }, w: 'bca', to: 'jago', mode: 'ingetin' },
      { id: 'ru3', k: 'out', n: 'Galon', a: 22000, sched: { t: 'minggu', dows: [1, 4] }, w: 'cash', cat: 'belanja', mode: 'ingetin' });
  }
  if (who === 'fajar') {
    tx(5, '19.00', 'anak', 'Sepatu Kia', 'mdrcc', 285000);
    tx(4, '10.30', 'transport', 'Tiket kereta mudik', 'bca', 1350000, 'out', { tag: 'mudik2027' });
    tx(2, '17.20', 'belanja', 'Superindo', 'bca', 450000, 'out', { split: [{ cat: 'anak', a: 180000, n: 'Popok Kia' }, { cat: 'belanja', a: 270000, n: 'Dapur' }] });
    s.acara.push({ id: 'mudik', name: 'Mudik Lebaran', tag: 'mudik2027', budget: 6000000, from: iso(new Date(2027, 2, 1)), to: iso(new Date(2027, 2, 20)), src: 'jatah', musim: 'lebaran', icon: 'moon', color: '#0E8F6E', st: 'aktif' });
    s.rutin.push({ id: 'ru1', k: 'out', n: 'Bensin motor', lo: 50000, hi: 70000, sched: { t: 'minggu', dows: [1] }, w: 'cash', cat: 'transport', mode: 'ingetin' });
  }
  // yang kebayar otomatis dari rekening (autodebet): dipakai peringatan per dompet di Sampai gajian
  s.bills.forEach((b) => { if (['nfx', 'bpjs', 'mdr', 'mtr', 'adb', 'spot'].includes(b.id)) b.auto = true; });
  // saldo kartu = minus tagihan berjalan sejak tanggal cetak terakhir (siklus sebelumnya udah dibayar)
  s.wallets.filter(isCardW).forEach((w) => {
    const keep = S; S = s;
    try { const last = cetakDate(w, T, -1); w.bal = -s.tx.filter((x) => x.w === w.id && x.k === 'out' && !x.cicil && new Date(x.t) >= last).reduce((a, x) => a + x.a, 0); }
    finally { S = keep; }
  });
}
