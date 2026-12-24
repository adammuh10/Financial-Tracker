/* Gaboncosplis: tambahan bagian F. Pindahan dari aplikasi lain (impor per asal, Excel, mutasi bank) di halaman Impor & ekspor
   dan langkah opsional #mulai-pindahan, Backup ke Google Drive (fase 2, nyusul), Tanya (Pro; fase 2 pakai AI, sekarang dijawab
   hitungan lokal), dua angka baru di Beranda (saldo cukup berapa lama, dibanding bulan lalu di tanggal yang sama) */
'use strict';

function p12init() {
  if (!S.ai) S.ai = { on: false };
  if (!S.ai.log) S.ai.log = [];
  if (!S.backup) S.backup = { on: false, last: null };
  if (!S.imports) S.imports = [];
}
const p12info = (t, i = 'info') => `<p class="p12-note">${ic(i, 15, 2)}<span>${t}</span></p>`;
const p12soon = (t = 'Nyusul') => `<span class="p12-soon">${ic('clock', 12, 2.4)}${t}</span>`;
// angka bulan/hari pakai koma (1,5 bulan)
const p12f1 = (v) => String(Math.round(v * 2) / 2).replace('.', ',');

// =====================================================================
// BERANDA: saldo cukup berapa lama + dibanding bulan lalu
// =====================================================================
// rata-rata uang keluar sebulan: dari ringkasan bulanan (S.hist), kalau belum ada dari catatan sendiri (termasuk hasil impor)
function p12avgOut() {
  const h = (S.hist || []).slice(-3).filter((x) => x.out > 0);
  if (h.length) return { avg: h.reduce((a, x) => a + x.out, 0) / h.length, from: `${h.length} bulan terakhir` };
  const T = today(), old = S.tx.reduce((m, x) => Math.min(m, +d0(x.t)), +T), span = Math.min(90, diffD(T, old));
  if (span < 28) return null;
  const out = txIn(addD(T, -span), T).filter((x) => x.k === 'out' && !x.target).reduce((a, x) => a + own(x), 0);
  return out ? { avg: out / span * 30.4, from: `${span} hari terakhir` } : null;
}
// saldo bebas = dompet harian (tanpa kantong simpanan) dikurangi yang udah disisihin buat target, dibagi rata-rata keluar sebulan
function p12runway() {
  const A = p12avgOut(); if (!A) return null;
  const J = jatah(), bebas = Math.max(0, spendBal() - J.reserved - (J.fun || 0));
  const m = bebas / A.avg, days = Math.round(m * 30.4);
  const label = m >= 1 ? `±${p12f1(m)} bulan` : days >= 1 ? `±${days} hari` : 'kurang dari sehari';
  return { bebas, avg: A.avg, from: A.from, m, days, label };
}
// total per kategori (bagianmu aja, transaksi pecahan per baris)
function p12cats(from, to) {
  const m = {};
  txIn(from, to).filter(isSpend).forEach((x) => { if (x.split) x.split.forEach((l) => { m[l.cat] = (m[l.cat] || 0) + l.a; }); else m[x.cat] = (m[x.cat] || 0) + own(x); });
  return m;
}
// pengeluaran harian periode ini sampai hari ini vs periode lalu sampai hari ke berapa yang sama (di luar kewajiban, pemasukan nggak ikut)
function p12banding() {
  const p = period(), pp = period(addD(p.start, -1)), T = today();
  const end = addD(pp.start, Math.min(p.day, pp.len)), now = addD(T, 1);
  const c1 = p12cats(p.start, now), c0 = p12cats(pp.start, end);
  const sum = (m) => Object.values(m).reduce((a, v) => a + v, 0);
  const cur = sum(c1), prev = sum(c0);
  const has = txIn(pp.start, pp.next).some(isSpend);
  const dl = [...new Set([...Object.keys(c1), ...Object.keys(c0)])].map((c) => [c, (c1[c] || 0) - (c0[c] || 0)]).sort((a, b) => a[1] - b[1]);
  const d = prev - cur;
  return { p, pp, end, cur, prev, d, has, day: p.day, down: dl[0] && dl[0][1] < 0 ? dl[0] : null, up: dl.length && dl[dl.length - 1][1] > 0 ? dl[dl.length - 1] : null, c1, c0 };
}
const p12hemat = (B) => (Math.abs(B.d) < 1000 ? 'Sama kayak bulan lalu' : B.d > 0 ? `Hemat ${rb(B.d)}` : `Lebih boros ${rb(-B.d)}`);
const p12catN = (c) => (CAT[c] ? CAT[c][0] : c);

function p12beranda() {
  p12init();
  const R = p12runway(), B = p12banding(), good = B.d >= 1000;
  const nh = (i, c, t, x = '') => `<div class="p12-nh">${stile(i, c, 30)}<span>${t}</span>${x}</div>`;
  const imp = `<a class="brand p12-nl" href="#data">${ic('import', 15, 2.2)}Impor riwayat lama</a>`;
  // isi dua angka, dipakai di kartu laptop (c4) sama kartu gabungan di HP
  const A1 = R ? { v: R.label, s: 'kalau pemasukan berhenti total' } : { v: 'Kebaca sebulan lagi', s: 'Butuh riwayat sebulan buat ngitung rata-rata keluar', e: 1 };
  const A2 = B.has ? { v: p12hemat(B), s: 'dibanding bulan lalu di tanggal yang sama', ok: good } : { v: 'Kebaca bulan depan', s: 'Belum ada catatan periode lalu buat dibandingin', e: 1 };
  const I2 = good || !B.has ? ['trending-down', '#2B8A3E'] : ['trending-up', '#6B7280'];
  // laptop: saldo cukup
  const f = R ? Math.min(1, R.m / 3) : 0;
  const a = card(nh('hourglass', '#0F8BA0', 'Saldo cukup') + `<div><p class="p12-nv num${A1.e ? ' p12-nv0' : ''}">${A1.v}</p><p class="cap">${A1.s}</p></div>`
    + (R ? `<div class="p12-trk" role="img" aria-label="Saldo bebas cukup ${R.label} dari patokan 3 bulan"><span class="p12-trk-b"><b style="width:${(f * 100).toFixed(1)}%"></b><i style="left:33.33%"></i><i style="left:66.66%"></i></span>`
      + `<span class="p12-trk-l"><span style="left:0">Hari ini</span><span style="left:33.33%">1 bln</span><span style="left:66.66%">2 bln</span><span style="left:100%">3 bln</span></span></div>`
      + `<p class="cap">Saldo bebas ${rb(R.bebas)} dibagi rata-rata keluar ${rb(R.avg)} sebulan (${R.from}). Kantong simpanan sama uang target nggak ikut.</p>` : imp), 'c4 only-l p12-n');
  // laptop: dibanding bulan lalu
  let b;
  if (B.has) {
    const mx = Math.max(B.cur, B.prev, 1);
    const bar = (l, v, c) => `<div class="p12-cb"><span class="cap">${l}</span><span class="p12-cb-t"><b style="width:${(v / mx * 100).toFixed(1)}%;background:${c}"></b></span><b class="num">${rb(v)}</b></div>`;
    const top = good && B.down ? `Paling turun: ${esc(p12catN(B.down[0]))} ${rb(-B.down[1])}` : !good && B.up ? `Paling naik: ${esc(p12catN(B.up[0]))} +${rb(B.up[1])}` : '';
    b = card(nh(I2[0], I2[1], 'Dibanding bulan lalu') + `<div><p class="p12-nv num${good ? ' ok' : ''}">${A2.v}</p><p class="cap">di tanggal yang sama</p></div>`
      + `<div class="p12-cbs">${bar('Periode ini', B.cur, 'var(--chart-1)')}${bar('Bulan lalu', B.prev, 'var(--chart-muted)')}</div>`
      + `<p class="cap">Jajan &amp; kebutuhan sampai hari ke-${B.day}, di luar kewajiban.${top ? ' ' + top + '.' : ''}</p>`, 'c4 only-l p12-n');
  } else b = card(nh(I2[0], I2[1], 'Dibanding bulan lalu') + `<div><p class="p12-nv p12-nv0">${A2.v}</p><p class="cap">${A2.s}</p></div>${imp}`, 'c4 only-l p12-n');
  // HP: dua angka di satu kartu, dua baris
  const hr = (i, c, l, A) => `<div class="p12-hr">${stile(i, c, 34)}<div class="p12-hrt"><span class="cap">${l}</span><b class="${A.e ? 'p12-hv0' : 'num'}${A.ok ? ' ok' : ''}">${A.v}</b><span class="cap">${A.s}</span></div></div>`;
  const hp = `<section class="card c12 only-s p12-duo">${hr('hourglass', '#0F8BA0', 'Saldo cukup', A1)}${hr(I2[0], I2[1], 'Dibanding bulan lalu', { ...A2, s: B.has ? 'di tanggal yang sama' : A2.s })}${A1.e || A2.e ? imp : ''}</section>`;
  // jalan masuk ke Tanya (Pro)
  const q = P12_Q.slice(0, 2).map((x) => `<span class="p12-qc">${esc(p12qText(x))}</span>`).join('');
  const ask = `<a class="card c4 p12-n p12-ask" href="#tanya">${nh('message-circle-question', 'var(--brand)', 'Tanya soal uangmu', isPro() ? '' : proBadge())}`
    + `<div class="p12-qcs">${q}</div><p class="cap">Dijawab pakai angka dari catatanmu, lengkap sama asumsinya.</p><span class="p12-ask-go">${S.ai && S.ai.on && isPro() ? 'Buka Tanya' : 'Liat cara kerjanya'}${ic('arrow-right', 15, 2.2)}</span></a>`;
  return `<div class="g12 p12-row">${a}${b}${hp}${ask}</div>`;
}

// =====================================================================
// PINDAHAN DARI APLIKASI LAIN (ngembangin Impor & ekspor di pages5.js: IMP5, p5csv, p5amt, p5cat, p5wal, p5date)
// =====================================================================
// Preset kolom per asal. Diambil dari format ekspor yang umum (judul kolom Inggris atau Indonesia). Kolom tetap bisa dibenerin manual,
// dan kalau judulnya beda, pencocokan umum (P12_GEN) yang dipakai.
const P12_SRC = {
  mm: { n: 'Money Manager', t: 'app', ini: 'MM', c: '#E8590C', sig: /income\/exp|^period$/i,
    f: { tanggal: /^(period|date|tanggal)$/i, nominal: /^(idr|amount|jumlah)$/i, tipe: /^(income\/expense|income\/exp\.?|type|tipe)$/i, kategori: /^(category|kategori)$/i, dompet: /^(accounts?|akun)$/i, catatan: /^(note|catatan)$/i } },
  ml: { n: 'Money Lover', t: 'app', ini: 'ML', c: '#2B8A3E', sig: /^wallet$/i,
    f: { tanggal: /^date$/i, nominal: /^amount$/i, kategori: /^category$/i, dompet: /^(wallet|account)$/i, catatan: /^note$/i } },
  cashew: { n: 'Cashew', t: 'app', ini: 'C', c: '#6741D9', sig: /^category name$/i,
    f: { tanggal: /^date$/i, nominal: /^amount$/i, tipe: /^income$/i, kategori: /^category name$/i, dompet: /^account$/i, catatan: /^title$/i } },
  worthful: { n: 'Worthful', t: 'app', ini: 'Wf', c: '#0F8BA0' },
  worthd: { n: 'Worthd', t: 'app', ini: 'Wd', c: '#4B5563' },
  csv: { n: 'CSV', t: 'file', icon: 'file-spreadsheet', c: '#2B8A3E', sub: 'Dari mana aja' },
  xlsx: { n: 'Excel (.xlsx)', t: 'file', icon: 'sheet', c: '#1D7044', sub: 'Sheet pertama' },
  gmg: { n: 'Template gamagerplis', t: 'file', icon: 'table-2', c: '#B45309', sub: 'Tab Catat' },
  bca: { n: 'BCA', t: 'bank', brand: 'bca', sig: /^cabang$/i,
    f: { tanggal: /^tanggal( transaksi)?$/i, catatan: /^keterangan$/i, nominal: /^jumlah$/i, dc: /^(db\/cr|d\/k|dk|cr\/db)$/i } },
  mandiri: { n: 'Mandiri', t: 'bank', brand: 'mandiri', sig: /^(val\. date|posting date|no\.? rekening)$/i,
    f: { tanggal: /^(tanggal|date|tgl\.? transaksi|posting date)$/i, catatan: /^(keterangan|description|remarks)$/i, debit: /^(debit|debet)$/i, kredit: /^(kredit|credit)$/i } },
  bri: { n: 'BRI', t: 'bank', brand: 'bri', sig: /^(uraian transaksi|teller|desk_tran|tgl_tran)$/i,
    f: { tanggal: /^(tanggal transaksi|tgl_tran|tanggal)$/i, catatan: /^(uraian transaksi|desk_tran|keterangan)$/i, debit: /^(debet|debit|mutasi_debet)$/i, kredit: /^(kredit|mutasi_kredit)$/i } },
  jago: { n: 'Jago', t: 'bank', brand: 'jago', sig: /^(kantong|pocket|rincian transaksi|sumber\/tujuan)$/i,
    f: { tanggal: /^(tanggal( & waktu)?|date( & time)?)$/i, catatan: /^(rincian transaksi|transaction details|keterangan)$/i, nominal: /^(jumlah|amount)$/i } },
};
const P12_GROUPS = [['Aplikasi pencatat', ['mm', 'ml', 'cashew', 'worthful', 'worthd']], ['File', ['csv', 'xlsx', 'gmg']], ['Mutasi bank', ['bca', 'mandiri', 'bri', 'jago']]];
// pencocokan umum kalau preset nggak nemu (urutan = prioritas, satu kolom cuma dipakai satu isian)
const P12_GEN = [
  ['tanggal', /^(tanggal|tgl|date|waktu|time|period|periode)\b/i],
  ['debit', /^(debit|debet|uang keluar|withdrawal|mutasi[ _]debet)\b/i],
  ['kredit', /^(kredit|credit|uang masuk|deposit|mutasi[ _]kredit)\b/i],
  ['nominal', /^(nominal|jumlah|amount|nilai|harga|total|idr|rp)\b/i],
  ['dc', /^(db\/cr|d\/k|cr\/db)$/i],
  ['tipe', /^(tipe|type|jenis|income\/expense|in\/out|transaction type|income)$/i],
  ['kategori', /^(kategori|category|cat)\b/i],
  ['dompet', /^(dompet|akun|accounts?|wallet|rekening|sumber dana)\b/i],
  ['catatan', /^(catatan|keterangan|ket|note|notes|deskripsi|description|memo|nama|judul|title|uraian|rincian)\b/i],
];
const P12_F = { tanggal: ['Tanggal', 'calendar'], nominal: ['Nominal', 'banknote'], debit: ['Debit (uang keluar)', 'arrow-up-right'], kredit: ['Kredit (uang masuk)', 'arrow-down-left'],
  dc: ['Tanda DB/CR', 'arrow-left-right'], tipe: ['Masuk atau keluar', 'arrow-left-right'], kategori: ['Kategori', 'tag'], dompet: ['Dompet', 'wallet'], catatan: ['Catatan', 'pencil-line'] };
const P12_SALDO = /\b(saldo awal|saldo akhir|opening balance|closing balance|beginning balance|ending balance|mutasi debe?t|mutasi kredit|total mutasi|total debe?t|total kredit)\b/i;
// kata kategori dari aplikasi lain (ditambahin ke P5_SYN di pages5.js)
const P12_SYN = [['transport', 'transportation transit taxi parking fuel'], ['makan', 'beverage beverages dining meal meals minuman restoran'], ['belanja', 'groceries household supermarket minimarket'],
  ['jajan', 'coffee snacks cafe social'], ['tagihan', 'utilities utility fees electricity water'], ['pribadi', 'apparel clothing clothes fashion education pendidikan self-development'],
  ['rawat', 'beauty perawatan'], ['hobi', 'entertainment culture games movies travel liburan'], ['sehat', 'health fitness medical'], ['hadiah', 'donations charity'],
  ['kirim', 'parents'], ['tinggal', 'rent rentals housing'], ['pulsa', 'phone mobile'], ['cicilan', 'loan loans installment debt'], ['anak', 'kids children baby']];

const p12srcOf = (id) => P12_SRC[id] || P12_SRC.csv;
function p12lead(id, s = 40) {
  const P = P12_SRC[id] || (id === 'lain' ? P12_SRC.csv : null);
  if (!P) return stile('file-up', '#257de0', s);
  if (P.brand) return logo(P.brand, s);
  if (P.ini) return `<span class="lg p12-ini" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px;background:linear-gradient(145deg,color-mix(in srgb,${P.c} 70%,#fff),${P.c});font-size:${Math.round(s * (P.ini.length > 1 ? .34 : .44))}px">${P.ini}</span>`;
  return stile(P.icon, P.c, s);
}
const p12isBank = (I) => (P12_SRC[I.det] || {}).t === 'bank' || I.map.debit >= 0 || I.map.kredit >= 0 || I.map.dc >= 0;
// onboarding: halaman pindahan dihitung pakai data yang bakal kebentuk dari jawaban (obBuild), tanpa nyimpen apa-apa dulu
function p12withOB(ctx, fn) {
  if (ctx !== 'mulai' || typeof obBuild !== 'function') return fn();
  const keep = S; S = obBuild(); p5init();
  try { return fn(); } finally { S = keep; }
}

// ---------- baca file ----------
// Excel (.xlsx) = zip berisi XML. Dibuka pakai DecompressionStream bawaan browser, dibaca sharedStrings + sheet pertama.
async function p12unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), td = new TextDecoder();
  let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('bukan zip');
  const files = {}; let p = dv.getUint32(e + 16, true);
  for (let k = dv.getUint16(e + 10, true); k > 0; k--) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    files[td.decode(u8.subarray(p + 46, p + 46 + nl))] = { meth: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), off: dv.getUint32(p + 42, true) };
    p += 46 + nl + xl + cl;
  }
  const read = async (name) => {
    const f = files[name]; if (!f) return null;
    const st = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true), data = u8.subarray(st, st + f.size);
    if (f.meth === 0) return td.decode(data);
    if (f.meth !== 8 || typeof DecompressionStream !== 'function') throw new Error('kompresi');
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  return { files, read };
}
async function p12xlsx(buf) {
  const z = await p12unzip(buf), X = (s) => new DOMParser().parseFromString(s, 'application/xml'), tags = (d, t) => [...d.getElementsByTagNameNS('*', t)];
  const ss = [], sx = await z.read('xl/sharedStrings.xml');
  if (sx) tags(X(sx), 'si').forEach((si) => ss.push(tags(si, 't').map((t) => t.textContent).join('')));
  let path = 'xl/worksheets/sheet1.xml';
  try {
    const sh = tags(X(await z.read('xl/workbook.xml')), 'sheet')[0];
    const rid = sh && (sh.getAttribute('r:id') || [...sh.attributes].find((a) => a.localName === 'id')?.value);
    const rel = tags(X(await z.read('xl/_rels/workbook.xml.rels')), 'Relationship').find((r) => r.getAttribute('Id') === rid);
    if (rel) { const t = rel.getAttribute('Target'); path = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
  } catch (err) { /* workbook nggak kebaca: pakai sheet1 */ }
  if (!z.files[path]) path = Object.keys(z.files).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
  if (!path) throw new Error('sheet');
  const rows = [];
  tags(X(await z.read(path)), 'row').forEach((row) => {
    const r = [];
    tags(row, 'c').forEach((c, i) => {
      const ref = (c.getAttribute('r') || '').replace(/\d+/g, ''), col = ref ? [...ref].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1 : i;
      const t = c.getAttribute('t'), v = tags(c, 'v')[0]?.textContent ?? '';
      r[col] = t === 's' ? (ss[+v] ?? '') : t === 'inlineStr' ? tags(c, 't').map((x) => x.textContent).join('') : t === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : v;
    });
    rows.push(Array.from(r, (x) => x ?? ''));
  });
  return rows;
}

// ---------- cocokin kolom ----------
function p12detect(head, src) {
  if (P12_SRC[src] && P12_SRC[src].t !== 'file') return src;
  const hit = Object.entries(P12_SRC).find(([, P]) => P.sig && head.some((h) => P.sig.test(h)));
  return hit ? hit[0] : null;
}
function p12map(head, body, det) {
  const P = P12_SRC[det] || {}, map = {}, used = new Set();
  const find = (re) => head.findIndex((h, i) => !used.has(i) && re.test(h));
  P12_GEN.forEach(([f, re]) => {
    let i = P.f && P.f[f] ? find(P.f[f]) : -1;
    if (i < 0 && !(P.f && P.t === 'bank' && f === 'dompet')) i = find(re);
    map[f] = i; if (i >= 0) used.add(i);
  });
  // kolom yang isinya DB/CR (judulnya sering kosong, kayak mutasi BCA)
  if (map.dc < 0) {
    const n = Math.min(body.length, 30);
    const i = head.findIndex((h, k) => !used.has(k) && body.slice(0, n).filter((r) => /^(DB|CR|D|K)$/i.test(String(r[k] || '').trim())).length >= Math.max(2, n * .5));
    if (i >= 0) map.dc = i;
  }
  if (map.debit >= 0 || map.kredit >= 0) map.nominal = -1;
  return map;
}
// format tanggal: 03/12 itu 3 Des (hari/bulan) atau 12 Mar (bulan/hari)?
function p12dfmt(body, c) {
  let d = 0, m = 0;
  body.slice(0, 60).forEach((r) => { const x = String(r[c] || '').match(/^'?(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}/); if (x) { if (+x[1] > 12) d++; if (+x[2] > 12) m++; } });
  return m > d ? 'mdy' : 'dmy';
}
function p12date(s, I = {}) {
  s = String(s || '').trim().replace(/^'+/, ''); if (!s) return null;
  if (/^\d{5}(\.\d+)?$/.test(s)) { const v = +s; if (v < 20000 || v > 80000) return null; const d = new Date(1899, 11, 30, 12); d.setDate(d.getDate() + Math.floor(v)); const fr = v % 1; if (fr) d.setHours(Math.floor(fr * 24), Math.round(fr * 1440) % 60); return d; }
  let hh = 12, mi = 0;
  const tm = s.match(/[T\s](\d{1,2})[:.](\d{2})(?::\d{2})?(?:\.\d+)?\s*(WIB)?\s*$/i);
  if (tm) { hh = +tm[1]; mi = +tm[2]; s = s.slice(0, tm.index).trim(); }
  let m, d = null, y0, mo0;
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) { y0 = +m[1]; mo0 = m[2] - 1; d = new Date(y0, mo0, +m[3]); }
  else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/))) { let y = +m[3]; if (y < 100) y += 2000; const [dd, mm] = I.dfmt === 'mdy' ? [+m[2], +m[1]] : [+m[1], +m[2]]; y0 = y; mo0 = mm - 1; d = new Date(y, mm - 1, dd); }
  else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})$/))) { const y = I.year || today().getFullYear(); mo0 = m[2] - 1; d = new Date(y, mo0, +m[1]); if (d > addD(today(), 1)) d = new Date(y - 1, mo0, +m[1]); y0 = d.getFullYear(); }
  else { d = p5date(s); if (d) { y0 = d.getFullYear(); mo0 = d.getMonth(); } }
  if (!d || isNaN(d) || d.getMonth() !== mo0 || d.getFullYear() !== y0) return null;
  d.setHours(hh, mi, 0, 0);
  return d;
}
const p12num = (s) => String(s || '').replace(/\b(DB|CR|IDR|Rp)\b\.?/gi, '').replace(/[^\d.,()\-+]/g, '');
function p12cat(raw, note, k) {
  const r = String(raw || '').toLowerCase().trim();
  if (k === 'out' && r) { const words = r.split(/[^a-z0-9-]+/).filter(Boolean), s = P12_SYN.find(([, w]) => w.split(' ').some((x) => words.includes(x))); if (s && !OUT_CATS.some((c) => CAT[c][0].toLowerCase() === r)) return [s[0], true]; }
  if (k === 'in' && /allowance|petty cash|uang saku/.test(r)) return ['bonus', true];
  return p5cat(raw, note, k);
}
// kategori dari keterangan mutasi bank
function p12guess(raw, k) {
  const t = ' ' + String(raw || '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  if (k === 'in') return /gaji|payroll|salary/.test(t) ? ['gaji', true] : /bonus|thr|insentif/.test(t) ? ['bonus', true] : /bunga|interest/.test(t) ? ['bonus', false] : ['proyek', false];
  if (/biaya adm|biaya admin|adm bulanan|pajak bunga|biaya kartu/.test(t)) return ['tagihan', true];
  const cw = CAT_WORDS.find(([, w]) => has(w, t)); return cw ? [cw[0], true] : ['jajan', false];
}
// keterangan mutasi bank dirapihin: kode transaksi, nomor, sama tanggal dibuang, sisanya huruf biasa
const P12_ACRO = new Set([...ACRO, 'pt', 'cv', 'ud', 'tb', 'atm', 'ovo', 'dana', 'bca', 'bri', 'bni', 'btn', 'bsi', 'qr']);
const P12_EW = { gopay: 'GoPay', ovo: 'OVO', dana: 'DANA', shopeepay: 'ShopeePay', linkaja: 'LinkAja', flip: 'Flip' };
function p12clean(raw) {
  const r = String(raw || '').replace(/^'+/, '');
  if (/tarik(an)? ?(atm|tunai)/i.test(r)) return 'Tarik tunai';
  const tu = r.match(/top ?up\s+([a-z]+)/i); if (tu) return 'Top up ' + (P12_EW[tu[1].toLowerCase()] || cap1(tu[1].toLowerCase()));
  const s = r.replace(/\b(TRSF|TRANSFER|E-BANKING|EBANKING|SWITCHING|KARTU DEBIT|KARTU KREDIT|BI-FAST|BIFAST|QRIS|QR|PEMBAYARAN|PEMBELIAN|PAYMENT|DB|CR|SETORAN|KE|DARI|TO|FROM|TRF|BYR|VIA|DEBIT|KREDIT|TRX|TRANSAKSI)\b/gi, ' ');
  const w = s.split(/\s+/).filter((t) => t && t.length > 1 && !/\d/.test(t) && !/[/\\:]/.test(t));
  return w.slice(0, 5).map((x) => (P12_ACRO.has(x.toLowerCase()) ? x.toUpperCase() : P12_EW[x.toLowerCase()] || cap1(x.toLowerCase()))).join(' ').slice(0, 40);
}
function p12load(rows, file, src, ctx = 'data') {
  return p12withOB(ctx, () => {
    rows = rows.map((r) => r.map((c) => String(c ?? '').trim())).filter((r) => r.some((c) => c));
    const any = P12_GEN.map(([, re]) => re).concat(...Object.values(P12_SRC).map((P) => Object.values(P.f || {})));
    let hi = -1;
    for (let i = 0; i < Math.min(rows.length, 25); i++) if (rows[i].filter((c) => any.some((re) => re.test(c))).length >= 2) { hi = i; break; }
    if (hi < 0 || rows.length - hi < 2) { toast('Kolom tanggal sama nominalnya belum ketemu. Coba simpen ulang sebagai CSV, atau cek file-nya', null, 'circle-alert'); return false; }
    const head = rows[hi], body = rows.slice(hi + 1), det = p12detect(head, src), map = p12map(head, body, det);
    const yrs = rows.slice(0, hi).join(' ').match(/\b(20\d\d)\b/g);
    const P = P12_SRC[det] || {}, plain = S.wallets.filter((w) => !isCardW(w));
    const wallet = (P.brand && S.wallets.find((w) => w.brand === P.brand && !isCardW(w))) || (P.t === 'bank' ? plain.find((w) => w.type === 'bank' && !w.simpan) : null) || plain[0] || S.wallets[0];
    IMP5 = { x: 1, ctx, src, det, file, head, body, map, wallet: wallet.id, year: yrs ? +yrs[yrs.length - 1] : null, dfmt: map.tanggal >= 0 ? p12dfmt(body, map.tanggal) : 'dmy' };
    return true;
  });
}
function p12rows() {
  const I = IMP5; if (!I || !I.body) return [];
  const M = I.map, g = (r, f) => (M[f] >= 0 ? String(r[M[f]] ?? '').trim() : ''), bank = p12isBank(I);
  const signed = M.nominal >= 0 && I.body.some((r) => /^\s*'?[-(]/.test(r[M.nominal] || '')), used = new Set();
  return I.body.map((r, i) => {
    const row = { i, d: null, a: 0, k: 'out', cat: 'jajan', cOk: false, w: I.wallet, wOk: true, n: '', ok: false, dup: false, skip: null, rw: '' };
    const all = r.join(' ');
    if (P12_SALDO.test(all)) return { ...row, skip: 'saldo', n: p12clean(all) || 'Saldo' };
    const d = p12date(g(r, 'tanggal'), I);
    let a = 0, k = 'out', skip = null;
    if (M.debit >= 0 || M.kredit >= 0) { const db = Math.abs(p5amt(p12num(g(r, 'debit')))), cr = Math.abs(p5amt(p12num(g(r, 'kredit')))); if (cr && !db) { a = cr; k = 'in'; } else a = db; }
    else {
      const raw = g(r, 'nominal'); a = p5amt(p12num(raw));
      const dc = M.dc >= 0 ? g(r, 'dc') : ((raw.match(/\b(DB|CR)\b/i) || [])[1] || '');
      if (dc) k = /^(cr|k|kredit|credit|c)$/i.test(dc) ? 'in' : 'out';
      else if (M.tipe >= 0) { const t = g(r, 'tipe').toLowerCase(); if (/transfer|pindah/.test(t)) skip = 'move'; k = /^(income|inc\.?|in|masuk|pemasukan|kredit|credit|true|ya|yes|\+)$/.test(t) || /income|pemasukan|uang masuk/.test(t) ? 'in' : 'out'; }
      else if (signed) k = a > 0 ? 'in' : 'out';
    }
    a = Math.abs(a);
    const rawNote = g(r, 'catatan');
    if (bank && /tarik(an)? ?(atm|tunai)|top ?up|topup/i.test(rawNote)) skip = 'move'; // ke Cash atau e-wallet: cuma pindah tempat
    let n, cat, cOk, w = I.wallet, wOk = true;
    if (bank) { n = p12clean(rawNote) || (k === 'in' ? 'Transfer masuk' : 'Transfer keluar'); [cat, cOk] = p12guess(rawNote, k); }
    else {
      [cat, cOk] = p12cat(g(r, 'kategori'), rawNote, k);
      n = rawNote || g(r, 'kategori') || CAT[cat][0];
      if (M.dompet >= 0 && g(r, 'dompet')) [w, wOk] = p5wal(g(r, 'dompet'));
    }
    const ok = !!d && a > 0 && !skip, nm = n.toLowerCase();
    // dobel: udah ada catatan dengan jenis, nominal, sama hari yang sama, plus dompet sama (mutasi bank) atau nama/dompet sama.
    // Satu catatan lama cuma bisa "dipakai" sekali, biar dua transaksi kembar di file nggak dua-duanya dilewat.
    const hit = ok ? S.tx.find((x) => !used.has(x.id) && x.k === k && x.a === a && sameD(x.t, d) && (x.w === w || (!bank && String(x.n).toLowerCase() === nm))) : null;
    if (hit) used.add(hit.id);
    return { ...row, d, a, k, cat, cOk, w, wOk, n, ok, dup: !!hit, skip, rw: g(r, 'dompet') };
  });
}
function p12doImport() {
  p5init();
  const all = p12rows(), R = all.filter((r) => r.ok && !r.dup); if (!R.length) return null;
  const id = 'i' + uid();
  R.forEach((r) => S.tx.push({ id: uid(), t: iso(r.d), k: r.k, a: r.a, cat: r.cat, w: r.w, n: r.n, imp: id }));
  S.tx.sort((a, b) => b.t.localeCompare(a.t));
  const dup = all.filter((r) => r.dup).length, skip = all.filter((r) => r.skip).length, bad = all.filter((r) => !r.ok && !r.skip).length;
  const src = IMP5.det || IMP5.src;
  S.imports.unshift({ id, t: iso(new Date()), src, file: IMP5.file, n: R.length, dup, bad: bad + skip });
  return { id, n: R.length, dup, bad, skip, inN: R.filter((r) => r.k === 'in').length, src, from: R.reduce((m, r) => (r.d < m ? r.d : m), R[0].d) };
}

// ---------- file contoh (buat coba dan mockup) ----------
function p12sample(src) {
  const T = today(), base = addM(T, -3), span = Math.max(30, diffD(T, base) - 2), inc = S.user.income || 6000000;
  const P1 = prevPeriod().start, P2 = period(addD(P1, -1)).start; let ng = 0;
  const wn = (id) => W(id)?.name || 'Cash';
  const R = [[0, 'makan', 'Makan siang', 'gopay', 32000], [0, 'transport', 'KRL', 'kmt', 6000], [1, 'jajan', 'Kopi susu', 'gopay', 24000], [2, 'belanja', 'Belanja bulanan', 'bca', 310000], [3, 'makan', 'Nasi padang', 'cash', 28000],
    [4, 'transport', 'Ojol ke kantor', 'gopay', 18000], [5, 'pribadi', 'Kaos', 'shopee', 89000], [6, 'jajan', 'Martabak', 'cash', 45000], [7, 'gaji', 'Gaji', 'bca', inc, 'in'], [8, 'tagihan', 'Token listrik', 'bca', 200000], [9, 'makan', 'Makan bareng', 'gopay', 41000],
    [10, 'hobi', 'Nonton bioskop', 'gopay', 50000], [11, 'sehat', 'Apotek', 'cash', 37000], [12, 'jajan', 'Boba', 'shopee', 22000], [13, 'transport', 'Bensin', 'cash', 20000], [14, null, 'Fotokopi berkas', 'cash', 15000], [15, 'langganan', 'Spotify', 'gopay', 54990],
    [16, 'kirim', 'Kirim ortu', 'bca', 200000], [17, 'move', 'Top up GoPay', 'bca', 200000, 'move'], [19, 'rawat', 'Potong rambut', 'cash', 40000], [21, 'hadiah', 'Kondangan', 'bca', 300000], [23, 'gaji', 'Gaji', 'bca', inc, 'in'], [24, 'belanja', 'Belanja bulanan', 'bca', 295000]]
    .map(([d, c, n, w, a, k]) => ({ d: c === 'gaji' ? (ng++ ? P1 : P2) : addD(base, Math.round(d / 25 * span)), c, n, w, a, k: k || 'out' }));
  // beberapa yang udah kecatat di Gaboncosplis, biar keliatan dobelnya dilewat
  S.tx.filter((x) => x.k === 'out' && !x.bill && x.w && diffD(T, x.t) >= 1 && diffD(T, x.t) <= 10).slice(0, 2).forEach((x) => R.push({ d: new Date(x.t), c: x.cat, n: x.n, w: x.w, a: x.a, k: 'out' }));
  R.sort((a, b) => a.d - b.d);
  const z = (v) => String(v).padStart(2, '0'), dmy = (d) => `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`, tm = (d, h) => `${z(h)}:${z((d.getDate() * 7) % 60)}`;
  const line = (cells) => cells.map(p5q).join(',');
  if (src === 'gmg') return p5sample('gmg');
  if (['mm', 'ml', 'cashew', 'worthful', 'worthd', 'csv', 'xlsx'].includes(src)) {
    const EN = { makan: 'Food', transport: 'Transportation', jajan: 'Coffee', belanja: 'Groceries', pribadi: 'Shopping', gaji: 'Salary', tagihan: 'Bills & Utilities', hobi: 'Entertainment', sehat: 'Health', langganan: 'Subscriptions', kirim: 'Family', rawat: 'Beauty', hadiah: 'Gifts & Donations' };
    const MM = { ...EN, makan: 'Food', jajan: 'Social Life', belanja: 'Household', pribadi: 'Apparel', hobi: 'Culture', tagihan: 'Household', langganan: 'Culture', kirim: 'Gift', hadiah: 'Gift' };
    const CW = { ...EN, makan: 'Dining', transport: 'Transit', tagihan: 'Bills & Fees', hadiah: 'Gifts' };
    if (src === 'mm') return [line(['Period', 'Accounts', 'Category', 'Subcategory', 'Note', 'IDR', 'Income/Expense', 'Description', 'Amount', 'Currency'])]
      .concat(R.map((r) => line([`${dmy(r.d)} ${tm(r.d, 12)}:00`, wn(r.w), r.k === 'move' ? wn('gopay') : r.c ? MM[r.c] || CAT[r.c][0] : 'Other', '', r.n, r.a, r.k === 'in' ? 'Income' : r.k === 'move' ? 'Transfer-Out' : 'Exp.', '', r.a, 'IDR']))).join('\n');
    if (src === 'cashew') return [line(['account', 'amount', 'currency', 'title', 'note', 'date', 'income', 'type', 'category name', 'subcategory name'])]
      .concat(R.filter((r) => r.k !== 'move').map((r) => line([wn(r.w), (r.k === 'in' ? '' : '-') + r.a + '.0', 'IDR', r.n, '', `${r.d.getFullYear()}-${z(r.d.getMonth() + 1)}-${z(r.d.getDate())} ${tm(r.d, 12)}:00.000`, r.k === 'in' ? 'true' : 'false', 'null', r.c ? CW[r.c] || CAT[r.c][0] : 'Others', '']))).join('\n');
    if (src === 'worthd') return [line(['Tanggal', 'Jenis', 'Kategori', 'Jumlah', 'Dompet', 'Catatan'])]
      .concat(R.filter((r) => r.k !== 'move').map((r) => line([dmy(r.d), r.k === 'in' ? 'Pemasukan' : 'Pengeluaran', r.c ? CAT[r.c][0] : 'Lainnya', nf.format(r.a), wn(r.w), r.n]))).join('\n');
    if (src === 'worthful') return [line(['Date', 'Type', 'Category', 'Amount', 'Account', 'Note'])]
      .concat(R.filter((r) => r.k !== 'move').map((r) => line([`${r.d.getFullYear()}-${z(r.d.getMonth() + 1)}-${z(r.d.getDate())}`, r.k === 'in' ? 'Income' : 'Expense', r.c ? EN[r.c] || CAT[r.c][0] : 'Other', r.a, wn(r.w), r.n]))).join('\n');
    return [line(['Id', 'Date', 'Category', 'Amount', 'Currency', 'Note', 'Wallet'])] // Money Lover, juga dipakai buat CSV/Excel biasa
      .concat(R.filter((r) => r.k !== 'move').map((r, i) => line([i + 1, dmy(r.d), r.c ? EN[r.c] || CAT[r.c][0] : 'Others', (r.k === 'in' ? '' : '-') + r.a, 'IDR', r.n, wn(r.w)]))).join('\n');
  }
  // mutasi bank: cuma transaksi di rekening itu, plus transfer masuk sama baris saldo
  const UP = { 'Belanja bulanan': 'SUPERINDO', 'Token listrik': 'PLN PREPAID TOKEN', 'Kirim ortu': 'IBU SITI', Kondangan: 'ANDI WIJAYA', 'Top up GoPay': 'TOPUP GOPAY' };
  const B = R.filter((r) => r.w === 'bca').map((r) => ({ ...r, kt: r.k === 'in' ? 'PT MAJU BERSAMA GAJI' : UP[r.n] || r.n.toUpperCase() }));
  B.push({ d: addD(base, Math.round(span * .33)), a: 150000, k: 'in', kt: 'SARI PUSPITA' }, { d: addD(base, Math.round(span * .5)), a: 6500, k: 'out', kt: 'BIAYA ADM' }, { d: addD(base, Math.round(span * .64)), a: 85000, k: 'out', kt: 'KOPI KENANGAN' }, { d: addD(base, Math.round(span * .83)), a: 300000, k: 'out', kt: 'TARIKAN ATM' });
  S.tx.filter((x) => x.w === 'bca' && x.k === 'out' && !x.bill && diffD(T, x.t) >= 1 && diffD(T, x.t) <= 12).slice(0, 1).forEach((x) => B.push({ d: new Date(x.t), a: x.a, k: 'out', kt: x.n.toUpperCase() }));
  B.sort((a, b) => a.d - b.d);
  let bal = 4120000; const open = bal;
  const rows = B.map((r) => { bal += r.k === 'in' ? r.a : -r.a; return { ...r, bal }; });
  const us = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), id2 = (v) => nf.format(v) + ',00';
  const end = rows.length ? rows[rows.length - 1].bal : bal, last = rows[rows.length - 1]?.d || T, first = rows[0]?.d || base;
  const cr = rows.filter((r) => r.k === 'in').reduce((a, r) => a + r.a, 0), dbt = rows.filter((r) => r.k === 'out').reduce((a, r) => a + r.a, 0);
  const ddm = (d) => `${z(d.getDate())}/${z(d.getMonth() + 1)}`, code = (d, k) => `${ddm(d).replace('/', '')}/FTSCY/WS9${z(d.getDate())}${k === 'in' ? 11 : 31}`;
  if (src === 'bca') return [`No. rekening : 0123456789`, `Nama : ${S.user.name.toUpperCase()}`, `Periode : ${dmy(first)} - ${dmy(last)}`, 'Kode Mata Uang : IDR', '', line(['Tanggal Transaksi', 'Keterangan', 'Cabang', 'Jumlah', '', 'Saldo'])]
    .concat(rows.map((r) => line([`'${ddm(r.d)}`, /BIAYA|TARIKAN/.test(r.kt) ? r.kt : `TRSF E-BANKING ${r.k === 'in' ? 'CR' : 'DB'} ${code(r.d, r.k)} ${r.a}.00 ${r.kt}`, "'0000", us(r.a), r.k === 'in' ? 'CR' : 'DB', us(r.bal)])))
    .concat(['', line(['Saldo Awal', us(open)]), line(['Mutasi Kredit', us(cr)]), line(['Mutasi Debet', us(dbt)]), line(['Saldo Akhir', us(end)])]).join('\n');
  if (src === 'mandiri') return [line(['Tanggal', 'Keterangan', 'Debit', 'Kredit', 'Saldo']), line([dmy(first), 'Saldo Awal', '', '', id2(open)])]
    .concat(rows.map((r) => line([dmy(r.d), r.kt === 'BIAYA ADM' ? 'Biaya Adm Bulanan' : r.kt === 'TARIKAN ATM' ? 'Tarik Tunai ATM' : `${r.k === 'in' ? 'Transfer dari' : 'Transfer ke'} ${r.kt}`, r.k === 'out' ? id2(r.a) : '', r.k === 'in' ? id2(r.a) : '', id2(r.bal)]))).join('\n');
  if (src === 'bri') return [line(['Tanggal Transaksi', 'Uraian Transaksi', 'Teller', 'Debet', 'Kredit', 'Saldo'])]
    .concat(rows.map((r) => line([`${z(r.d.getDate())}/${z(r.d.getMonth() + 1)}/${String(r.d.getFullYear()).slice(2)}`, r.kt === 'TARIKAN ATM' ? 'TARIK TUNAI ATM' : `${r.k === 'in' ? 'TRF DARI' : 'TRF KE'} ${r.kt}`, '8888' + z(r.d.getDate()), r.k === 'out' ? us(r.a) : '0.00', r.k === 'in' ? us(r.a) : '0.00', us(r.bal)])))
    .concat([line(['', 'Saldo Akhir', '', '', '', us(end)])]).join('\n');
  const bl = BLN; // jago
  return [line(['Tanggal & Waktu', 'Kantong', 'Sumber/Tujuan', 'Rincian Transaksi', 'Catatan', 'Jumlah', 'Saldo'])]
    .concat(rows.map((r) => line([`${z(r.d.getDate())} ${bl[r.d.getMonth()]} ${r.d.getFullYear()} ${tm(r.d, 13)}`, 'Kantong Utama', r.kt, r.kt === 'TARIKAN ATM' ? 'Tarik Tunai' : r.k === 'in' ? 'Transfer Masuk' : 'Pembayaran', '', (r.k === 'in' ? '+' : '-') + nf.format(r.a), nf.format(r.bal)]))).join('\n');
}
const p12demoFile = (src) => ({ mm: 'MoneyManager-ekspor.csv', ml: 'MoneyLover-export.csv', cashew: 'cashew-export.csv', worthful: 'worthful-export.csv', worthd: 'worthd-ekspor.csv', csv: 'riwayat-transaksi.csv', xlsx: 'riwayat-transaksi.xlsx', gmg: 'Template gamagerplis - Catat.csv',
  bca: 'mutasi-bca.csv', mandiri: 'mutasi-mandiri.csv', bri: 'mutasi-bri.csv', jago: 'mutasi-jago.csv' }[src] || 'riwayat.csv');
// dipanggil dari tombol contoh dan dari papan mockup
function p12demoLoad(src, ctx = 'data') { return p12load(p5csv(p12withOB(ctx, () => p12sample(src))), p12demoFile(src), src, ctx); }

// ---------- tampilan: pilih asal, cek kolom, selesai ----------
function p12how(src) {
  const P = p12srcOf(src);
  if (P.t === 'bank') return `Unduh mutasi rekening ${P.n} dari internet banking atau aplikasinya, simpan sebagai CSV atau Excel. Baris saldo awal sama saldo akhir dilewat otomatis, transfer masuk jadi pemasukan.`;
  if (src === 'csv') return 'Kolom yang wajib cuma tanggal sama nominal. Kategori, dompet, sama catatan ikut kebaca kalau ada. Asal aplikasinya dicocokin otomatis dari judul kolom.';
  if (src === 'xlsx') return 'Yang dibaca sheet pertama. Baris judul kolom dicari sendiri, jadi baris info di atasnya nggak masalah.';
  if (src === 'gmg') return 'Buka spreadsheet-nya, pilih tab Catat, lalu File, Download, CSV.';
  return `Buka ${P.n}, cari menu ekspor atau backup (biasanya di Pengaturan), pilih CSV atau Excel, terus simpan file-nya di perangkat ini.`;
}
function p12pick(ctx) {
  const src = val('imp.src', '');
  const tile = (id) => { const P = P12_SRC[id], on = src === id; return `<button type="button" class="p12-src${on ? ' on' : ''}" data-act="setr" data-k="imp.src" data-v="${id}" aria-pressed="${on}">${p12lead(id, 34)}<span class="p12-src-t"><b>${esc(P.n)}</b>${P.sub ? `<small>${P.sub}</small>` : ''}</span>${on ? ic('circle-check', 17, 2.4, ' class="p12-src-c"') : ''}</button>`; };
  const grid = P12_GROUPS.map(([g, ids]) => `<div class="p12-sg"><p class="lbl">${g}</p><div class="p12-srcs">${ids.map(tile).join('')}</div></div>`).join('');
  const P = P12_SRC[src], acc = src === 'xlsx' ? '.xlsx' : src === 'gmg' ? '.csv,.tsv,.txt' : '.csv,.tsv,.txt,.xlsx,.xls';
  const how = P ? `<div class="p12-how">${p12lead(src, 36)}<div style="flex:1;min-width:0"><b>Dari ${esc(P.n)}</b><p class="cap">${p12how(src)}</p></div></div>` : '';
  const drop = `<label class="p5-drop p12-drop"><input type="file" accept="${acc}" data-act="p12file" data-ctx="${ctx}" data-src="${src || 'csv'}" aria-label="Pilih file CSV atau Excel">${stile('upload', 'var(--brand)', 44)}<b>${P ? `Pilih file dari ${esc(P.n)}` : 'Pilih file CSV atau Excel'}</b><span class="cap">${P ? 'CSV atau Excel (.xlsx). Kolomnya dicocokin otomatis' : 'Asalnya dicocokin otomatis dari judul kolom'}</span></label>`;
  const demo = isDemo() ? `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center">${btn('Coba pakai file contoh', 's sm', { act: 'p12demo', icon: 'flask-conical', is: 16, data: { ctx, src: src || 'ml' } })}</div>` : '';
  return grid + how + drop + demo + p12info('Saldo dompet nggak berubah, yang masuk cuma riwayatnya. Yang udah kecatat nggak dobel.', 'wallet');
}
function p12impView(ctx) {
  const I = IMP5, rows = p12rows(), good = rows.filter((r) => r.ok && !r.dup), dup = rows.filter((r) => r.dup).length;
  const sk = rows.filter((r) => r.skip).length, bad = rows.filter((r) => !r.ok && !r.skip).length, inN = good.filter((r) => r.k === 'in').length;
  const unk = good.filter((r) => !r.cOk).length, wUnk = [...new Set(good.filter((r) => !r.wOk && r.rw).map((r) => r.rw))];
  const bank = p12isBank(I), det = P12_SRC[I.det], src = I.det || I.src;
  const mode = I.map.debit >= 0 || I.map.kredit >= 0 ? 'dk' : I.map.dc >= 0 ? 'dc' : 'app';
  const F = mode === 'dk' ? ['tanggal', 'catatan', 'debit', 'kredit'] : mode === 'dc' ? ['tanggal', 'catatan', 'nominal', 'dc'] : ['tanggal', 'nominal', 'tipe', 'kategori', 'dompet', 'catatan'];
  const opts = [['-1', 'Nggak ada']].concat(I.head.map((h, i) => [String(i), h || `Kolom ${i + 1}`]));
  const opt = (f) => f === 'tipe' ? 'Boleh kosong, dibaca dari tanda minus' : f === 'catatan' || f === 'kategori' || f === 'dompet' ? 'Boleh kosong' : f === 'dc' ? 'Boleh kosong' : 'Pilih kolomnya';
  const need = I.map.tanggal < 0 || (mode !== 'dk' && I.map.nominal < 0);
  const maps = F.map((f) => { const on = I.map[f] >= 0, [t, i] = P12_F[f], req = f === 'tanggal' || f === 'nominal';
    return `<div class="p5-map">${itile(i, on ? 'var(--brand-text)' : '#86868f', 34)}<div style="min-width:0;flex:1"><b>${t}</b><span class="cap">${on ? (I.head[I.map[f]] ? `Dari kolom "${esc(I.head[I.map[f]])}"` : `Kolom ke-${I.map[f] + 1}, tanpa judul`) : opt(f)}</span></div><label class="inp fsel-w p5-msel">${selectBox('imp.' + f, opts, I.map[f], 'Kolom buat ' + t, 'p12map')}</label>${on ? ic('circle-check', 18, 2.2, ' style="color:var(--positive);flex:none"') : req ? ic('circle-alert', 18, 2.2, ' style="color:var(--warning);flex:none"') : ic('minus', 18, 2.2, ' style="color:var(--ink-3);flex:none"')}</div>`; }).join('');
  const wsel = bank ? `<div class="p12-wsel">${wlogo(I.wallet, 34)}<div style="flex:1;min-width:0"><b>Masuk ke dompet</b><span class="cap">${det && det.brand && !S.wallets.some((w) => w.brand === det.brand && !isCardW(w)) ? `Dompet ${esc(det.n)} belum ada, pilih yang paling pas` : 'Semua baris mutasi ini masuk ke sini'}</span></div><label class="inp fsel-w p5-msel">${selectBox('imp.w', S.wallets.filter((w) => !isCardW(w)).map((w) => [w.id, w.name]), I.wallet, 'Masuk ke dompet', 'p12w')}</label></div>` : '';
  const pick = [...good.filter((r) => r.k === 'in').slice(0, 1), ...good.filter((r) => !r.cOk && r.k === 'out').slice(0, 1), ...good.filter((r) => r.cOk && r.k === 'out').slice(0, bank ? 3 : 4),
    ...rows.filter((r) => r.dup).slice(0, 1), ...rows.filter((r) => r.skip).slice(0, bank ? 2 : 1), ...rows.filter((r) => !r.ok && !r.skip).slice(0, 1)]
    .filter((r, i, a) => a.indexOf(r) === i).sort((a, b) => a.i - b.i);
  const tag = (r) => r.dup ? badge('Dobel', 'n') : r.skip === 'saldo' ? badge('Baris saldo', 'n') : r.skip === 'move' ? badge('Pindah saldo', 'n') : !r.ok ? badge('Nggak kebaca', 'w') : '';
  const prev = pick.map((r) => `<div class="p5-pr${r.dup || r.skip ? ' dup' : !r.ok ? ' bad' : ''}">${r.skip === 'saldo' ? itile('landmark', '#6B7280', 32) : r.skip === 'move' ? itile('arrow-left-right', '#6B7280', 32) : tile(r.cat, 32)}<div class="m"><b>${esc(r.n)}</b><span>${r.skip === 'saldo' ? 'Dilewat, bukan transaksi' : `${r.d ? dm(r.d) + ' ' + r.d.getFullYear() : 'Tanggal nggak kebaca'}${r.skip ? ' · pindah saldo, dilewat' : r.dup ? ' · udah kecatat, dilewat' : !r.ok ? ' · dilewat' : ` · ${bank ? CAT[r.cat][0] : esc(W(r.w)?.name || '')}${r.cOk ? '' : ', kategori ditebak'}`}`}</span></div>${r.skip === 'saldo' ? '' : `<span class="v num ${r.k === 'in' ? 'in' : 'out'}">${r.a ? (r.k === 'in' ? '+' : '-') + rp(r.a) : '?'}</span>`}${tag(r)}</div>`).join('');
  const nm = det ? det.n : P12_SRC[I.src] ? P12_SRC[I.src].n : 'CSV';
  const sub = det && (I.src === 'csv' || I.src === 'xlsx') ? `Kebaca kayak ekspor ${esc(det.n)}` : det && det.t === 'bank' ? `Mutasi ${esc(det.n)}` : I.src === 'gmg' ? 'Template gamagerplis' : det ? `Ekspor ${esc(det.n)}` : /\.xlsx$/i.test(I.file) ? 'File Excel' : 'File CSV';
  const T = rows.filter((r) => r.d).map((r) => r.d), rng = T.length ? `${dm(new Date(Math.min(...T)))} ${new Date(Math.min(...T)).getFullYear()} sampai ${dm(new Date(Math.max(...T)))} ${new Date(Math.max(...T)).getFullYear()}` : '';
  const go = ctx === 'mulai' ? `Impor ${good.length} transaksi, lalu ke Beranda` : `Impor ${good.length} transaksi`;
  return `<div class="p5-file">${p12lead(src, 40)}<div style="flex:1;min-width:0"><b>${esc(I.file)}</b><p class="cap">${sub} · ${I.body.length} baris</p></div><button type="button" class="x" data-act="p12x" aria-label="Ganti file">${ic('x', 16, 2.2)}</button></div>`
    + `<div><p class="lbl" style="margin:0 4px 8px">Kolomnya kebaca kayak gini</p><div class="p5-maps p12-maps">${maps}</div></div>${wsel}`
    + `<div><div class="between" style="margin:0 4px 8px;gap:8px;flex-wrap:wrap"><p class="lbl" style="margin:0">Contoh isinya</p><span class="cap">${rng || `${pick.length} dari ${rows.length} baris`}</span></div><div class="p5-prs p12-prs">${prev}</div></div>`
    + `<div class="p5-sum"><div><b class="num">${good.length}</b><span>transaksi baru${inN ? `, ${inN} masuk` : ''}</span></div><div><b class="num">${dup}</b><span>dobel, dilewat</span></div><div><b class="num">${sk + bad}</b><span>${sk ? 'saldo &amp; pindah saldo' : 'nggak kebaca'}</span></div></div>`
    + (unk ? p12info(`${unk} baris kategorinya ditebak dari catatannya. Bisa diganti satu-satu nanti di Transaksi.`) : '')
    + (bank && inN ? p12info(`${inN} transfer masuk dicatat jadi pemasukan. Kalau ada yang sebenernya patungan balik dari temen, ganti kategorinya jadi Talangan balik.`, 'arrow-down-left') : '')
    + (sk && bank ? p12info('Tarik tunai sama top up e-wallet dianggap pindah saldo, jadi nggak diimpor biar nggak keitung dua kali.', 'arrow-left-right') : '')
    + (wUnk.length ? p12info(`Dompet ${wUnk.map(esc).join(', ')} belum ada, masuk ke ${esc(W(I.wallet)?.name || S.wallets[0].name)}.`) : '')
    + p12info('Saldo dompet nggak berubah, karena saldo sekarang udah kamu isi sendiri. Yang masuk cuma riwayatnya.', 'wallet')
    + btn(need ? 'Pilih kolom tanggal sama nominal dulu' : go, 'p', { act: 'p12imp', icon: 'import', disabled: need || !good.length, data: { ctx } });
}
function p12done() {
  const d = IMP5.done, P = P12_SRC[d.src], R = p12runway(), B = p12banding();
  const chip = (i, l, v) => `<a class="p12-dn" href="#beranda">${ic(i, 16, 2.2)}<span><span class="cap">${l}</span><b>${v}</b></span></a>`;
  return `<div class="p5-ok-box">${stile('circle-check', '#2B8A3E', 44)}<div style="flex:1;min-width:0"><b style="font-size:17px">${d.n} transaksi${P ? ` dari ${esc(P.n)}` : ''} masuk</b><p class="cap">${d.from ? `Sejak ${dm(d.from)} ${new Date(d.from).getFullYear()}. ` : ''}${d.dup ? `${d.dup} yang dobel dilewat. ` : ''}${d.skip ? `${d.skip} baris saldo atau pindah saldo dilewat. ` : ''}${d.bad ? `${d.bad} baris nggak kebaca. ` : ''}Saldo dompet nggak berubah.</p></div></div>`
    + `<div class="p12-dns">${R ? chip('hourglass', 'Saldo cukup', R.label) : ''}${B.has ? chip(B.d >= 0 ? 'trending-down' : 'trending-up', 'Dibanding bulan lalu', p12hemat(B)) : ''}</div>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap">${btn('Liat di Transaksi', 'p sm', { href: '#transaksi' })}${btn('Impor file lain', 's sm', { act: 'p5impX' })}</div>`;
}
// isi kartu Impor di halaman Impor & ekspor (PAGES.data manggil ini)
function p12imp(ctx = 'data') {
  if (IMP5 && IMP5.done) return p12done();
  if (IMP5 && IMP5.x && IMP5.ctx === ctx) return p12impView(ctx);
  if (IMP5 && !IMP5.x && ctx === 'data') return p5impView(); // dari kode lama (ACT.p5demo)
  return p12pick(ctx);
}

ACT.p12file = (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  const ctx = el.dataset.ctx || 'data', src = el.dataset.src || 'csv';
  const fail = () => toast('File Excel-nya belum kebaca. Coba simpen ulang sebagai CSV (File, Simpan sebagai, CSV)', null, 'circle-alert');
  if (/\.(xls|numbers|ods)$/i.test(f.name)) { toast('Format ini belum kebaca. Buka di Excel atau Google Sheets, lalu simpen ulang sebagai .xlsx atau CSV ya', null, 'circle-alert'); el.value = ''; return; }
  if (/\.xlsx$/i.test(f.name)) f.arrayBuffer().then(p12xlsx).then((rows) => { if (p12load(rows, f.name, src, ctx)) rerender(); else el.value = ''; }).catch(fail);
  else if (/\.(csv|tsv|txt)$/i.test(f.name)) { const r = new FileReader(); r.onload = () => { if (p12load(p5csv(r.result), f.name, src, ctx)) rerender(); }; r.readAsText(f); }
  else toast('Pilih file CSV atau Excel (.xlsx) ya', null, 'circle-alert');
  el.value = '';
};
ACT.p12demo = (el) => { if (p12demoLoad(el.dataset.src || 'ml', el.dataset.ctx || 'data')) return 'render'; };
ACT.p12map = (el) => { if (!IMP5 || !IMP5.x) return; const f = el.dataset.k.slice(4); IMP5.map[f] = +el.value; if (f === 'nominal' && +el.value >= 0) { IMP5.map.debit = -1; IMP5.map.kredit = -1; } return 'render'; };
ACT.p12w = (el) => { if (IMP5) IMP5.wallet = el.value; return 'render'; };
ACT.p12x = () => { IMP5 = null; return 'render'; };
ACT.p12imp = (el) => {
  const ctx = (el && el.dataset && el.dataset.ctx) || 'data';
  if (ctx === 'mulai') {
    obCollect(); const nm = OB.name; S = obBuild(); const r = p12doImport(); save(); onbReset(); IMP5 = null;
    go('beranda'); toast(`Siap${nm ? ', ' + esc(nm) : ''}. ${r ? r.n + ' transaksi lama masuk, ' : ''}saldo tetap sama kayak yang kamu isi`, null, 'sparkles');
    return;
  }
  const r = p12doImport(); if (!r) return;
  save(); IMP5 = { done: r, ctx };
  toast(`${r.n} transaksi masuk`, () => { p5impDel(r.id); IMP5 = null; }); return 'render';
};

// tombol lama di pages5.js (Coba pakai file contoh, Impor) ikut jalur baru
{ const imp0 = ACT.p5imp;
  ACT.p5demo = () => { const s = val('imp.src', 'gmg'); return p12demoLoad(P12_SRC[s] ? s : s === 'lain' ? 'csv' : 'gmg', 'data') ? 'render' : undefined; };
  ACT.p5imp = (el) => (IMP5 && IMP5.x ? ACT.p12imp(el) : imp0(el)); }

// ---------- Mulai: langkah opsional pindahan (#mulai-pindahan), abis jatah pertama ----------
function obPindahan() {
  const I = IMP5 && IMP5.x && IMP5.ctx === 'mulai' ? IMP5 : null;
  const top = `<div class="onb-top"><a class="back" href="#mulai-7">${ic('chevron-left', 18, 2.4)}Kembali</a><span class="cap">Opsional</span></div>`;
  const body = p12withOB('mulai', () => (I ? p12impView('mulai') : p12pick('mulai')));
  const zero = I ? '' : `<div class="p12-zero">${btn('Mulai dari nol aja', 's', { act: 'obDone', icon: 'arrow-right' })}<p class="cap">Riwayat lama bisa diimpor kapan aja dari Akun, Privasi &amp; data.</p></div>`;
  return `<div class="ob-card">${top}<div class="onb-body"><div><h1 class="h1">Pindahan dari aplikasi lain?</h1><p class="sub" style="margin-top:4px">Bawa riwayat lamamu, biar rata-rata jajan sama perbandingan bulan lalu langsung kebaca. Saldo yang barusan kamu isi tetap.</p></div>`
    + `<div class="p12-ob">${body}</div>${zero}</div></div>`;
}
// kartu ajakan di langkah 7 (sebelum tombol Masuk ke Beranda)
function obPindahCard() {
  return `<a class="p12-obc" href="#mulai-pindahan">${stile('import', '#0F8BA0', 40)}<span style="flex:1;min-width:0"><b>Pindahan dari aplikasi lain?</b><span class="cap">Bawa riwayat dari Money Lover, Cashew, Excel, atau mutasi bank. Boleh dilewat.</span></span>${ic('chevron-right', 18, 2.2, ' style="color:var(--ink-3);flex:none"')}</a>`;
}

// =====================================================================
// PRIVASI & DATA: jalan masuk impor + Backup ke Google Drive (fase 2: login Google belum ada)
// =====================================================================
const P12_GDRIVE = '<svg viewBox="0 0 87.3 78" width="100%" height="100%" aria-hidden="true"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></svg>';
const p12drive = (s = 40) => `<span class="p12-gd" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px"><span style="width:${Math.round(s * .56)}px;height:${Math.round(s * .5)}px">${P12_GDRIVE}</span></span>`;
const p12nextSun = () => { const d = addD(today(), (7 - today().getDay()) % 7 || 7); return d; };
function backupCard(cls = 'c12') {
  p12init();
  const B = S.backup, on = !!B.on;
  const last = B.last ? `${relDay(B.last)}, 02.00${B.size ? ' · ' + esc(B.size) : ''}` : on ? 'Nunggu sambungan ke Google' : 'Belum pernah';
  const st = `<div class="p12-bks"><div><span class="cap">Backup terakhir</span><b>${last}</b></div><div><span class="cap">Berikutnya</span><b>${on ? `${HARI[p12nextSun().getDay()]}, ${dm(p12nextSun())}` : 'Saklarnya mati'}</b></div></div>`;
  const steps = [['smartphone', 'Masuk ke akunmu di perangkat baru'], ['shield-check', 'Buka Akun, Privasi & data'], ['rotate-ccw', 'Pilih Pulihin dari Drive, semua kebalik']];
  const left = `<div class="p12-bkc">${lst(row5('calendar-check', '#2684fc', 'Backup otomatis tiap minggu', on ? 'Tiap Minggu dini hari, ke folder Gaboncosplis di Drive-mu' : 'Mati. Nyalain kapan aja', sw(on, 'p12bk', 'Backup otomatis tiap minggu')))}${st}`
    + `<div class="p12-bkb">${btn('Backup sekarang', 's sm', { act: 'p12bkNow', icon: 'cloud-upload', is: 16 })}</div></div>`;
  const right = `<div class="p12-bkc p12-rest"><p class="lbl" style="margin:0">Pulihin di perangkat baru</p><ol class="p12-steps">${steps.map(([i, t], k) => `<li><span class="p12-sn">${k + 1}</span>${ic(i, 15, 2)}<span>${t}</span></li>`).join('')}</ol>`
    + `<div class="p12-bkb">${btn('Pulihin dari Drive', 's sm', { act: 'p12bkNow', icon: 'rotate-ccw', is: 16 })}</div></div>`;
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${p12drive(44)}<div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:17px">Backup ke Google Drive</b>${badge('Gratis', 'ok')}${p12soon()}</div><p class="cap" style="margin-top:2px">Tiap minggu datamu dibackup otomatis ke Google Drive punyamu sendiri. Ganti HP tinggal pulihin.</p></div></div>`
    + `<div class="p12-bkg">${left}${right}</div>`
    + p12info('Sambungan ke Google lagi disiapin. Gaboncosplis cuma bisa liat file backup buatannya sendiri di Drive-mu. Sementara, pakai Unduh semua data buat cadangan.', 'info'), `${cls} p12-bk`);
}
function pindahCard(cls = 'c12') {
  const n = S.imports ? S.imports.length : 0;
  return card(`<div class="p12-pc">${stile('import', '#0F8BA0', 40)}<div class="p12-pct"><b style="font-size:17px">Pindahan dari aplikasi lain</b><p class="cap" style="margin-top:2px">Bawa riwayat dari aplikasi pencatat lain, Excel, atau mutasi bank. Saldo dompet nggak berubah. ${n ? `Udah ${n} kali impor.` : ''}</p></div>`
    + `<div class="p12-pl">${['mm', 'ml', 'cashew', 'xlsx', 'bca', 'mandiri'].map((id) => p12lead(id, 32)).join('')}<span class="p12-more">+6</span></div>${btn('Mulai impor', 'p sm', { href: '#data', icon: 'arrow-right', is: 16, style: 'flex:none' })}</div>`, `${cls} p12-pcd`);
}
ACT.p12bk = (el) => {
  p12init(); S.backup.on = el.checked; save();
  toast(el.checked ? 'Backup mingguan dinyalain. Yang pertama jalan begitu sambungan ke Google siap' : 'Backup mingguan dimatiin', null, 'calendar-check');
  return 'render';
};
ACT.p12bkNow = () => toast('Sambungan ke Google Drive nyusul. Sementara, Unduh semua data (JSON) buat cadangan', null, 'info');

// baris di Akun
function p12akunRows() {
  p12init();
  return row5('import', '#0F8BA0', 'Pindahan dari aplikasi lain', 'Money Lover, Cashew, Excel, mutasi bank', chev5(), '#data')
    + row5('cloud-upload', '#2684fc', 'Backup ke Google Drive', `${S.backup.on ? 'Nyala, tiap minggu' : 'Mati'} · nyusul`, chev5(), '#privasi-data');
}
function p12akunTanya() {
  p12init();
  const pro = isPro(), on = pro && S.ai.on;
  const t = `Tanya pakai AI${pro ? '' : ' ' + proBadge()}`;
  const sub = !pro ? 'Mati dari awal. Tanya soal uangmu, dijawab pakai angka' : on ? 'Nyala. <a class="brand" href="#tanya" style="font-weight:600">Buka Tanya</a>' : 'Mati dari awal. Nyalain kalau mau';
  return grp5('Tanya', lst(pro ? row5('message-circle-question', 'var(--brand)', t, sub, sw(on, 'p12ai', 'Tanya pakai AI')) : row5('message-circle-question', 'var(--brand)', t, sub, chev5(), '#tanya'))
    + `<p class="cap" style="padding:0 0 14px">Yang dipakai cuma ringkasan angka, bukan catatan per transaksi. <a class="brand" href="#tanya" style="font-weight:600">Liat rinciannya</a></p>`);
}

// =====================================================================
// TANYA (Pro). Fase 2: tanya bebas pakai AI (butuh server). Fase 1: AI belum ada, jadi pertanyaan dicocokin ke
// beberapa jenis yang bisa dihitung langsung di browser dari data di S (jatah, sampai gajian, kategori, bulan lalu, cicilan).
// Nggak ada yang dikirim ke mana-mana.
// =====================================================================
const P12_Q = [
  { id: 'cukup', t: 'Cukup sampai gajian?', tv: 'Cukup sampai akhir bulan?' },
  { id: 'boros', t: 'Paling boros di mana bulan ini?' },
  { id: 'cicil', t: 'Kalau beli kamera 4,8jt dicicil 12 bulan, jatahku jadi berapa?' },
  { id: 'banding', t: 'Lebih hemat dari bulan lalu?' },
  { id: 'saldo', t: 'Saldoku cukup berapa lama?' },
];
const p12qText = (q) => (isVar() && q.tv ? q.tv : q.t);
function p12intent(q) {
  const s = ' ' + q.toLowerCase() + ' ';
  if (/cicil|nyicil|kredit|paylater/.test(s)) return 'cicil';
  if (/berapa (lama|bulan)|saldo(ku)? cukup|kalau (resign|nggak gajian|di-?phk)|bertahan/.test(s)) return 'saldo';
  if (/bulan lalu|hemat|dibanding/.test(s)) return 'banding';
  if (/boros|paling banyak|kategori|ke ?mana aja|habis buat/.test(s)) return 'boros';
  if (/cukup|habis kapan|sampai gajian|sampai akhir bulan|aman/.test(s)) return 'cukup';
  return null;
}
const p12end = () => (isVar() ? `akhir bulan (${dm(addD(period().next, -1))})` : `gajian ${dm(period().next)}`);
function p12answer(q) {
  const id = p12intent(q), J = jatah(), p = J.p, T = today();
  const A = { q, t: iso(new Date()), id, big: '', lines: [], asumsi: '', src: [], link: null };
  if (id === 'cukup') {
    let raw, avg, n14 = 14;
    if (typeof sgData === 'function') { const D = sgData(); raw = D.raw; avg = D.avg; }
    else { raw = J.total + J.spentToday - J.locked - J.reserved - J.fun; avg = Math.max(500, Math.round(txIn(addD(T, -n14), T).filter(isSpend).reduce((a, x) => a + own(x), 0) / n14 / 500) * 500); }
    const need = avg * p.left, n = raw > 0 ? Math.floor(raw / avg) : 0, out = addD(T, n);
    if (raw <= 0) { A.big = `Uang bebasmu udah lewat ${rb(-raw)}`; A.lines.push(`Kewajiban sama target sampai ${p12end()} lebih gede dari saldo sekarang.`, 'Coba geser target bulan ini, atau tunda yang belum jatuh tempo.'); }
    else if (need <= raw) { A.big = `Cukup, sisa sekitar ${rb(raw - need)} pas ${p12end()}`; A.lines.push(`Uang bebasmu ${rb(raw)} buat ${p.left} hari. Rata-rata jajanmu ${rb(avg)} sehari, jadi kepake sekitar ${rb(need)}.`); }
    else { A.big = `Belum cukup: habis sekitar ${dm(out)}`; A.lines.push(`Itu ${diffD(p.next, out)} hari sebelum ${isVar() ? 'ganti bulan' : 'gajian'}. Uang bebasmu ${rb(raw)}, rata-rata jajanmu ${rb(avg)} sehari.`, `Biar cukup, jajan paling banyak ${rb(J.daily)} sehari. Itu jatah harianmu.`); }
    A.lines.push(`Kewajiban ${rb(J.locked)} sampai ${p12end()} udah dikunci duluan.`);
    A.asumsi = `jajan tetap kayak rata-rata 14 hari terakhir, nggak ada uang masuk sebelum ${p12end()}, kewajiban dibayar sesuai jadwal.`;
    A.src = ['Jatah harian', 'Sampai gajian', 'Kewajiban']; A.link = ['Liat perkiraan per hari', '#sampai'];
  } else if (id === 'boros') {
    const B = p12banding(), top = Object.entries(B.c1).sort((a, b) => b[1] - a[1]), tot = B.cur;
    if (!top.length) { A.big = 'Belum ada pengeluaran periode ini'; A.lines.push('Begitu ada catatan, ketauan ke mana aja uangmu.'); }
    else {
      A.big = `Paling banyak di ${p12catN(top[0][0])}: ${rb(top[0][1])}`;
      A.lines.push(`Itu ${Math.round(top[0][1] / Math.max(1, tot) * 100)}% dari ${rb(tot)} yang kepake buat jajan &amp; kebutuhan sejak ${dm(p.start)}.`);
      if (top[1]) A.lines.push(`Abis itu ${p12catN(top[1][0])} ${rb(top[1][1])}${top[2] ? ` sama ${p12catN(top[2][0])} ${rb(top[2][1])}` : ''}.`);
      if (B.up && B.has) A.lines.push(`Dibanding bulan lalu di tanggal yang sama, ${p12catN(B.up[0])} paling naik: +${rb(B.up[1])}.`);
    }
    A.asumsi = `periode ${dm(p.start)} sampai hari ini, patungan dihitung bagianmu aja, kewajiban sama cicilan nggak ikut.`;
    A.src = ['Kategori', 'Bulan lalu']; A.link = ['Buka Laporan', '#laporan'];
  } else if (id === 'cicil') {
    const tm = q.match(/(\d+)\s*(bulan|bln|kali|x)\b/i), ten = tm ? Math.max(1, Math.min(60, +tm[1])) : 12;
    const pa = parseAmount(' ' + q.replace(tm ? tm[0] : '', ' ').toLowerCase() + ' '), price = pa ? pa.v : 0;
    const item = ((q.match(/beli\s+([a-z ]+?)(?=\s*(rp|\d|seharga|harga|dicicil|cicil|,|\?|$))/i) || [])[1] || 'barangnya').trim();
    if (!price) { A.big = 'Harganya berapa?'; A.lines.push('Sebutin harga sama lama cicilannya, misal: kalau beli HP 3jt dicicil 6 bulan, jatahku jadi berapa?'); A.src = ['Jatah harian']; }
    else {
      const mon = Math.ceil(price / ten / 1000) * 1000, drop = Math.round(mon / Math.max(28, p.len) / 500) * 500, nd = Math.max(0, J.daily - drop);
      const avg = typeof sgData === 'function' ? sgData().avg : 0;
      const kw = S.bills.filter((b) => !b.done && !b.stmt).reduce((a, b) => a + (b.amt || 0), 0);
      A.big = `Jatah harian turun sekitar ${rb(drop)}, jadi ${rb(nd)}`;
      A.lines.push(`Cicilan ${esc(item)} ${rb(mon)} sebulan selama ${ten} bulan, dikunci tiap bulan kayak kewajiban lain. Lunas ${myLong(addM(T, ten))}.`);
      A.lines.push(`Kewajiban bulananmu jadi sekitar ${rb(kw + mon)}.`);
      if (avg && avg > nd) A.lines.push(`Rata-rata jajanmu ${rb(avg)} sehari, jadi bakal lebih sering lewat jatah kalau kebiasaannya sama.`);
      A.asumsi = `${rb(price)} dibagi rata ${ten} bulan tanpa bunga sama biaya admin, mulai bulan depan, pemasukan sama kewajiban lain tetap. Kalau ada bunga, cicilannya lebih gede.`;
      A.src = ['Jatah harian', 'Kewajiban']; A.link = ['Hitung lengkap di Cek dulu', '#cek-barang'];
    }
  } else if (id === 'banding') {
    const B = p12banding();
    if (!B.has) { A.big = 'Belum ada catatan bulan lalu'; A.lines.push('Perbandingannya kebaca bulan depan, atau impor riwayat lama dari aplikasi lain.'); A.link = ['Impor riwayat', '#data']; }
    else {
      A.big = `${p12hemat(B)} dibanding bulan lalu`;
      A.lines.push(`Sampai hari ke-${B.day} periode ini kepake ${rb(B.cur)}. Bulan lalu di hari yang sama ${rb(B.prev)}.`);
      if (B.d >= 1000 && B.down) A.lines.push(`Paling turun: ${p12catN(B.down[0])}, ${rb(-B.down[1])} lebih dikit.`);
      if (B.d < 1000 && B.up) A.lines.push(`Paling naik: ${p12catN(B.up[0])}, +${rb(B.up[1])}.`);
    }
    A.asumsi = 'yang dibandingin jajan &amp; kebutuhan aja (bagianmu di patungan), kewajiban sama pemasukan nggak ikut.';
    A.src = ['Kategori', 'Bulan lalu'];
  } else if (id === 'saldo') {
    const R = p12runway();
    if (!R) { A.big = 'Belum kebaca'; A.lines.push('Butuh riwayat sebulan buat ngitung rata-rata uang keluar.'); A.link = ['Impor riwayat', '#data']; }
    else {
      A.big = `Saldo bebasmu cukup ${R.label}`;
      A.lines.push(`Saldo bebas ${rb(R.bebas)}, rata-rata keluar ${rb(R.avg)} sebulan, termasuk kewajiban.`);
      const tg = S.targets.reduce((a, t) => a + (t.saved || 0), 0);
      if (tg) A.lines.push(`Uang di target ${rb(tg)} nggak ikut dihitung. Kalau dipakai juga, cukup sekitar ${p12f1((R.bebas + tg) / R.avg)} bulan.`);
    }
    A.asumsi = 'nggak ada uang masuk sama sekali, keluarnya kayak rata-rata 3 bulan terakhir, kantong simpanan nggak dipakai.';
    A.src = ['Saldo dompet', 'Ringkasan bulanan'];
  } else {
    A.big = 'Yang ini belum bisa kejawab';
    A.lines.push('Versi sekarang baru bisa jawab soal: cukup sampai gajian, paling boros di mana, cicilan, dibanding bulan lalu, sama saldo cukup berapa lama.', 'Tanya bebas pakai AI nyusul.');
  }
  return A;
}
function p12ansCard(A, o = {}) {
  const src = A.src.length ? `<div class="p12-srcl">${A.src.map((s) => `<span>${ic('database', 12, 2.2)}${s}</span>`).join('')}</div>` : '';
  return `<article class="card p12-a${o.cls ? ' ' + o.cls : ''}"><div class="p12-ah">${stile('sparkles', 'var(--brand)', 28)}<span class="cap">${o.lbl || `Dihitung dari catatanmu · ${hm(A.t)}`}</span></div>`
    + `<p class="p12-ab">${A.big}</p>${A.lines.length ? `<ul class="p12-al">${A.lines.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}`
    + (A.asumsi ? `<p class="p12-as"><b>Asumsinya:</b> ${A.asumsi}</p>` : '')
    + (src || A.link ? `<div class="p12-af">${src}${A.link ? `<a class="brand p12-al2" href="${A.link[1]}">${A.link[0]}${ic('arrow-right', 14, 2.2)}</a>` : ''}</div>` : '') + '</article>';
}
function p12qa(A) {
  return `<div class="p12-qa"><div class="p12-q"><p>${esc(A.q)}</p><span class="p5-av" style="width:30px;height:30px;font-size:13px">${esc(S.user.name[0] || '?')}</span></div>${p12ansCard(A)}</div>`;
}
function p12hero(inner) {
  return `<section class="p12-hero" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 190)}${orn.rings('right:-70px;top:-64px', 200)}${orn.spark('right:74px;top:22px', 12, 'var(--blush,#eac6b8)')}${orn.spark('right:32px;top:78px', 8, '#faf6ed', .8)}<div class="p12-hero-in">${inner}</div></section>`;
}
function p12dipakai() {
  const yes = [['wallet', 'Saldo per dompet sama jatah harian'], ['chart-pie', 'Total per kategori, bukan per transaksi'], ['calendar-clock', 'Kewajiban, cicilan, sama target'], ['history', 'Ringkasan bulan-bulan lalu']];
  const no = [['user-round', 'Nama, email, nomor HP'], ['pencil-line', 'Catatan per transaksi: nama tempat, nama temen'], ['landmark', 'Nomor rekening sama isi file impor']];
  const li2 = (i, t, ok) => `<li>${ic(ok ? 'check' : 'x', 15, 2.6, ` style="color:${ok ? 'var(--positive)' : 'var(--ink-3)'};flex:none"`)}${ic(i, 15, 2, ' style="flex:none;color:var(--ink-2)"')}<span>${t}</span></li>`;
  return card(ct('Yang dipakai buat jawab') + `<ul class="p12-yn">${yes.map(([i, t]) => li2(i, t, true)).join('')}</ul><p class="lbl" style="margin:2px 0 0">Yang nggak pernah dipakai</p><ul class="p12-yn">${no.map(([i, t]) => li2(i, t, false)).join('')}</ul>`
    + p12info('Sekarang semuanya dihitung di browser ini, belum ada yang dikirim ke mana-mana. Pas tanya bebas pakai AI nyusul, yang dikirim cuma ringkasan angka di atas.', 'shield-check'), 'p12-dp');
}
function p12chips(dis) {
  return `<div class="p12-chips">${P12_Q.slice(0, 3).map((x) => `<button type="button" class="p12-chip" data-act="p12ask" data-q="${esc(p12qText(x))}"${dis ? ' disabled' : ''} style="${GLASS}">${esc(p12qText(x))}</button>`).join('')}</div>`;
}
PAGES.tanya = () => {
  p12init();
  const pro = isPro(), on = pro && S.ai.on, J = jatah();
  const H = head('Tanya', 'Dijawab dari catatanmu sendiri, lengkap sama asumsinya', '', ['Beranda', '#beranda']);
  const gl = (v, l) => `<div class="p12-gs" style="${GLASS}"><b class="num">${v}</b><span>${l}</span></div>`;
  const stats = `<div class="p12-g3">${gl(nf.format(S.tx.length), 'catatan')}${gl(rb(J.daily), 'jatah harian')}${gl(`${J.p.left} hari`, isVar() ? 'lagi ganti bulan' : 'lagi gajian')}</div>`;
  if (!on) {
    // mati (Pro) atau Gratis: penjelasan dulu, saklarnya mati dari awal
    const sw0 = pro ? `<label class="p12-hsw" style="${GLASS}"><span style="flex:1;min-width:0"><b>Tanya pakai AI</b><small>Mati dari awal. Nyalain kalau mau</small></span>${sw(false, 'p12ai', 'Tanya pakai AI')}</label>` : '';
    const hero = p12hero(`<div class="row" style="gap:8px">${pro ? '' : '<span class="badge pro">Pro</span>'}<span class="p12-hl">Tanya</span></div><p class="p12-hbig">Tanya soal uangmu, dijawab pakai angka</p>`
      + `<p class="p12-hs">Jawabannya selalu nyebut angka dari catatanmu, plus asumsinya, biar bisa kamu cek sendiri.</p>${p12chips(true)}${stats}${sw0}`);
    const ex = p12ansCard(p12answer(p12qText(P12_Q[0])), { lbl: `Contoh jawaban dari catatanmu: ${esc(p12qText(P12_Q[0]))}`, cls: 'p12-ex' });
    const pc = pro ? '' : proCard('Tanya ada di Pro', 'Tanya soal cukup sampai gajian, kategori paling boros, atau cicilan. Jawabannya pakai angka dari catatanmu.', { icon: 'message-circle-question' });
    const soon = `<div class="p12-soonbox">${ic('clock', 16, 2.2)}<p><b>Tanya bebas pakai AI nyusul.</b> Sekarang yang bisa dijawab: cukup sampai gajian, paling boros di mana, cicilan, dibanding bulan lalu, sama saldo cukup berapa lama.</p></div>`;
    return H + `<div class="p12-2c"><div class="p12-col">${hero}${ex}${pc}</div><div class="p12-col">${p12dipakai()}${soon}</div></div>`;
  }
  // nyala (Pro): tanya-jawab
  const input = `<div class="p12-ask-in"><label class="inp f p12-inp">${ic('message-circle-question', 18, 2, ' style="color:var(--ink-3)"')}<input class="fi" data-in="ty.q" data-enter="p12ask" value="${esc(val('ty.q'))}" placeholder="Tulis pertanyaanmu, misal: cukup sampai gajian?" aria-label="Pertanyaan" autocomplete="off" maxlength="140"></label>${btn('Tanya', 'p', { act: 'p12ask', icon: 'send', is: 18, style: 'background:#fff;color:var(--brand-ink)' })}</div>`;
  const hero = p12hero(`<span class="p12-hl">Tanya</span><p class="p12-hbig">Mau tanya apa soal uangmu?</p>${input}${p12chips(false)}${stats}`);
  const log = S.ai.log;
  const thread = log.length ? log.map(p12qa).join('') : `<div class="empty p12-empty">${ic('message-circle-question', 18, 2)}Pilih salah satu pertanyaan di atas, atau ketik sendiri. Jawabannya muncul di sini.</div>`;
  const ctl = card(`<div class="row" style="gap:12px">${stile('message-circle-question', 'var(--brand)', 36)}<div style="flex:1;min-width:0"><b>Tanya pakai AI</b><p class="cap">Nyala. Matiin kapan aja dari sini atau dari Akun.</p></div>${sw(true, 'p12ai', 'Tanya pakai AI')}</div>`
    + `<div class="between" style="gap:8px;flex-wrap:wrap"><span class="cap">${log.length ? `${log.length} pertanyaan, kesimpen di browser ini aja` : 'Riwayat tanya kesimpen di browser ini aja'}</span>${log.length ? btn('Hapus riwayat', 's sm', { act: 'p12clr', icon: 'trash-2', is: 15 }) : ''}</div>`);
  const soon = `<div class="p12-soonbox">${ic('clock', 16, 2.2)}<p><b>Tanya bebas pakai AI nyusul.</b> Sekarang pertanyaanmu dicocokin ke 5 jenis yang bisa dihitung langsung dari catatanmu.</p></div>`;
  return H + `<div class="p12-2c"><div class="p12-col">${hero}<div class="p12-thread">${thread}</div></div><div class="p12-col">${ctl}${p12dipakai()}${soon}</div></div>`;
};
ACT.p12ai = (el) => {
  p12init();
  if (!isPro()) { el.checked = false; go('tanya'); return; }
  S.ai.on = el.checked; save();
  toast(el.checked ? 'Tanya dinyalain. Coba pilih salah satu pertanyaan' : 'Tanya dimatiin. Riwayatnya tetap di browser ini sampai kamu hapus', null, 'message-circle-question');
  return 'render';
};
function tanyaAsk(q) { p12init(); q = String(q || '').trim().slice(0, 140); if (!q) return null; const A = p12answer(q); S.ai.log.unshift(A); S.ai.log = S.ai.log.slice(0, 12); save(); return A; }
ACT.p12ask = (el) => {
  if (!isPro() || !S.ai || !S.ai.on) return;
  const q = el.dataset.q || val('ty.q', '');
  if (!String(q).trim()) { toast('Tulis dulu pertanyaannya ya', null, 'circle-alert'); return; }
  tanyaAsk(q); UI['ty.q'] = ''; const i = document.querySelector('[data-in="ty.q"]'); if (i) i.value = '';
  return 'render';
};
ACT.p12clr = () => { const old = S.ai.log.slice(); S.ai.log = []; save(); toast('Riwayat tanya dihapus', () => { S.ai.log = old; }, 'trash-2'); return 'render'; };

// =====================================================================
// DATA CONTOH: periode lalu Raka sama Sekar sempet ada belanja gede di awal periode, jadi Beranda contoh ada yang hemat, ada yang lebih boros
// =====================================================================
SAMPLE_HOOKS.push((s, who, { tx, T, P, per }) => {
  if (who !== 'raka' && who !== 'sekar') return;
  // hook ini jalan paling akhir (pages12.js dimuat terakhir), jadi nominalnya dihitung dari data contoh yang udah ada
  const ps = payOn(per.start.getFullYear(), per.start.getMonth() - 1, P), day = diffD(T, per.start) + 1;
  const sum = (a, b) => s.tx.filter((x) => { const t = new Date(x.t); return isSpend(x) && t >= a && t < b; }).reduce((n, x) => n + own(x), 0);
  const gap = sum(per.start, addD(T, 1)) - sum(ps, addD(ps, day)); // lebih dari 0: periode ini lebih boros
  const a = Math.max(250000, Math.ceil((gap + (who === 'raka' ? 180000 : 120000)) / 50000) * 50000);
  if (who === 'raka') tx(diffD(T, addD(ps, 5)), '19.30', 'hobi', 'Tiket konser', 'bca', a);
  else tx(diffD(T, addD(ps, 3)), '14.10', 'pribadi', 'Headphone kerja', 'bca', a);
});
