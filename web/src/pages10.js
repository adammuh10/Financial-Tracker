/* Gaboncosplis: tambahan fitur (helper D). Di Catat: scan struk (Pro), catat pakai suara (Pro),
   tempel notifikasi/SMS pembayaran (Gratis). Plus halaman Perlu dicek (#perlu-dicek) dan rute #bagikan.
   Hook di app.js: ctTools10 (tombol mic + kamera di kolom ketik), ctPane10 (panel di atas hasil / panel penuh),
   ctRow10 (keterangan per baris), ctFoot10 (tombol bawah), ctClose10 (beresin pas Catat ditutup).
   Hook di core.js parseLine: notifRows (teks notifikasi) lalu spokenText (angka yang diucapin). */
'use strict';

const P10 = { rec: null, fin: '', tmp: '', err: '', tok: 0, img: '', shared: '', added: 0 };
function p10init() { if (S && !Array.isArray(S.inbox)) S.inbox = []; }
const P10LBL = { gopay: 'GoPay', shopee: 'ShopeePay', ovo: 'OVO', dana: 'DANA', bca: 'BCA', mandiri: 'Mandiri', bri: 'BRI', bni: 'BNI', jago: 'Jago', seabank: 'SeaBank' };

// ==================== ANGKA YANG DIUCAPIN ====================
// "tiga puluh lima ribu" jadi 35rb, "satu koma lima juta" jadi 1,5jt, goceng jadi 5rb. Ketikan biasa (25rb, 1,5jt, 35.000) nggak disentuh.
const P10U = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
const P10SL = { seceng: 1e3, noceng: 2e3, goceng: 5e3, ceban: 1e4, goban: 5e4, gocap: 5e4, cepek: 1e5 };
const P10M = { ribu: 1e3, rebu: 1e3, juta: 1e6, miliar: 1e9, milyar: 1e9 };
const P10SE = { seribu: 1e3, sejuta: 1e6, semiliar: 1e9 };
const P10W = /(^|[^a-z])(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|rebu|sejuta|juta|setengah|miliar|milyar|seceng|noceng|goceng|ceban|goban|gocap|cepek)([^a-z]|$)/i;
function p10span(t, i) { // baca satu rangkaian kata angka mulai t[i]: { v, end, ok }
  const w = (k) => (t[k] || '').toLowerCase().replace(/[.,!?]+$/, '');
  if (P10SL[w(i)] != null) return { v: P10SL[w(i)], end: i + 1, ok: true };
  let total = 0, cur = 0, u = 0, last = '', prev = '', lastM = Infinity, big = false, j = i;
  const set = (x) => { prev = last; last = x; };
  for (; j < t.length; j++) {
    const x = w(j), nx = w(j + 1);
    if (x in P10U || (/^\d{1,3}$/.test(x) && /^(ratus|puluh|belas|ribu|rebu|juta|miliar|milyar)$/.test(nx))) {
      if (['u', 'belas', 'ten', 'half'].includes(last)) break;
      u = x in P10U ? P10U[x] : +x; cur += u; set('u'); continue;
    }
    if (x === 'belas') { if (last !== 'u' || u > 9) break; cur += 10; set('belas'); continue; }
    if (x === 'puluh') { if (last !== 'u' || u > 9) break; cur += u * 9; set('puluh'); big = true; continue; }
    if (x === 'ratus') { if (last !== 'u' || cur !== u) break; cur += u * 99; set('ratus'); big = true; continue; }
    if (x === 'sepuluh' || x === 'sebelas') { if (last && last !== 'ratus' && last !== 'm') break; cur += x === 'sepuluh' ? 10 : 11; set('ten'); continue; }
    if (x === 'seratus') { if ((last && last !== 'm') || cur) break; cur += 100; set('ratus'); big = true; continue; }
    if (x in P10SE) { const m = P10SE[x]; if (cur || m >= lastM) break; total += m; lastM = m; set('m'); big = true; continue; }
    if (x in P10M) { const m = P10M[x]; if (!cur || m >= lastM) break; total += cur * m; cur = 0; lastM = m; set('m'); big = true; continue; }
    if (x === 'setengah') {
      if (last === 'm' && !(nx in P10U)) { total += lastM / 2; set('half'); j++; break; }
      if ((last === '' || last === 'u') && nx in P10M) { cur += 0.5; set('half'); continue; }
      break;
    }
    if (x === 'koma' && cur && ['u', 'puluh', 'belas', 'ten'].includes(last)) {
      let k = j + 1, d = ''; while (w(k) in P10U) { d += P10U[w(k)]; k++; }
      if (d && w(k) in P10M) { cur += parseFloat('0.' + d); j = k - 1; set('u'); u = 10; continue; }
      break;
    }
    break;
  }
  let v = total + cur;
  if (last === 'u' && prev === 'm' && cur < 10 && lastM >= 1e3) v = total + cur * lastM / 10; // "sejuta dua" = 1,2jt, "dua ribu lima" = 2,5rb
  return { v, end: j, ok: j > i && v > 0 && (big || (v >= 10 && j - i >= 2)) };
}
const p10d = (x) => String(Math.round(x * 1000) / 1000).replace('.', ',');
const p10fmt = (v) => (v >= 1e6 ? p10d(v / 1e6) + 'jt' : v >= 1e3 ? p10d(v / 1e3) + 'rb' : String(Math.round(v)));
// "terus", "sama", "lalu" misahin catatan, tapi cuma kalau dua sisinya punya nominal ("patungan sama bima" tetap satu)
const P10J = /\s+(terus|trus|lalu|abis itu|habis itu|sama|sm|plus|ditambah)\s+/gi;
function p10join(s) {
  const p = s.split(P10J); if (p.length < 3) return s;
  const amt = (x) => !!parseAmount(' ' + String(x).toLowerCase() + ' ');
  const out = [p[0]];
  for (let k = 1; k < p.length; k += 2) { const L = out[out.length - 1], R = p[k + 1] || ''; if (amt(L) && amt(R)) out.push(R); else out[out.length - 1] = L + ' ' + p[k] + ' ' + R; }
  return out.join(', ');
}
function p10seg(seg) {
  let s = seg;
  const typed = /\d\s*(rb|ribu|k|jt|juta|m)\b/i.test(s) || /\d{4,}|\d{1,3}(?:\.\d{3})+/.test(s);
  if (!typed && P10W.test(s)) {
    const t = s.trim().split(/\s+/), out = [];
    for (let i = 0; i < t.length;) { const r = p10span(t, i); if (r.ok) { out.push(p10fmt(r.v)); i = r.end; } else { out.push(t[i]); i++; } }
    s = (seg.match(/^\s*/) || [''])[0] + out.join(' ');
  }
  s = s.replace(/(\d(?:rb|jt)?)\s+rupiah\b/gi, '$1');
  return p10join(s);
}
// dipanggil parseLine (core.js) sebelum teks dipisah koma
function spokenText(text) {
  text = String(text ?? '');
  if (!/[a-z]/i.test(text)) return text;
  return text.split(/([;\n]|,(?!\d))/).map((g, k) => (k % 2 ? g : p10seg(g))).join('');
}

// ==================== NOTIFIKASI / SMS PEMBAYARAN ====================
const P10APPS = [['gopay', /\bgo-?pay\b(?!\s?later)/i], ['shopee', /\bshopee\s?pay\b/i], ['ovo', /\bovo\b/i], ['dana', /\bDANA\b/],
  ['bca', /\b(?:m-?bca|mybca|klikbca|bca)\b/i], ['mandiri', /\b(?:livin|mandiri)\b/i], ['bri', /\b(?:brimo|bri)\b/i], ['bni', /\b(?:wondr|bni)\b/i],
  ['jago', /\bjago\b/i], ['seabank', /\bsea\s?bank\b/i]];
const P10RP = /(?:\brp\.?|\bidr)\s?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?!\d)/gi;
const P10RP1 = new RegExp(P10RP.source, 'i');
const P10NOTMAIN = /(saldo|sisa|limit|cashback|poin|point|koin|diskon|potongan|hemat|biaya|admin|fee)\b[^\d]{0,18}$/i;
const P10PAY = /(pembayaran|pembelian|transaksi|debit|didebet|qris|telah\s+(?:membayar|melakukan)|(?:kamu|anda)\s+(?:udah\s+|sudah\s+|telah\s+|berhasil\s+)?(?:bayar|membayar|transfer)|berhasil\s+(?:bayar|dibayar|membayar)|sebesar|transfer\s+(?:ke|rp|idr|berhasil))/i;
const P10HEAD = /(?:m-?bca|mybca|klikbca|bca\s*:|livin(?:'|\s+by\s+mandiri)?|mandiri\s*:|brimo|bri\s*:|bni\s*:|wondr|jago\s*:|sea\s?bank|go-?pay|ovo|shopee\s?pay|pembayaran\s+(?:berhasil|sukses)|transaksi\s+(?:berhasil|sukses|qris|debit)|(?:kamu|anda)\s+(?:udah\s+|sudah\s+|telah\s+|berhasil\s+)?(?:bayar|membayar))/gi;
const P10STOP = '(?=\\s+(?:pada|pd|tgl|tanggal|jam|pukul|pkl|berhasil|sukses|sebesar|senilai|seharga|via|pakai|pake|menggunakan|dengan|dgn|ref|saldo|sisa|telah|sudah|udah|total|dari|wib)\\b|\\s*[.!|,;:(¤]|\\s+\\d{1,2}[/:.-]\\d{1,2}|\\s+\\d{1,2}\\s+(?:jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)|\\s*$)';
const P10MR = new RegExp("(?:^|\\s)(?:ke|di|kepada|untuk|merchant|toko)\\s+(?!aplikasi\\b|app\\b|rekening\\b|akun\\b|nomor\\b|no\\b)([A-Za-z0-9&'][A-Za-z0-9&'.+\\- ]{0,40}?)" + P10STOP, 'gi');
const P10AC = new Set(['spbu', 'qris', 'kfc', 'mcd', 'atm', 'pln', 'bpjs', 'cgv', 'xxi', 'krl', 'mrt', 'lrt', 'pt', 'cv', 'rs', 'bca', 'bri', 'bni', 'ii', 'iii']);
const P10CX = [['transport', 'spbu pertamina shell grab gojek maxim'], ['belanja', 'telur tisu tissue lawson familymart circle'], ['jajan', 'mineral aqua'], ['rawat', 'watsons guardian sampo shampo shampoo sikat odol deodoran'],
  ['sehat', 'kimia farma century apotek plester'], ['makan', 'resto restoran rm gacoan solaria bakmi'], ['tagihan', 'prabayar']];
function p10rp(s) {
  s = String(s).trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Math.round(parseFloat(s.replace(/\./g, '').replace(',', '.')));
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) return Math.round(parseFloat(s.replace(/,/g, '')));
  return Math.round(parseFloat(s.replace(',', '.')));
}
function p10title(m) { // ALFAMART SETIABUDI jadi Alfamart Setiabudi, singkatan tetap kapital
  m = String(m || '').replace(/\s+/g, ' ').trim(); const L = m.replace(/[^A-Za-z]/g, '');
  if (!L || L !== L.toUpperCase()) return m;
  return m.split(' ').map((w) => (P10AC.has(w.toLowerCase()) ? w : w.charAt(0) + w.slice(1).toLowerCase())).join(' ');
}
function p10cat(name, block = '') {
  const s = ' ' + String(name || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const hit = (list) => (list.find(([, w]) => has(w, s)) || [])[0];
  return hit(P10CX) || hit(CAT_WORDS) || (/\btransfer\b/i.test(block) ? 'kirim' : 'jajan');
}
function p10wallet(app, block) {
  if (!app) return null;
  const list = S.wallets.filter((w) => w.brand === app), kartu = /kartu kredit|credit card|\bcc\b/i.test(block);
  const w = (kartu && list.find(isCardW)) || list.find((x) => !isCardW(x)) || list[0];
  return w ? w.id : null;
}
function p10when(b) {
  const T = new Date(), bare = b.replace(P10RP, ' ');
  let h = null, mi = 0, d = null;
  const t1 = bare.match(/(?:pukul|jam|pkl\.?)\s*([01]?\d|2[0-3])[:.]([0-5]\d)/i) || bare.match(/\b([01]?\d|2[0-3])[.:]([0-5]\d)\s*(?:wib|wita|wit)\b/i) || bare.match(/(?:^|[^\d/.:-])([01]?\d|2[0-3]):([0-5]\d)(?![\d/])/);
  if (t1) { h = +t1[1]; mi = +t1[2]; }
  const MO = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, agu: 7, agt: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11 };
  const d1 = bare.match(/(?:^|[^\d])(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?(?![\d:])/);
  const d2 = bare.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|mei|may|jun|jul|agu|agt|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?(?:\s+(\d{4}))?/i);
  if (d1 && +d1[1] >= 1 && +d1[1] <= 31 && +d1[2] >= 1 && +d1[2] <= 12) d = { D: +d1[1], M: +d1[2] - 1, Y: d1[3] ? (+d1[3] < 100 ? 2000 + +d1[3] : +d1[3]) : null };
  else if (d2) d = { D: +d2[1], M: MO[d2[2].toLowerCase().slice(0, 3)], Y: d2[3] ? +d2[3] : null };
  if (!d && h == null) return null;
  let x = today();
  if (d) { x = new Date(d.Y ?? T.getFullYear(), d.M, d.D); if (d.Y == null && x > T) x.setFullYear(x.getFullYear() - 1); }
  if (h != null) x.setHours(h, mi); else if (sameD(x, T)) return null; else x.setHours(12, 0);
  if (x > T) x = d ? new Date(T) : addD(x, -1); // jam lewat dari sekarang tanpa tanggal = kemarin
  return diffD(T, x) > 60 ? null : x;
}
function p10blocks(s) { // pisahin beberapa notifikasi yang ditempel sekaligus
  const amts = [...s.matchAll(P10RP)].map((m) => ({ i: m.index, main: !P10NOTMAIN.test(s.slice(Math.max(0, m.index - 30), m.index)) })).filter((a) => a.main);
  const heads = [...s.matchAll(P10HEAD), ...s.matchAll(/\bDANA\b/g)].map((m) => m.index).sort((a, b) => a - b);
  const cuts = [0]; let from = 0;
  heads.forEach((h) => { if (h > from && amts.some((a) => a.i >= from && a.i < h)) { cuts.push(h); from = h; } });
  const out = [];
  cuts.forEach((c, k) => {
    const end = cuts[k + 1] ?? s.length, b = s.slice(c, end).trim();
    if (!amts.some((a) => a.i >= c && a.i < end) && out.length) out[out.length - 1] += ' ' + b; else out.push(b);
  });
  return out;
}
function p10notif1(b) {
  if (!P10PAY.test(b)) return null;
  const am = [...b.matchAll(P10RP)].find((m) => !P10NOTMAIN.test(b.slice(Math.max(0, m.index - 30), m.index)));
  if (!am) return null;
  const a = p10rp(am[1]); if (!(a > 0)) return null;
  let app = null, pos = Infinity;
  P10APPS.forEach(([id, re]) => { const m = b.match(re); if (m && m.index < pos) { pos = m.index; app = id; } });
  const bare = b.replace(P10RP, ' ¤ '), first = bare.indexOf('¤');
  const ms = [...bare.matchAll(P10MR)].map((m) => ({ i: m.index, t: m[1].replace(/[.\s-]+$/, '').trim() })).filter((m) => m.t.length > 1 && !/^(sini|situ|atas)$/i.test(m.t));
  const pick = ms.find((m) => m.i > first) || ms[0];
  const merchant = pick ? p10title(pick.t) : '';
  const cat = p10cat(merchant, b);
  const wid = p10wallet(app, b), w = wid || S.lastWallet[cat] || (W('gopay') ? 'gopay' : S.wallets[0].id);
  const label = app ? P10LBL[app] : 'bank';
  return { src: merchant || 'Pembayaran ' + label, k: 'out', a, cat, w, to: null, n: merchant ? cap1(merchant) : 'Pembayaran ' + label, when: p10when(b), notif: { app, label, raw: b, wMiss: !!app && !wid } };
}
// dipanggil parseLine (core.js) paling awal: teks yang kebaca notifikasi pembayaran jadi baris Catat
function notifRows(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length < 12 || !P10RP1.test(s) || !P10PAY.test(s)) return null;
  const rows = p10blocks(s).map(p10notif1).filter(Boolean);
  return rows.length ? rows : null;
}
// teks yang ditempel ke kolom Catat: baris baru jadi spasi (kolomnya satu baris)
document.addEventListener('paste', (e) => {
  const el = e.target; if (!el || el.id !== 'ct-in' || !e.clipboardData) return;
  const t = e.clipboardData.getData('text'); if (!/\n/.test(t)) return;
  e.preventDefault();
  el.setRangeText(t.replace(/\s*\n+\s*/g, ' ').trim(), el.selectionStart, el.selectionEnd, 'end');
  el.dispatchEvent(new Event('input', { bubbles: true }));
});

// ==================== PERLU DICEK: data ====================
function p10item(r, src) {
  return { id: 'ib' + uid(), src, raw: r.notif ? r.notif.raw : r.src, t: iso(new Date()), a: r.a || 0, n: r.n || '', cat: r.cat || 'jajan', w: r.w,
    app: r.notif ? r.notif.app : null, when: r.when ? iso(r.when) : null, wMiss: !!(r.notif && r.notif.wMiss) };
}
function p10Inbox(text, src) { // tambah teks ke Perlu dicek, balikin item yang masuk
  p10init(); const raw = String(text || '').trim(); if (!raw) return [];
  let rows = notifRows(raw);
  if (!rows) { const r = parseLine(raw).filter((x) => x.a); rows = r.length ? r : [{ src: raw, a: 0, n: '', cat: 'jajan', w: null }]; }
  const add = rows.map((r) => p10item(r, src)).filter((it) => !S.inbox.some((x) => x.raw === it.raw && x.a === it.a));
  S.inbox.push(...add); save(); return add;
}
const p10whenOf = (it) => new Date(it.when || it.t);
function p10dup(it) { // pembayaran yang mirip udah kecatat (nominal sama, waktunya deket)
  if (!it.a) return null; const t = p10whenOf(it);
  return S.tx.find((x) => x.k === 'out' && x.a === it.a && Math.abs(new Date(x.t) - t) < 18 * 36e5) || null;
}
function p10tx(it) {
  const w = W(it.w) ? it.w : S.lastWallet[it.cat] && W(S.lastWallet[it.cat]) ? S.lastWallet[it.cat] : (W('gopay') ? 'gopay' : S.wallets[0].id);
  const x = addTx({ k: 'out', a: it.a, cat: it.cat, w, n: it.n || CAT[it.cat][0], t: iso(p10whenOf(it)) });
  S.lastWallet[it.cat] = w; return x;
}

// ==================== CATAT: tombol, panel, baris ====================
const P10SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
function ctTools10() {
  const pro = isPro(), t = CT.tool || {};
  const b = (act, icon, lbl, on) => `<button type="button" class="p10-tb${on ? ' on' : ''}" data-act="${act}" aria-label="${lbl}${pro ? '' : ', fitur Pro'}" title="${lbl}">${ic(icon, 19, 2)}${pro ? '' : '<i class="p10-pb" aria-hidden="true">Pro</i>'}</button>`;
  return `<span class="p10-tools">${b('p10Mic', 'mic', 'Catat pakai suara', t.k === 'suara')}${b('p10Cam', 'camera', 'Scan struk', t.k === 'scan')}</span>`;
}
function p10Set(tool, sel) { CT.tool = tool; paintCatat(sel); }
function ctPane10() {
  p10init();
  const t = CT.tool;
  if (t && ((t.k === 'scan' && t.st !== 'pro') || (t.k === 'suara' && t.st === 'dengar'))) return { full: true, html: `<div class="p10-pane">${t.k === 'scan' ? p10Scan1(t) : p10Dengar(t)}</div>` };
  return { full: false, html: live('p10t', p10Top, 'div', ' class="p10-top"') };
}
const p10x = (act = 'p10Off', lbl = 'Tutup') => `<button type="button" class="x p10-x" data-act="${act}" aria-label="${lbl}">${ic('x', 16, 2.2)}</button>`;
const p10note = (icon, col, title, sub, extra = '') => `<div class="p10-note">${itile(icon, col, 32)}<div style="flex:1;min-width:0"><b>${title}</b><p class="cap">${sub}</p>${extra}</div>${p10x()}</div>`;
function p10Top() {
  const t = CT.tool;
  if (t && t.st === 'pro') {
    const s = t.k === 'scan'
      ? proSlim('Scan struk', 'Foto struk, item sama totalnya langsung kebaca.', { icon: 'scan-line' })
      : proSlim('Catat pakai suara', 'Ngomong aja, langsung kecatat.', { icon: 'mic' });
    return `<div class="p10-pro p10-pro-s">${s}${p10x()}</div>`;
  }
  if (t && t.k === 'suara') {
    if (t.st === 'na') return p10note('mic-off', '#6B7280', 'Browser ini belum bisa dengerin', 'Pakai mic di keyboard HP aja, hasilnya tetap kebaca.');
    if (t.st === 'izin') return p10note('mic-off', '#E8590C', 'Mic-nya belum diizinin', 'Izinin mic di pengaturan browser, atau pakai mic keyboard HP.');
    if (t.st === 'sepi') return p10note('mic', 'var(--brand-mark)', 'Belum kedengeran apa-apa', 'Coba lagi, ngomongnya agak deket ke HP.', `<div style="margin-top:8px">${btn('Coba lagi', 's sm', { act: 'p10Mic', icon: 'mic', is: 16 })}</div>`);
    if (t.st === 'hasil' && CT.text.trim()) return `<div class="p10-vh">${stile('mic', '#257de0', 32)}<div style="flex:1;min-width:0"><b>Kebaca dari suaramu</b><p class="cap">Salah? Ubah teksnya di atas.</p></div>${btn('Ulangi', 's sm', { act: 'p10Mic', icon: 'rotate-ccw', is: 16 })}</div>`;
  }
  if (!CT.text.trim()) {
    const n = (S.inbox || []).length;
    return `<p class="cap p10-tip">${ic('clipboard-paste', 15, 2)}<span>Ada notifikasi pembayaran? Tempel di atas, langsung kebaca.${n ? ` <a class="brand" href="#perlu-dicek">${n} nunggu dicek</a>` : ''}</span></p>`;
  }
  const nr = ctRows().filter((r) => r.notif && r.a);
  if (!nr.length) return '';
  const apps = [...new Set(nr.map((r) => r.notif.app).filter(Boolean))];
  return `<div class="p10-nb"><span class="p10-lst">${apps.length ? apps.slice(0, 3).map((a) => logo(a, 30, 9)).join('') : itile('bell', '#0F8BA0', 30)}</span><div style="flex:1 1 220px;min-width:0"><b>Kebaca dari ${nr.length > 1 ? nr.length + ' notifikasi' : 'notifikasi ' + esc(nr[0].notif.label)}</b><p class="cap">Cek nominal, toko, sama dompetnya. Belum sempet? Simpen dulu, cek nanti.</p></div>${btn('Simpen ke Perlu dicek', 's sm', { act: 'p10Inb', icon: 'bell-dot', is: 16 })}</div>`;
}
// keterangan kecil di bawah baris hasil Catat (app.js ctRow)
function ctRow10(r, i) {
  if (!r.notif) return '';
  const o = CT.ov[i] || {}, miss = r.notif.wMiss && !o.w;
  return `<p class="cap p10-nh">${r.notif.app ? logo(r.notif.app, 18, 5) : ic('bell', 15, 2)}<span>Dibaca dari notifikasi ${esc(r.notif.label)}${miss ? `. Dompet ${esc(r.notif.label)} belum ada, jadi pakai ${esc(W(r.w)?.name || '')}, ganti kalau beda` : ''}</span></p>`;
}
// tombol bawah Catat selama panel struk/suara kebuka (app.js ctFoot)
function ctFoot10() {
  const t = CT.tool; if (!t || CT.form) return null;
  const keys = `<span class="cap row hide-s" style="gap:14px"><span class="row" style="gap:5px"><i class="kk">Esc</i>tutup</span></span>`;
  const right = (a, b) => `<span class="row" style="gap:8px;margin-left:auto">${a}${b}</span>`;
  if (t.k === 'suara' && t.st === 'dengar') return keys + right(btn('Batal', 's sm', { act: 'p10Back' }), btn('Selesai', 'p sm p10-stop', { act: 'p10Stop', icon: 'check', is: 16 }));
  const ek = `<span class="cap row hide-s" style="gap:14px"><span class="row" style="gap:5px"><i class="kk">Enter</i>catat</span><span class="row" style="gap:5px"><i class="kk">Esc</i>tutup</span></span>`;
  const gr = (off, sum, lbl) => ek + `<span class="gs-row">${btn('Batal', 's sm', { act: 'catatClose' })}${geser('catatSave', off ? lbl : 'Geser buat catat', off ? 0 : sum, off)}</span>`;
  if (t.k === 'suara' && t.st === 'hasil' && CT.text.trim()) { const ok = ctRows().filter((r) => r.a); return gr(!ok.length, ok.reduce((s, r) => s + r.a, 0), 'Nominalnya belum kebaca'); }
  if (t.k !== 'scan' || t.st === 'pro') return null;
  if (t.st === 'hasil') {
    const on = t.r.items.filter((x) => x.on), sum = on.reduce((s, x) => s + x.a, 0);
    return gr(!on.length, sum, 'Centang item dulu');
  }
  return keys + right(btn('Batal', 's sm', { act: 'catatClose' }), '<button type="button" class="btn p sm" disabled>Catat</button>');
}
function ctClose10() {
  if (P10.rec) { try { P10.rec.abort(); } catch (e) { /* udah berhenti */ } P10.rec = null; }
  P10.tok++; if (P10.img) { URL.revokeObjectURL(P10.img); P10.img = ''; }
  CT.tool = null;
}
// simpen scan struk / berhentiin suara / hapus dari Perlu dicek setelah kecatat
const p10Save0 = ACT.catatSave;
ACT.catatSave = (...a) => {
  const t = CT.tool;
  if (t && !CT.form && t.k === 'scan') { if (t.st === 'hasil') p10ScanSave(); return; }
  if (t && !CT.form && t.k === 'suara' && t.st === 'dengar') return ACT.p10Stop();
  const inb = CT.inb, it = inb && (S.inbox || []).find((x) => x.id === inb);
  const vo = t && !CT.form && t.k === 'suara' && t.st === 'hasil' ? ctRows().filter((r) => r.a) : null;
  const r = p10Save0(...a);
  if (vo && vo.length && !CT.open && TOAST && TOAST.undo) {
    const u = TOAST.undo, out = vo.filter((x) => x.k === 'out'), sum = (out.length ? out : vo).reduce((s, x) => s + x.a, 0);
    const nm = vo.map((x) => x.n || CAT[x.cat]?.[0] || '').filter(Boolean);
    rayain({ t: 'Kecatat dari suaramu!', a: sum, s: esc(nm.slice(0, 2).join(', ') + (nm.length > 2 ? ` +${nm.length - 2}` : '')), undo: u, k: 'k-jempol' });
  }
  if (it && !CT.open) {
    S.inbox = S.inbox.filter((x) => x.id !== inb); save();
    if (TOAST && TOAST.undo) { const u = TOAST.undo; TOAST.undo = () => { u(); S.inbox.push(it); }; }
    rerender();
  }
  return r;
};
// Enter di hasil struk = Catat (kolom ketiknya lagi nggak ada); tombol/link tetap jalan sendiri
document.addEventListener('keydown', (e) => {
  const t = CT.tool, el = e.target;
  if (e.key !== 'Enter' || !CT.open || CT.form || !t || t.k !== 'scan' || t.st !== 'hasil' || /^(BUTTON|A|TEXTAREA|INPUT)$/.test(el.tagName) || el.closest('label.p10-file')) return;
  e.preventDefault(); const g = document.querySelector('.ct-pop .gs:not(.off)'); if (g) gsGo(g); else ACT.catatSave();
});
ACT.p10Off = () => { CT.tool = null; paintCatat(); };
ACT.p10Back = () => { ctClose10(); paintCatat(); };
// ketik pas panel catatan suara/notif kebuka: panel ikut ilang kalau teksnya dikosongin
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'ct-in' && CT.tool && CT.tool.k === 'suara' && !CT.text.trim()) { CT.tool = null; refreshLive(); } });

// ==================== SCAN STRUK ====================
// MESIN BACA STRUK NYUSUL. Di sini belum bisa masang pembaca teks gambar (OCR) karena nggak ada akses CDN/server.
// Kontraknya: readStruk(file) -> Promise<{ toko, tanggal, items: [{ n, a }], total }>.
// Sementara ini SELALU balikin struk contoh di bawah (ditandai contoh: true, layar hasil nampilin catatan kecilnya)
// biar alur foto -> baca -> centang -> catat bisa dicoba ujung ke ujung. Ganti isi fungsi ini pas mesinnya udah ada.
function p10Sample() {
  const d = addD(today(), -1); d.setHours(19, 42);
  const items = [['Beras Pandan Wangi 5 kg', 78500], ['Minyak Goreng 2 L', 38900], ['Telur Ayam 10 butir', 27500], ['Sabun Cuci Piring', 14900], ['Sampo 340 ml', 32500], ['Kopi Susu Kaleng 2x', 15800], ['Roti Tawar Gandum', 18500], ['Plester Luka', 9900]];
  return { toko: 'Alfamidi Tebet Raya', tanggal: iso(d), items: items.map(([n, a]) => ({ n, a })), total: items.reduce((s, [, a]) => s + a, 0) };
}
function p10Sample2() { // struk pendek buat papan mockup (pecah ke beberapa kategori)
  const d = addD(today(), -1); d.setHours(20, 15);
  const items = [['Sunscreen SPF 50', 89000], ['Vitamin C 500 mg', 45500], ['Tisu Basah 50 lembar', 18900], ['Air Mineral 1,5 L', 7500]];
  return { toko: 'Guardian Kota Kasablanka', tanggal: iso(d), items: items.map(([n, a]) => ({ n, a })), total: items.reduce((s, [, a]) => s + a, 0) };
}
function readStruk(file) { // eslint-disable-line no-unused-vars
  return new Promise((ok) => setTimeout(() => ok({ ...p10Sample(), contoh: true }), 1400));
}
function p10Struk(r, contoh) { // hasil baca jadi isi layar hasil
  const items = (r.items || []).filter((it) => it && it.a > 0).map((it) => ({ n: p10title(String(it.n || 'Item')), a: Math.round(it.a), cat: p10cat(it.n), on: true }));
  const when = r.tanggal ? new Date(r.tanggal) : null, lw = S.lastWallet.belanja;
  return { k: 'scan', st: 'hasil', contoh: !!contoh, img: P10.img, d: 's', w: lw && W(lw) ? lw : W('gopay') ? 'gopay' : S.wallets[0].id,
    r: { toko: p10title(r.toko || 'Struk belanja'), when: when && !isNaN(when) ? iso(when) : null, total: Math.round(r.total || items.reduce((s, x) => s + x.a, 0)), items } };
}
function p10groups(on) {
  const m = new Map(); on.forEach((x) => { const g = m.get(x.cat) || { cat: x.cat, a: 0, ns: [] }; g.a += x.a; g.ns.push(x.n); m.set(x.cat, g); });
  return [...m.values()].sort((a, b) => b.a - a.a).map((g) => ({ cat: g.cat, a: g.a, n: g.ns.length > 2 ? `${g.ns.slice(0, 2).join(', ')} +${g.ns.length - 2}` : g.ns.join(', ') }));
}
function p10scanWhen(t) {
  if (t.d === 's' && t.r.when) return new Date(t.r.when);
  const n = new Date(), d = addD(today(), t.d === 's' ? 0 : +t.d); d.setHours(n.getHours(), n.getMinutes()); return d;
}
const p10paper = (cls = '') => `<div class="p10-rc ${cls}" aria-hidden="true"><i class="p10-rc-t"></i><i class="p10-rc-s"></i>${[62, 48, 70, 40, 56].map((w) => `<span><i style="width:${w}%"></i><i></i></span>`).join('')}<i class="p10-rc-d"></i><span class="p10-rc-tot"><i></i><i></i></span></div>`;
function p10Scan1(t) {
  const hd = (title, sub = '') => `<div class="p10-ph">${stile('scan-line', '#0B8A80', 34)}<div style="flex:1;min-width:0"><b>${title}</b>${sub ? `<p class="cap">${sub}</p>` : ''}</div><button type="button" class="btn g sm p10-back" data-act="p10Back">${ic('pencil-line', 15, 2)}Ketik aja</button></div>`;
  const fileBtn = (cls, icon, label, cap) => `<label class="btn ${cls} p10-file">${ic(icon, 18, 2)}${label}<input type="file" accept="image/*"${cap ? ' capture="environment"' : ''} data-act="p10File" aria-label="${label}"></label>`;
  if (t.st === 'pilih') {
    return hd('Scan struk')
      + `<div class="p10-shot"><div class="p10-vf">${p10paper()}<i class="p10-vf-c"></i></div><div class="p10-shot-t"><b class="p10-h">Foto struk belanjamu</b><p class="cap">Item sama totalnya kebaca, tinggal centang yang mau dicatat.</p>`
      + `<ul class="p10-tips"><li>${ic('lightbulb', 15, 2)}Tempat terang, struknya dilurusin</li><li>${ic('receipt-text', 15, 2)}Semua baris sampai total kelihatan</li><li>${ic('hand-coins', 15, 2)}Bisa juga struk yang udah lama</li></ul>`
      + `<div class="p10-fb"><span class="p10-hp">${fileBtn('p sm', 'camera', 'Foto struk', true)}${fileBtn('s sm', 'image', 'Pilih dari galeri')}</span><span class="p10-lp">${fileBtn('p sm', 'image', 'Pilih foto struk')}</span></div></div></div>`;
  }
  if (t.st === 'baca') {
    return hd('Scan struk')
      + `<div class="p10-read"><div class="p10-vf p10-vf-r">${t.img ? `<img src="${esc(t.img)}" alt="">` : p10paper()}<i class="p10-scan"></i></div><div class="p10-read-t"><b class="p10-h">Lagi baca struk</b><p class="cap">Bentar ya, lagi nyari nama toko, item, sama totalnya.</p>`
      + `<div class="p10-sk">${[70, 52, 64, 44].map((w) => `<span><i class="m-skel" style="width:${w}%"></i><i class="m-skel"></i></span>`).join('')}</div></div></div>`;
  }
  if (t.st === 'gagal') {
    return hd('Scan struk')
      + `<div class="p10-shot"><div class="p10-vf p10-vf-x">${p10paper('dim')}<span class="p10-xi">${ic('circle-alert', 26, 2)}</span></div><div class="p10-shot-t"><b class="p10-h">Struknya belum kebaca</b><p class="cap">Coba foto lebih terang dan lurus. Atau ketik, misal <b>alfamart 85rb gopay</b>.</p>`
      + `<div class="p10-fb">${fileBtn('p sm', 'camera', 'Foto ulang', true)}${btn('Ketik aja', 's sm', { act: 'p10Back', icon: 'pencil-line', is: 16 })}</div></div></div>`;
  }
  // hasil
  const R = t.r, on = R.items.filter((x) => x.on), sum = on.reduce((s, x) => s + x.a, 0), all = on.length === R.items.length;
  const g = p10groups(on), when = p10scanWhen(t);
  const lead = t.img ? `<span class="p10-th"><img src="${esc(t.img)}" alt="Foto struk"></span>` : tile(g[0] ? g[0].cat : 'belanja', 44);
  const head = `<div class="p10-rh">${lead}<div style="flex:1;min-width:0"><b class="p10-t1">${esc(R.toko)}</b><p class="cap p10-t1">${R.when ? `${relDay(R.when)}, ${hm(R.when)} · ` : ''}${R.items.length} item</p></div><div class="p10-rt"><span class="cap">Total struk</span><b class="num">${rp(R.total)}</b></div></div>`;
  // nama sama harga tiap item langsung bisa diubah di barisnya (siapa tau salah baca), item bisa ditambah
  const rows = R.items.map((x, i) => `<div class="p10-row${x.on ? '' : ' off'}"><button type="button" class="p10-ck" role="checkbox" aria-checked="${x.on}" data-act="p10Item" data-i="${i}" aria-label="${esc(x.n || 'Item ' + (i + 1))}">${ic('check', 14, 3)}</button>`
    + `<div class="p10-rb"><textarea class="p10-in p10-inn" data-p10n="${i}" rows="${x.n.length > 18 ? 2 : 1}" placeholder="Nama item" aria-label="Nama item ${i + 1}" autocomplete="off" maxlength="32">${esc(x.n)}</textarea><label class="p10-cc">${tile(x.cat, 20)}${esc(CAT[x.cat][0])}${selectBox(`p10.cat.${i}`, catOpts('out'), x.cat, 'Kategori ' + (x.n || 'item'), 'p10Cat')}${ic('chevron-down', 13, 2.2)}</label></div>`
    + `<label class="p10-in p10-ina"><span>Rp</span><input class="num" inputmode="numeric" data-p10a="${i}" value="${esc(fmtIn(x.a))}" placeholder="0" aria-label="Harga item ${i + 1}" autocomplete="off"></label></div>`).join('')
    + `<button type="button" class="brand p10-add" data-act="p10AddItem">${ic('plus', 15, 2.4)}Tambah item</button>`;
  const dOpts = [...(R.when ? [['s', `${relDay(R.when)}, sesuai struk`]] : []), ['0', 'Hari ini'], ['-1', 'Kemarin'], ['-2', '2 hari lalu']];
  const chip = (inner, sel) => `<label class="pill chip">${inner}${sel}${ic('chevron-down', 14, 2.2)}</label>`;
  const opts = `<div class="p10-opt">${chip(`${wlogo(t.w, 22, 7)}${esc(W(t.w)?.name || '?')}`, selectBox('p10.w', S.wallets.map((w) => [w.id, w.name]), t.w, 'Bayar pakai', 'p10W'))}${chip(`${ic('calendar', 15, 2)}${relDay(when)}`, selectBox('p10.d', dOpts, t.d, 'Tanggal', 'p10D'))}</div>`;
  const diff = R.total - R.items.reduce((s, x) => s + x.a, 0);
  const split = g.length > 1 ? `<div class="p10-split"><div class="p10-gs">${g.map((l) => `<span class="p10-g">${tile(l.cat, 22)}<span class="p10-t1">${esc(CAT[l.cat][0])}</span><b class="num">${rb(l.a)}</b></span>`).join('')}</div></div>` : '';
  const imp = on.length ? ctImpact([{ k: 'out', a: sum, cat: g[0].cat, w: t.w, n: R.toko, split: g }]) : '';
  return `<div class="p10-ph">${stile('scan-line', '#0B8A80', 34)}<div style="flex:1;min-width:0"><b>Struk kebaca</b><p class="cap">Cek dulu sebelum dicatat</p></div><span class="p10-hd-a"><label class="btn g sm p10-file">${ic('camera', 15, 2)}Foto ulang<input type="file" accept="image/*" capture="environment" data-act="p10File" aria-label="Foto ulang"></label></span></div>`
    + `<div class="p10-res">${head}<div class="p10-lh"><span class="lbl" style="margin:0">Centang yang mau dicatat</span><button type="button" class="brand p10-all" data-act="p10All">${all ? 'Kosongin' : 'Pilih semua'}</button></div><div class="p10-rows">${rows}</div>`
    + (diff ? `<p class="cap p10-diff">${ic('info', 14, 2)}<span>Ada selisih ${rb(Math.abs(diff))} dari total struk (${diff > 0 ? 'biasanya pajak atau ongkos' : 'biasanya diskon'}). Yang dicatat jumlah item yang dicentang.</span></p>` : '')
    + `<div class="p10-tot"><span>Dicentang ${on.length} dari ${R.items.length} item</span><b class="num out">${on.length ? '-' + rp(sum) : rp(0)}</b></div>${split}${opts}`
    + (imp ? `<div class="ct-imps p10-imps">${imp}</div>` : '') + `</div>`
    + (t.contoh ? `<p class="cap p10-contoh">${ic('info', 14, 2)}<span>Ini struk contoh, pembaca struknya masih disiapin.</span></p>` : '');
}
ACT.p10Cam = () => {
  const t = CT.tool;
  if (t && t.k === 'scan') { ctClose10(); return paintCatat('[data-act="p10Cam"]'); }
  ctClose10();
  p10Set(isPro() ? { k: 'scan', st: 'pilih' } : { k: 'scan', st: 'pro' }, isPro() ? '.p10-back' : '[data-act="p10Cam"]');
};
ACT.p10File = (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  if (P10.img) URL.revokeObjectURL(P10.img);
  P10.img = URL.createObjectURL(f); el.value = '';
  const tok = ++P10.tok;
  p10Set({ k: 'scan', st: 'baca', img: P10.img }, '.p10-back');
  readStruk(f).then((r) => {
    if (tok !== P10.tok || !CT.open || !CT.tool || CT.tool.k !== 'scan') return;
    if (!r || !(r.items || []).some((it) => it && it.a > 0)) return p10Set({ k: 'scan', st: 'gagal' }, '.p10-back');
    p10Set(p10Struk(r, r.contoh), '[data-act="catatSave"]');
  }).catch(() => { if (tok === P10.tok && CT.open) p10Set({ k: 'scan', st: 'gagal' }, '.p10-back'); });
};
ACT.p10AddItem = () => { const t = CT.tool; if (!t) return; t.r.items.push({ n: '', a: 0, cat: t.r.items[0]?.cat || 'belanja', on: true }); paintCatat(`[data-p10n="${t.r.items.length - 1}"]`); };
document.addEventListener('input', (e) => {
  const d = e.target.dataset || {}, it = CT.tool?.r?.items; if (!it) return;
  if (d.p10n != null && it[+d.p10n]) { it[+d.p10n].n = e.target.value.replace(/\n/g, ' '); if (!CSS.supports('field-sizing', 'content')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } }
  if (d.p10a != null && it[+d.p10a]) { const v = numIn(e.target.value); it[+d.p10a].a = v; e.target.value = v ? fmtIn(v) : ''; }
});
document.addEventListener('change', (e) => { const d = e.target.dataset || {}; if ((d.p10a != null || d.p10n != null) && CT.tool?.r) paintCatat(d.p10a != null ? `[data-p10a="${d.p10a}"]` : `[data-p10n="${d.p10n}"]`); });
// Enter di kolom nama/harga = selesai ngubah baris itu
document.addEventListener('keydown', (e) => { const d = e.target.dataset || {}; if (e.key === 'Enter' && (d.p10a != null || d.p10n != null)) { e.preventDefault(); e.target.blur(); } });
ACT.p10Item = (el) => { const x = CT.tool?.r?.items[+el.dataset.i]; if (!x) return; x.on = !x.on; paintCatat(`[data-act="p10Item"][data-i="${el.dataset.i}"]`); };
ACT.p10All = (el) => {
  if (CT.open && CT.tool && CT.tool.st === 'hasil') { const it = CT.tool.r.items, all = it.every((x) => x.on); it.forEach((x) => { x.on = !all; }); return paintCatat('.p10-all'); }
  return p10AllInbox(el);
};
ACT.p10Cat = (el) => { const i = el.dataset.k.split('.')[2], x = CT.tool?.r?.items[+i]; if (!x) return; x.cat = el.value; paintCatat(`[data-k="${el.dataset.k}"]`); };
ACT.p10W = (el) => { if (!CT.tool) return; CT.tool.w = el.value; paintCatat('[data-k="p10.w"]'); };
ACT.p10D = (el) => { if (!CT.tool) return; CT.tool.d = el.value; paintCatat('[data-k="p10.d"]'); };
function p10ScanSave() {
  const t = CT.tool, on = t.r.items.filter((x) => x.on && x.a > 0).map((x) => ({ ...x, n: x.n.trim() || 'Item' })); if (!on.length) return;
  const sum = on.reduce((s, x) => s + x.a, 0), g = p10groups(on), main = g[0].cat;
  const x = addTx({ k: 'out', a: sum, cat: main, w: t.w, n: t.r.toko, t: iso(p10scanWhen(t)) });
  if (g.length > 1) x.split = g.map((l) => ({ cat: l.cat, a: l.a, n: l.n }));
  x.struk = on.map(({ n, a, cat }) => ({ n, a, cat }));
  S.lastWallet[main] = t.w; save(); closeCatat();
  rerender();
  rayain({ t: 'Struk kecatat!', a: sum, s: `${esc(t.r.toko)} · ${esc(W(t.w)?.name || '')}${g.length > 1 ? ` · ${g.length} kategori` : ''}`, undo: () => removeTx(x.id) });
}

// ==================== CATAT PAKAI SUARA ====================
function p10Dengar(t) {
  const said = t.said || '';
  return `<div class="p10-ph">${stile('mic', '#257de0', 34)}<div style="flex:1;min-width:0"><b>Catat pakai suara</b><p class="cap">Bahasa Indonesia, satu kalimat aja</p></div><button type="button" class="btn g sm p10-back" data-act="p10Back">${ic('pencil-line', 15, 2)}Ketik aja</button></div>`
    + `<div class="p10-mic"><div class="p10-orb" aria-hidden="true"><i class="p10-r1"></i><i class="p10-r2"></i><span class="p10-core">${ic('mic', 30, 2)}</span></div>`
    + `<div class="p10-eq" aria-hidden="true">${[10, 18, 26, 16, 22, 12, 20].map((h, i) => `<i style="--h:${h}px;--d:${i * 90}ms"></i>`).join('')}</div>`
    + `<p class="p10-said${said ? '' : ' ph'}" aria-live="polite">${said ? esc(said) : 'Ngomong aja, lagi dengerin...'}</p><p class="cap p10-st">${said ? 'Lanjut ngomong, atau pencet Selesai' : 'Lagi dengerin'}</p></div>`
    + `<div class="p10-ex">${ic('lightbulb', 16, 2)}<span>Bisa sekaligus, misal <b>makan 35 ribu terus kopi 20 ribu</b></span></div>`;
}
function p10Said() {
  const said = (P10.fin + ' ' + P10.tmp).replace(/\s+/g, ' ').trim();
  if (CT.tool && CT.tool.k === 'suara') CT.tool.said = said;
  const el = document.querySelector('.p10-said'), st = document.querySelector('.p10-st');
  if (el) { el.textContent = said || 'Ngomong aja, lagi dengerin...'; el.classList.toggle('ph', !said); }
  if (st && said) st.textContent = 'Lanjut ngomong, atau pencet Selesai';
}
function p10Listen(SR) {
  ctClose10();
  let r; try { r = new SR(); } catch (e) { return p10Set({ k: 'suara', st: 'na' }, '[data-act="p10Mic"]'); }
  r.lang = 'id-ID'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  P10.fin = ''; P10.tmp = ''; P10.err = ''; P10.rec = r;
  r.onresult = (e) => { let fin = '', tmp = ''; for (let i = 0; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) fin += x + ' '; else tmp += x; } P10.fin = fin; P10.tmp = tmp; p10Said(); };
  r.onerror = (e) => { P10.err = (e && e.error) || 'x'; };
  r.onend = () => { if (P10.rec !== r) return; P10.rec = null; p10Done(); };
  try { r.start(); } catch (e) { P10.rec = null; return p10Set({ k: 'suara', st: 'na' }, '[data-act="p10Mic"]'); }
  p10Set({ k: 'suara', st: 'dengar', said: '' }, '.p10-stop');
}
function p10Done() {
  if (!CT.open || !CT.tool || CT.tool.k !== 'suara') return;
  const said = (P10.fin + ' ' + P10.tmp).replace(/\s+/g, ' ').trim() || CT.tool.said || '';
  if (said) { CT.text = said; CT.ov = {}; CT.mode = null; return p10Set({ k: 'suara', st: 'hasil', said }); }
  const e = P10.err;
  p10Set({ k: 'suara', st: /not-allowed|service-not-allowed/.test(e) ? 'izin' : /network|language|audio-capture/.test(e) ? 'na' : 'sepi' }, '[data-act="p10Mic"]');
}
ACT.p10Mic = () => {
  if (!isPro()) { const t = CT.tool; ctClose10(); return p10Set(t && t.k === 'suara' && t.st === 'pro' ? null : { k: 'suara', st: 'pro' }, '[data-act="p10Mic"]'); }
  const SR = P10SR(); if (!SR) { ctClose10(); return p10Set({ k: 'suara', st: 'na' }, '[data-act="p10Mic"]'); }
  p10Listen(SR);
};
ACT.p10Stop = () => { if (P10.rec) { try { P10.rec.stop(); } catch (e) { P10.rec = null; p10Done(); } } else p10Done(); };

// ==================== PAPAN MOCKUP: langsung ke state tertentu ====================
// p10Scan('pro'|'pilih'|'baca'|'hasil'|'gagal', pendek), p10Voice('pro'|'na'|'dengar'|'hasil', teks). Dipanggil abis openCatat('')
function p10Scan(st = 'pilih', pendek) { p10Set(st === 'hasil' ? p10Struk(pendek ? p10Sample2() : p10Sample(), false) : { k: 'scan', st }); }
function p10Voice(st = 'dengar', said = '') {
  if (st === 'hasil') { CT.text = said; CT.ov = {}; CT.mode = null; }
  if (st === 'dengar') { P10.fin = ''; P10.tmp = said; }
  p10Set({ k: 'suara', st, said });
}

// ==================== CATAT: simpen notifikasi ke Perlu dicek ====================
ACT.p10Inb = () => {
  p10init();
  const add = ctRows().map((r, i) => [r, i]).filter(([r]) => r.notif && r.a) // baris udah termasuk pilihan dompet/kategori yang diganti
    .map(([r, i]) => { const it = p10item(r, 'tempel'); if ((CT.ov[i] || {}).w) it.wMiss = false; return it; })
    .filter((it) => !S.inbox.some((x) => x.raw === it.raw && x.a === it.a));
  S.inbox.push(...add); save(); closeCatat();
  const ids = add.map((x) => x.id);
  toast(add.length ? `${add.length} pembayaran disimpen ke Perlu dicek` : 'Udah ada di Perlu dicek', add.length ? () => { S.inbox = S.inbox.filter((x) => !ids.includes(x.id)); } : null, 'bell-dot', { label: 'Liat', href: '#perlu-dicek' });
  rerender();
};

// ==================== HALAMAN PERLU DICEK ====================
const p10lead = (it, s = 44) => (it.app ? logo(it.app, s) : tile(it.cat || 'jajan', s));
function p10Card(it) {
  const bad = !it.a, dup = p10dup(it), w = W(it.w);
  const when = it.when ? `${relDay(it.when)}, ${hm(it.when)}` : `Masuk ${relDay(it.t).toLowerCase()}, ${hm(it.t)}`;
  const chip = (inner, sel) => `<label class="pill chip">${inner}${sel}${ic('chevron-down', 14, 2.2)}</label>`;
  const chips = bad ? '' : `<div class="p10-chips">${chip(`${tile(it.cat, 22)}${esc(CAT[it.cat][0])}`, selectBox(`pd.cat.${it.id}`, catOpts('out'), it.cat, 'Kategori', 'p10Ed'))}`
    + `${chip(`${w ? wlogo(w.id, 22, 7) : ic('wallet', 16, 2)}${esc(w ? w.name : 'Pilih dompet')}`, selectBox(`pd.w.${it.id}`, [...(w ? [] : [['', 'Pilih dompet']]), ...S.wallets.map((x) => [x.id, x.name])], it.w || '', 'Dompet', 'p10Ed'))}</div>`;
  const note = bad ? `<div class="p8-warn">${ic('circle-alert', 15, 2)}<span>Nominalnya belum kebaca. Lengkapin di Catat ya.</span></div>`
    : dup ? `<div class="p8-warn">${ic('triangle-alert', 15, 2)}<span>Mirip <b>${esc(dup.n)} ${rb(dup.a)}</b> yang udah kecatat. Sama? Abaikan aja.</span></div>`
    : it.wMiss ? `<p class="cap p10-nh">${ic('wallet', 14, 2)}<span>Dompet ${esc(P10LBL[it.app] || '')} belum ada, dipilihin ${esc(w ? w.name : 'dompet lain')}.</span></p>` : '';
  // maks 2 tombol: Abaikan + Catat di kanan bawah. Ubah cuma ikon di pojok kanan atas
  const acts = `${btn('Abaikan', 's sm', { act: 'p10Skip', data: { id: it.id } })}${bad ? btn('Lengkapin', 's sm', { act: 'p10Edit', icon: 'pencil-line', is: 16, data: { id: it.id } }) : btn('Catat', 's sm', { act: 'p10Catat', icon: 'check', is: 16, data: { id: it.id } })}`;
  return `<div class="p10-it"><button type="button" class="p10-ed" data-act="p10Edit" data-id="${esc(it.id)}" aria-label="Ubah ${esc(it.n || 'pembayaran')}" title="Ubah">${ic('pencil', 17, 2)}</button><div class="p10-ith">${p10lead(it)}<div style="flex:1;min-width:0"><b class="p10-n1">${esc(it.n || 'Belum kebaca')}</b><p class="cap">${when}</p></div>`
    + `<div class="p10-itr">${bad ? '<span class="badge w">Cek dulu</span>' : `<b class="num out">-${rp(it.a)}</b>`}</div></div>`
    + chips + note + `<div class="p10-acts">${acts}</div></div>`;
}
const p10nf = () => `<div class="p10-ill" aria-hidden="true"><div class="p10-nf a">${logo('gopay', 30, 9)}<span><i style="width:70%"></i><i style="width:46%"></i></span><b>-Rp25rb</b></div><div class="p10-nf b">${logo('bca', 30, 9)}<span><i style="width:58%"></i><i style="width:80%"></i></span><b>-Rp64,5rb</b></div>${orn.spark('right:8px;top:4px', 14, 'var(--brand-mark)', .7)}</div>`;
PAGES.perluDicek = () => {
  p10init();
  const L = S.inbox.slice().sort((a, b) => String(b.when || b.t).localeCompare(String(a.when || a.t)));
  const n = L.length, ok = L.filter((x) => x.a), sum = ok.reduce((s, x) => s + x.a, 0);
  const hd = head('Perlu dicek', 'Cek dulu, baru kecatat', '', ['Beranda', '#beranda']);
  const apps = [...new Set(L.map((x) => x.app).filter(Boolean))];
  const stack = apps.length ? `<span class="p10-lst p10-hst" style="position:absolute;right:22px;top:22px">${apps.slice(0, 4).map((a) => logo(a, 38, 12)).join('')}</span>` : undefined;
  const hero = p8hero(`${ic('bell-dot', 15, 2.2)}Perlu dicek`, n ? `${rb(sum)}<span> belum kecatat</span>` : `Rp0<span> semua udah beres</span>`,
    n ? `${n} pembayaran. Jatahmu belum ngitung ini.` : 'Nggak ada yang nunggu dicek.',
    ok.length > 1 ? `<div class="p8-acts">${btn(`Catat semua (${ok.length})`, 'sm', { icon: 'check-check', is: 16, act: 'p10All', style: 'background:#fff;color:var(--brand-ink)' })}</div>` : '', { orn: stack, k: 'k-cari' });
  const list = n ? card(ct('Nunggu dicek', `<span class="cap">${n} pembayaran</span>`) + L.map(p10Card).join(''))
    : card(emp({ ilu: 'k-hp', t: 'Belum ada yang perlu dicek', s: 'Notifikasi yang kamu tempel bakal nunggu di sini.', flat: true, h: 96 }));
  const paste = card(`<div><h2 class="h3">Tempel notifikasi</h2><p class="cap" style="margin-top:2px">Salin notifikasi atau SMS pembayaran, tempel di sini.</p></div>`
    + `<label class="p10-ta-w"><textarea class="p10-ta" data-in="pd.raw" rows="4" placeholder="Misal: Pembayaran berhasil. Kamu bayar Rp35.000 ke ..." aria-label="Teks notifikasi atau SMS">${esc(val('pd.raw'))}</textarea></label>`
    + `<div class="p10-acts">${btn('Pakai contoh', 's sm', { act: 'p10Ex' })}${btn('Masukin ke daftar', 's sm', { act: 'p10Add', icon: 'plus', is: 16 })}</div>`
    + `<div class="p10-apps">${['gopay', 'ovo', 'dana', 'shopee', 'bca', 'mandiri', 'bri', 'bni', 'jago', 'seabank'].map((b) => logo(b, 26, 8)).join('')}<span class="cap">dan bank lain</span></div>`, 'no-bal');
  const st = (k, t) => `<li><span class="p7-sn">${k}</span><span>${t}</span></li>`;
  const share = card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('share-2', '#0E8F6E', 40)}<div style="flex:1;min-width:0"><h2 class="h3">Bagikan dari HP Android</h2><p class="cap" style="margin-top:2px">Nggak perlu salin-tempel.</p></div></div>`
    + `<ol class="p7-steps">${st(1, 'Pilih teks pembayaran di SMS atau app bank')}${st(2, 'Ketuk <b>Bagikan</b>, pilih <b>Gaboncosplis</b>')}${st(3, 'Cek di sini, terus catat')}</ol>`
    + `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('shield-check', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Cuma teks yang kamu pilih yang masuk. Di iPhone, salin-tempel aja.</span></p>`
    + `<a class="brand" href="#akun" style="font-weight:600;font-size:14px;justify-self:end">Cara pasang di HP</a>`, 'no-bal');
  return hd + `<div class="p8-g"><div class="c7 p8-col">${hero}${list}</div><div class="c5 p8-col">${paste}${share}</div></div>`;
};
const p10find = (id) => (S.inbox || []).find((x) => x.id === id);
function p10pull(id) { const i = S.inbox.findIndex((x) => x.id === id); return i < 0 ? null : [S.inbox.splice(i, 1)[0], i]; }
ACT.p10Ed = (el) => { const [, f, id] = el.dataset.k.split('.'), it = p10find(id); if (!it) return; if (f === 'w') { it.w = el.value; it.wMiss = false; } else it.cat = el.value; save(); return 'render'; };
ACT.p10Catat = (el) => {
  const got = p10pull(el.dataset.id); if (!got) return; const [it, i] = got;
  if (!it.a) { S.inbox.splice(i, 0, it); return ACT.p10Edit(el); }
  const x = p10tx(it); save();
  const J = jatah();
  toast(`${rp(it.a)} kecatat. Aman hari ini ${rb(Math.max(0, J.left))}`, () => { removeTx(x.id); S.inbox.splice(Math.min(i, S.inbox.length), 0, it); });
  return 'render';
};
function p10AllInbox() {
  const ok = (S.inbox || []).filter((x) => x.a); if (!ok.length) return;
  const keep = S.inbox.slice(), ids = ok.map(p10tx).map((x) => x.id);
  S.inbox = S.inbox.filter((x) => !x.a); save();
  const J = jatah();
  toast(`${ids.length} pembayaran kecatat. Aman hari ini ${rb(Math.max(0, J.left))}`, () => { ids.forEach(removeTx); S.inbox = keep; });
  return 'render';
}
ACT.p10Skip = (el) => {
  const got = p10pull(el.dataset.id); if (!got) return; const [it, i] = got; save();
  toast(`${esc(it.n || 'Notifikasi')} diabaikan`, () => { S.inbox.splice(Math.min(i, S.inbox.length), 0, it); }, 'eye-off');
  return 'render';
};
ACT.p10Edit = (el) => {
  const it = p10find(el.dataset.id); if (!it) return;
  openCatat(it.raw); CT.inb = it.id;
  const rows = ctRows(); if (rows.length === 1 && it.a) { CT.ov[0] = { cat: it.cat, ...(W(it.w) ? { w: it.w } : {}) }; paintCatat(); }
};
ACT.p10Add = () => {
  const raw = String(val('pd.raw', '')).trim();
  if (!raw) { toast('Tempel teks notifikasinya dulu ya', null, 'circle-alert'); return; }
  const add = p10Inbox(raw, 'tempel'); UI['pd.raw'] = '';
  const okN = add.filter((x) => x.a).length;
  toast(!add.length ? 'Notifikasi ini udah ada di daftar' : okN ? `${okN} pembayaran masuk daftar. Cek terus catat` : 'Nominalnya belum kebaca, lengkapin di Catat ya', null, okN ? 'bell-dot' : 'circle-alert');
  return 'render';
};
ACT.p10Ex = () => {
  const T = new Date(), d = `${String(T.getDate()).padStart(2, '0')}/${String(T.getMonth() + 1).padStart(2, '0')}`;
  UI['pd.raw'] = `SeaBank: Pembayaran QRIS Rp27.000 ke Bakmi Naga Senopati berhasil pukul 07.45\nMandiri: Transaksi QRIS sebesar Rp45.000 di Solaria Plaza Semanggi berhasil tgl ${d} jam 07:58`;
  return 'render';
};

// ==================== RUTE #bagikan (buat share target PWA Android) ====================
// Nerima teks dari ?text=&title= (query halaman atau di belakang hash), masukin ke Perlu dicek, terus buka #perlu-dicek.
PAGES.bagikan = () => {
  p10init();
  const hq = new URLSearchParams(location.hash.split('?').slice(1).join('?')), q = new URLSearchParams(location.search);
  const get = (k) => String(hq.get(k) || q.get(k) || '').trim();
  const text = [...new Set([get('title'), get('text'), get('url')].filter(Boolean))].join('\n');
  if (text && P10.shared !== text) { P10.shared = text; P10.added = p10Inbox(text, 'bagikan').filter((x) => x.a).length; }
  setTimeout(() => {
    try { history.replaceState(null, '', location.pathname + '#perlu-dicek'); render(); } catch (e) { location.replace('#perlu-dicek'); }
    toast(!text ? 'Nggak ada teks yang kebagi' : P10.added ? `${P10.added} pembayaran masuk Perlu dicek` : 'Udah masuk Perlu dicek, cek dulu ya', null, text ? 'share-2' : 'circle-alert');
  }, 0);
  return head('Lagi masukin ke Perlu dicek', '') + card(`<div class="p10-sk">${[70, 52].map((w) => `<span><i class="m-skel" style="width:${w}%"></i><i class="m-skel"></i></span>`).join('')}</div>`);
};

// ==================== BERANDA: kartu Perlu dicek ====================
function perluBerandaCard() {
  p10init(); const L = S.inbox; if (!L.length) return '';
  const sum = L.reduce((s, x) => s + (x.a || 0), 0), apps = [...new Set(L.map((x) => x.app).filter(Boolean))];
  return card(`<a class="p10-bc" href="#perlu-dicek"><span class="p10-bci">${stile('bell-dot', '#0F8BA0', 44)}<i class="p10-bcn">${L.length}</i></span>`
    + `<div class="p10-bct"><b>${L.length} pembayaran perlu dicek</b><p class="cap">Dari notifikasi ${esc(apps.map((a) => P10LBL[a]).join(', ') || 'yang kamu tempel')}. Total ${rb(sum)}, belum masuk catatan.</p></div>`
    + (apps.length ? `<span class="p10-lst">${apps.slice(0, 3).map((a) => logo(a, 30, 9)).join('')}</span>` : '') + `<span class="btn s sm">Cek sekarang</span></a>`, 'c12 p10-bcard');
}

// ==================== DATA CONTOH ====================
SAMPLE_HOOKS.push((s, who, { T, at }) => {
  s.inbox = [];
  const D = (k, h, m) => { const d = addD(T, -k); d.setHours(h, m); return d; };
  const dd = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const dl = (d) => `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`;
  const c = (d) => hm(d).replace('.', ':');
  const L = {
    raka: [
      ['bagikan', `GoPay\nPembayaran berhasil. Kamu bayar Rp25.000 ke Kopi Kenangan Sudirman, ${dl(D(0, 8, 12))} pukul ${hm(D(0, 8, 12))}`, at(0, '08.14')],
      ['tempel', `BCA: Transaksi Rp 64.500,00 di ALFAMART SETIABUDI tgl ${dd(D(1, 19, 21))} jam ${c(D(1, 19, 21))}`, at(1, '21.03')],
      ['bagikan', 'OVO: Pembayaran ke Grab berhasil. Total Rp 32.000. Saldo OVO kamu Rp 118.000', at(0, '07.58')],
    ],
    dinda: [
      ['bagikan', `ShopeePay: Pembayaran Rp48.000 ke Mie Gacoan Kuningan berhasil. ${dl(D(1, 12, 40))} ${c(D(1, 12, 40))}`, at(1, '12.41')],
      ['tempel', `DANA: Kamu berhasil bayar Rp150.000 ke PLN Prabayar pada ${dd(D(0, 8, 5))}/${T.getFullYear()} ${c(D(0, 8, 5))}`, at(0, '08.20')],
      ['bagikan', `BCA: Transaksi DEBIT Rp 89.900,00 di WATSONS GRAND INDONESIA ${dd(D(2, 18, 5))} ${c(D(2, 18, 5))}`, at(2, '18.30')],
    ],
  }[who];
  if (!L) return;
  const keep = S; S = s;
  try {
    L.forEach(([src, raw, t]) => { (notifRows(raw) || []).forEach((r) => s.inbox.push({ ...p10item(r, src), t })); });
  } finally { S = keep; }
});

// ==================== GESER BUAT CATAT + LAYAR RAYAIN ====================
// Hasil scan struk dan suara dikonfirmasi pakai geser: nggak kesimpen gara-gara kepencet, dan kerasa "nutup".
// Di laptop cukup diklik atau Enter. Abis kecatat, layar rayain sebentar: maskot, angka naik, efeknya ke jatah hari ini, Urungkan.
if (typeof ICONS !== 'undefined' && !ICONS['chevrons-right']) ICONS['chevrons-right'] = '<path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" />';
function geser(act, label, amt, off) {
  return `<div class="gs${off ? ' off' : ''}" data-gs="${act}" role="button" tabindex="${off ? -1 : 0}" aria-disabled="${off ? 'true' : 'false'}" aria-label="${esc(label)}${amt ? ' ' + rp(amt) : ''}${off ? '' : '. Geser ke kanan atau pencet Enter'}">`
    + `<i class="gs-fill" aria-hidden="true"></i><span class="gs-t" aria-hidden="true"><span class="gs-l">${label}</span>${amt ? `<b class="num">${rb(amt)}</b>` : ''}</span>`
    + `<span class="gs-k" aria-hidden="true">${ic(off ? 'lock' : 'chevrons-right', 22, 2.4)}<i class="gs-sp"></i>${ic('check', 22, 3)}</span></div>`;
}
const GS = { el: null };
const gsMax = (el) => Math.max(1, el.clientWidth - (el.querySelector('.gs-k')?.offsetWidth || 44) - 8);
function gsSet(el, x) { el.style.setProperty('--x', x + 'px'); el.style.setProperty('--p', (x / gsMax(el)).toFixed(3)); }
function gsGo(el) {
  if (!el || el.classList.contains('done') || el.classList.contains('off')) return;
  el.classList.remove('drag', 'nudge'); el.classList.add('done'); gsSet(el, gsMax(el));
  setTimeout(() => { const f = ACT[el.dataset.gs]; if (f) { const r = f(el); if (r === 'render') rerender(); } }, moOff() ? 0 : 560);
}
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest && e.target.closest('.gs');
  if (!el || e.button > 0 || el.classList.contains('done') || el.classList.contains('off')) return;
  Object.assign(GS, { el, x0: e.clientX, dx: 0, moved: 0, type: e.pointerType, max: gsMax(el) });
  el.classList.add('drag'); el.classList.remove('nudge');
  try { el.setPointerCapture(e.pointerId); } catch (_) { /* nggak masalah */ }
  e.preventDefault();
});
document.addEventListener('pointermove', (e) => {
  const el = GS.el; if (!el) return;
  GS.moved = Math.max(GS.moved, Math.abs(e.clientX - GS.x0));
  GS.dx = Math.max(0, Math.min(GS.max, e.clientX - GS.x0)); gsSet(el, GS.dx);
});
function gsUp() {
  const el = GS.el; if (!el) return; GS.el = null; el.classList.remove('drag');
  if (GS.dx >= GS.max * 0.8 || (GS.moved < 6 && GS.type === 'mouse')) return gsGo(el); // kegeser jauh, atau diklik pakai mouse
  gsSet(el, 0);
  if (GS.moved < 6) { void el.offsetWidth; el.classList.add('nudge'); } // cuma diketuk di HP: kasih liat arah gesernya
}
document.addEventListener('pointerup', gsUp);
document.addEventListener('pointercancel', gsUp);
document.addEventListener('keydown', (e) => {
  const el = e.target.closest && e.target.closest('.gs');
  if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); gsGo(el); }
}, true);

let RY = null;
const RY_MS = 5200, RYC = ['#FFD24A', '#FF8FB1', '#7EE0B8', '#FFFFFF', '#9CC8FF', '#FFB25B'];
function rayain(o) { // { t: judul, a: nominal, s: keterangan, undo, k: maskot }
  TOAST = null; paintToast();
  RY = { ...o, id: uid(), t0: performance.now() }; const id = RY.id, off = moOff();
  let el = document.getElementById('ry'); if (!el) { el = document.createElement('div'); el.id = 'ry'; document.body.appendChild(el); }
  const J = jatah(), pct = Math.max(0, Math.min(100, Math.round(J.pct * 100))), tone = J.left < 0 ? ' lewat' : J.pct < 0.25 ? ' mepet' : '';
  const cf = off ? '' : Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2 + (i % 3) * 0.4, r = 120 + ((i * 47) % 90);
    return `<i style="--tx:${Math.round(Math.cos(a) * r)}px;--ty:${Math.round(Math.sin(a) * r * 0.8 - 60)}px;--r:${(i * 67) % 360}deg;--d:${(i % 7) * 40}ms;--c:${RYC[i % RYC.length]};--s:${(0.75 + (i % 4) * 0.15).toFixed(2)}${i % 3 ? '' : ';border-radius:50%'}"></i>`; }).join('');
  el.innerHTML = `<div class="ry-scrim" data-act="ryClose"></div><div class="ry" role="dialog" aria-modal="true" aria-labelledby="ry-t" aria-describedby="ry-s" tabindex="-1" data-act="ryClose" style="background:${BLUE_CARD}">`
    + `<i class="ry-rays" aria-hidden="true"></i><i class="ry-glow" aria-hidden="true"></i><div class="ry-cf" aria-hidden="true">${cf}</div>`
    + `<div class="ry-in"><span class="ry-k">${ilu(o.k || 'k-hore', 176, { eager: 1 })}</span>`
    + `<b class="ry-t" id="ry-t">${o.t}</b><b class="ry-a num" data-to="${o.a}">${rp(off ? o.a : 0)}</b><p class="ry-s" id="ry-s">${o.s || ''}</p>`
    + `<div class="ry-j${tone}" style="${GLASS}"><div class="ry-jt"><span>${ic('wallet', 15, 2.2)}Aman jajan hari ini</span><b class="num">${rb(Math.max(0, J.left))}</b></div><i class="ry-bar"><i style="width:${pct}%"></i></i></div></div>`
    + `<div class="ry-f"><span class="ry-tap">Ketuk di mana aja buat lanjut</span>${o.undo ? '<button type="button" class="ry-u" data-act="ryUndo">Urungkan</button>' : ''}</div>`
    + `<i class="ry-tm" style="animation-duration:${RY_MS}ms" aria-hidden="true"></i></div>`;
  const box = el.querySelector('.ry'); if (box) box.focus({ preventScroll: true });
  const num = el.querySelector('.ry-a');
  if (num && !off) {
    const to = +num.dataset.to, t0 = performance.now() + 280, D = 950;
    const step = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / D)), e = 1 - Math.pow(1 - k, 3);
      num.textContent = rp(k < 1 ? Math.round((to * e) / 100) * 100 : to); if (k < 1 && num.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  setTimeout(() => { if (RY && RY.id === id) ryClose(); }, RY_MS);
}
function ryClose() {
  RY = null; const el = document.getElementById('ry'); if (!el || !el.firstElementChild) return;
  if (moOff()) { el.innerHTML = ''; return; }
  [...el.children].forEach((c) => c.classList.add('ry-out'));
  setTimeout(() => { if (!RY) el.innerHTML = ''; }, 220);
}
ACT.ryClose = () => ryClose();
ACT.ryUndo = () => { const u = RY && RY.undo; ryClose(); if (!u) return; u(); save(); rerender(); toast('Catatannya dibatalin. Saldo dompet balik lagi', null, 'trash-2'); };
document.addEventListener('keydown', (e) => { if (!RY || performance.now() - RY.t0 < 400 || e.target.tagName === 'BUTTON') return; if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); ryClose(); } });
