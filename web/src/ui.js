/* Gaboncosplis: komponen tampilan */
'use strict';

function ic(n, s = 20, w = 1.9, extra = '') {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${ICONS[n] || ICONS.circle}</svg>`;
}
function si(n, s) { return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${SI[n]}"/></svg>`; }
let LGN = 0;
function lgsvg(v, w, h) {
  const [f, vb, rc, sc] = LOGO_V[v];
  let body = LOGO_SRC[f];
  for (const a in rc) body = body.replace(new RegExp(a, 'gi'), rc[a]);
  if (body.includes('id="')) { const k = '-l' + (++LGN); body = body.replace(/\bid="([^"]+)"/g, `id="$1${k}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${k})`).replace(/href="#([^"]+)"/g, `href="#$1${k}"`); } // id unik biar logo yang sama dua kali nggak kosong
  const [, , vw, vh] = vb.split(' ').map(Number);
  w = w ?? 24; h = h ?? Math.round(w * vh / vw * 10) / 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true" focusable="false" style="display:block;flex:none">${body}</svg>`;
}
const lgfit = (v, s) => lgsvg(v, Math.round(s * LOGO_V[v][3] * 10) / 10);

// logo dompet/brand. Dompet bikinan sendiri pakai inisial + warnanya.
function brandOf(k) { const w = typeof k === 'object' ? k : W(k); return w || null; }
function logo(k, s = 36, r) {
  r = r ?? Math.round(s * .3);
  const w = typeof k === 'object' ? k : null;
  if (w && w.custom) return `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${r}px;background:linear-gradient(135deg,${w.c1},${w.c2});font-size:${Math.round(s * .36)}px">${esc(w.init)}</span>`;
  const b = B[w ? w.brand : k] || { t: '?', bg: '#6B7280' };
  const n = (b.t || '').length;
  const fs = Math.max(8, Math.round(s * (n > 3 ? .27 : n > 2 ? .31 : .46)));
  const inner = b.v ? lgfit(b.v, s) : b.si ? si(b.si, Math.round(s * .6)) : b.i ? ic(b.i, Math.round(s * .55), 2) : b.t;
  return `<span class="lg${b.ln ? ' ln' : ''}" style="width:${s}px;height:${s}px;border-radius:${r}px;background:${b.bg};color:${b.fg || '#fff'};font-size:${fs}px">${inner}</span>`;
}
const wlogo = (id, s, r) => { const w = W(id); return w ? logo(w.custom ? w : w.brand, s, r) : logo('cash', s, r); };
function logoInv(w, s = 38) {
  if (w.custom) return `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px;background:#fff;color:${w.c2};font-size:${Math.round(s * .38)}px;box-shadow:0 2px 6px rgba(0,0,0,.14)">${esc(w.init)}</span>`;
  const b = B[w.brand] || {}; const n = (b.t || '').length;
  const fs = Math.max(8, Math.round(s * (n > 3 ? .27 : n > 2 ? .31 : .46)));
  const inner = b.vo ? lgfit(b.vo, s) : b.si ? si(b.si, Math.round(s * .6)) : b.i ? ic(b.i, Math.round(s * .55), 2.2) : b.t;
  return `<span class="lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px;background:#fff;color:${b.bg};font-size:${fs}px;box-shadow:0 2px 6px rgba(0,0,0,.14)">${inner}</span>`;
}
// ---------- ilustrasi 3D (folder ilus/) ----------
// k- = maskot kucing, i- = ikon, d- = hiasan, s- = adegan. Ukuran aslinya dicatat biar halaman nggak loncat pas gambar dimuat.
const ILS = {"d-awan":[200,160],"d-bintang":[200,198],"d-cemara":[200,188],"d-hati":[200,174],"d-kadosalju":[200,174],"d-kilau":[184,200],"d-koin":[181,200],"d-salju":[200,73],"d-tumpuk":[200,194],"i-anak":[155,269],"i-bank":[188,200],"i-belanja":[258,269],"i-bonus":[224,287],"i-cari":[188,200],"i-celengan":[328,366],"i-cincin":[200,188],"i-dompet":[232,244],"i-emas":[200,145],"i-grafik":[167,200],"i-hitung":[182,200],"i-hobi":[274,212],"i-hp":[167,266],"i-jajan":[174,277],"i-jam":[158,200],"i-jampasir":[137,200],"i-kado":[232,251],"i-kalender":[321,349],"i-kardus":[194,200],"i-kartu":[254,197],"i-kirim":[233,197],"i-koper":[234,230],"i-kunci":[215,239],"i-lampu":[200,189],"i-langganan":[236,266],"i-laptop":[200,181],"i-lonceng":[181,200],"i-makan":[258,231],"i-motor":[277,245],"i-piala":[184,200],"i-pie":[200,185],"i-pindah":[211,226],"i-pribadi":[223,263],"i-rawat":[145,260],"i-roket":[278,377],"i-rumah":[248,230],"i-sehat":[234,235],"i-stroller":[188,200],"i-struk":[245,232],"i-talangan":[265,184],"i-target":[200,189],"i-timbangan":[267,242],"i-transport":[274,204],"i-uang":[258,192],"i-usaha":[260,237],"k-anak":[290,370],"k-belanja":[358,368],"k-bendera":[341,434],"k-buang":[335,396],"k-cari":[252,357],"k-halo":[310,398],"k-hore":[419,386],"k-hp":[264,391],"k-jempol":[336,384],"k-kalkulator":[252,359],"k-koin":[263,451],"k-laptop":[390,322],"k-lebaran":[275,391],"k-mahkota":[275,383],"k-mikir":[250,432],"k-natal":[263,417],"k-ngintip":[307,270],"k-nyasar":[416,371],"k-pasangan":[422,347],"k-patungan":[426,337],"k-payung":[374,417],"k-perisai":[260,360],"k-pindahan":[311,380],"k-santai":[413,343],"k-sekolah":[274,379],"k-surat":[256,369],"k-tahunbaru":[385,432],"k-tidur":[365,383],"s-harta":[323,437],"s-kota":[810,905],"s-natal":[910,862],"s-siram":[567,554]};
// ilu(nama, lebar, { box: kotak persegi, cls, st, alt, eager })
// ilustrasi gaya baru (krem + satu warna aksen): aksennya ikut palet, file per palet ilus/<nama>-<palet>.webp
const PALV = new Set(["i-anak", "i-belanja", "i-bonus", "i-celengan", "i-dompet", "i-hobi", "i-hp", "i-jajan", "i-kado", "i-kalender", "i-kartu", "i-kirim", "i-koper", "i-kunci", "i-langganan", "i-makan", "i-motor", "i-pindah", "i-pribadi", "i-rawat", "i-roket", "i-rumah", "i-sehat", "i-struk", "i-talangan", "i-timbangan", "i-transport", "i-uang", "i-usaha", "k-belanja", "k-bendera", "k-buang", "k-cari", "k-hore", "k-hp", "k-jempol", "k-kalkulator", "k-laptop", "k-lebaran", "k-mahkota", "k-mikir", "k-natal", "k-nyasar", "k-pasangan", "k-patungan", "k-payung", "k-perisai", "k-santai", "k-sekolah", "k-surat", "s-harta"]);
function ilu(n, w, o = {}) {
  const z = ILS[n]; if (!z) return '';
  const pl = S && typeof PALS !== 'undefined' && PALS[S.pal] ? S.pal : 'biru', f = PALV.has(n) && pl !== 'biru' ? n + '-' + pl : n;
  const h = o.box ? w : Math.round(w * z[1] / z[0]);
  return `<img class="ilu${o.cls ? ' ' + o.cls : ''}" src="ilus/${f}.webp" width="${w}" height="${h}" alt="${o.alt || ''}"${o.alt ? '' : ' aria-hidden="true"'}${o.st || o.box ? ` style="${o.box ? 'object-fit:contain;' : ''}${o.st || ''}"` : ''} loading="${o.eager ? 'eager' : 'lazy'}" decoding="async" draggable="false">`;
}
// empty state satu pola buat semua halaman: judul + satu kalimat di kiri, ilustrasi 3D di kanan sejajar judul, tombol rata kanan (maks 2).
// flat = di dalam kartu yang udah ada (tanpa latar sendiri). h = tinggi ilustrasi.
function emp({ ilu: n, t, s = '', act = [], h = 84, flat = false, cls = '' }) {
  const z = ILS[n], w = z ? Math.round(h * z[0] / z[1]) : 0;
  return `<div class="emp${flat ? ' flat' : ''}${act.length ? '' : ' no-act'}${cls ? ' ' + cls : ''}"><div class="emp-tx"><p class="emp-t">${t}</p>${s ? `<p class="emp-s">${s}</p>` : ''}</div>${z ? ilu(n, w, { cls: 'emp-il' }) : ''}${act.length ? `<div class="emp-act">${act.slice(0, 2).join('')}</div>` : ''}</div>`;
}
// maskot hero: ngambang di kanan teks (bungkus teksnya pakai .hk-flow), tinggi h di laptop, mengecil di HP
const hkat = (n, h = 124) => ilu(n, Math.round(h * ILS[n][0] / ILS[n][1]), { cls: 'hk', eager: 1, st: `--hk:${h}px;--ar:${(ILS[n][0] / ILS[n][1]).toFixed(3)}` });
// ikon 3D per kategori bawaan. Kategori bikinan sendiri tetap pakai ikon garis.
const CAT3 = { makan: 'makan', belanja: 'belanja', transport: 'transport', tinggal: 'rumah', sehat: 'sehat', tagihan: 'struk', pulsa: 'hp', langganan: 'langganan', cicilan: 'kartu', asuransi: 'kunci', jajan: 'jajan', rawat: 'rawat', pribadi: 'pribadi', hobi: 'hobi', kirim: 'kirim', anak: 'anak', hadiah: 'kado', gaji: 'uang', proyek: 'koper', bonus: 'bonus', usaha: 'usaha', save: 'celengan', move: 'pindah', talangan: 'talangan', penyesuaian: 'timbangan' };
function tile(cat, s = 36, icon, color, solid) {
  const [, i, c] = CAT[cat] || ['', 'circle', '#6B7280'];
  const cls = { 28: ' t28', 40: ' t40', 44: ' t44', 48: ' t48', 56: ' t56', 64: ' t64' }[s] || '';
  const st = cls ? '' : `;width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px`;
  const i3 = !icon && CAT3[cat];
  if (i3) return `<span class="t t3${cls}${solid ? ' s' : ''}" style="--c:${color || c}${st}">${ilu('i-' + i3, Math.round(s * .78), { box: 1 })}</span>`;
  return `<span class="t${cls}${solid ? ' s' : ''}" style="--c:${color || c}${st}">${ic(icon || i, Math.round(s * .52), 2)}</span>`;
}
const itile = (icon, color, s = 36) => tile(null, s, icon, color);
function stile(i, c, s = 32) {
  return `<span style="width:${s}px;height:${s}px;flex:none;border-radius:${Math.round(s * .32)}px;display:grid;place-items:center;color:${/--brand/.test(c) ? 'var(--on-brand)' : '#fff'};background:linear-gradient(145deg,color-mix(in srgb,${c} 72%,#fff),${c});box-shadow:0 5px 12px color-mix(in srgb,${c} 32%,transparent),inset 0 1px 0 rgba(255,255,255,.35)">${ic(i, Math.round(s * .52), 2.1)}</span>`;
}
const li = (lead, title, sub = '', val = '', attrs = '') => `<div class="li"${attrs}>${lead}<div class="m"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${val}</div>`;
const lia = (href, lead, title, sub = '', val = '', st = '') => `<a class="li" href="${href}"${st ? ` style="${st}"` : ''}>${lead}<div class="m"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${val}</a>`;
const btn = (label, cls = 'p', o = {}) => {
  const i = o.icon ? ic(o.icon, o.is || 20, 2) : '';
  const st = o.style ? ` style="${o.style}"` : '';
  const a = o.act ? ` data-act="${o.act}"` : '';
  const d = o.data ? ' ' + Object.entries(o.data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ') : '';
  if (o.href) return `<a class="btn ${cls}" href="${o.href}"${st}${a}${d}>${i}${label}</a>`;
  return `<button type="button" class="btn ${cls}"${st}${a}${d}${o.disabled ? ' disabled' : ''}>${i}${label}</button>`;
};
const card = (inner, cls = '', style = '', tag = 'section') => `<${tag} class="card ${cls}" style="display:grid;gap:14px;align-content:start;${style}">${inner}</${tag}>`;
const ct = (t, right = '') => `<div class="ct"><h2>${t}</h2>${right}</div>`;
const more = (t, href) => `<a class="brand more" href="${href}" style="font-weight:600;font-size:14px">${t}</a>`;
const lst = (rows) => `<div class="lst">${rows}</div>`;
// angka uang berwarna (masuk hijau, keluar merah) selalu pakai tanda + atau minus (DS: jangan cuma ngandelin warna)
const stat = (lbl, v, note = '', cls = '') => `<div class="stat"><p class="cap" style="font-weight:500">${lbl}</p><p class="v ${cls}">${/^Rp/.test(v) && cls === 'in' ? '+' : /^Rp/.test(v) && cls === 'out' ? '-' : ''}${v}</p>${note ? `<p class="cap">${note}</p>` : ''}</div>`;
function head(title, sub = '', acts = '', back) {
  const b = back ? `<a class="back${back[2] ? ' back-s' : ''}" href="${back[1]}" style="margin:-10px 0 -4px">${ic('chevron-left', 18, 2.4)}${back[0]}</a>` : '';
  return `<div class="dk-h"><div>${b}<h1>${title}</h1>${sub ? `<p class="sub" style="margin-top:4px">${sub}</p>` : ''}</div><div class="acts">${acts}</div></div>`;
}
const pill = (t, on, act, data = {}) => `<button type="button" class="pill${on ? ' on' : ''}" data-act="${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} aria-pressed="${on ? 'true' : 'false'}">${t}</button>`;
const badge = (t, cls = 'ok', i) => `<span class="badge ${cls}">${i ? ic(i, 12, 2.4) : ''}${t}</span>`;
const sw = (on, act, label, data = {}) => `<input type="checkbox" class="gb-switch" data-act="${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}${on ? ' checked' : ''} aria-label="${esc(label)}">`;
const amtCls = (x) => x.k === 'in' ? 'in' : x.k === 'move' ? '' : 'out';
const amtTxt = (x) => (x.k === 'in' ? '+' : x.k === 'move' ? '' : '-') + rp(x.a).replace('-', '');
function txLead(x, s = 36) {
  if (x.bill) { const b = S.bills.find((b) => b.id === x.bill); if (b) return billLogo(b, s); }
  if (/^krl$/i.test(x.n) && x.cat === 'transport') return logo('krl', s);
  if (x.k === 'move') return itile('arrow-left-right', '#6B7280', s);
  return tile(x.cat, s);
}
function txSub(x, withDay) {
  const w = W(x.w); const t = W(x.to);
  // x.by: dibayarin temen (tanpa dompet) atau bayar utang ke temen (pindah tanpa dompet tujuan)
  const wn = x.k === 'move' ? `${w ? w.name : '?'} ke ${t ? t.name : x.by || '?'}` : (w ? w.name : !x.w && x.by ? 'Dibayarin ' + x.by : 'Dompet dihapus');
  return (withDay ? relDay(x.t) + ', ' : '') + hm(x.t) + ' · ' + esc(wn);
}
const txRow = (x, withDay) => `<a class="li" href="#transaksi-${x.id}">${txLead(x)}<div class="m"><b>${esc(x.n)}</b><span>${txSub(x, withDay)}</span></div><span class="v num ${amtCls(x)}">${amtTxt(x)}</span></a>`;

// ---------- grafik kecil ----------
function ring(p, top, bot, s = 76, light = true) {
  const r = s * .41, c = 2 * Math.PI * r, sw = s * .092;
  const tr = light ? 'var(--on-hero-2)' : 'var(--fill)', fg = light ? 'var(--on-brand)' : 'var(--brand-bar,var(--brand-mark))';
  return `<div${p >= 1 ? ' class="m-ring-full"' : ''} style="position:relative;width:${s}px;height:${s}px;flex:none;display:grid;place-items:center"><svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="position:absolute;inset:0;transform:rotate(-90deg)" aria-hidden="true"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${tr}" stroke-width="${sw}"/><circle class="m-ring" cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" style="--c:${c.toFixed(1)}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(1, Math.max(0, p)))).toFixed(1)}"/></svg><b style="font-size:15px;line-height:16px;text-align:center;position:relative">${top}<small style="display:block;font-weight:500;font-size:12px;opacity:.8">${bot}</small></b></div>`;
}
const shortAmt = (v) => v >= 1e6 ? String(+(v / 1e6).toFixed(1)).replace('.', ',') + 'jt' : v ? Math.round(v / 1e3) + 'rb' : '0';
const sq = (c) => `<i style="width:10px;height:10px;border-radius:3px;background:${c};display:inline-block"></i>`;
function spark(vals, goodUp = true, delta = '') {
  const W_ = 44, H = 22, mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1;
  const pts = vals.map((v, i) => [2 + i * (W_ - 4) / (vals.length - 1), H - 3 - (v - mn) / rg * (H - 6)]);
  const up = vals[vals.length - 1] >= vals[0], good = up === goodUp, c = good ? 'var(--positive)' : 'var(--warning)';
  const p = pts.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' '), [lx, ly] = pts[pts.length - 1];
  return `<span class="spk" style="display:grid;justify-items:center;gap:1px;flex:none"><svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" aria-hidden="true"><polygon points="2,${H} ${p} ${lx.toFixed(1)},${H}" fill="${c}" opacity=".12"/><polyline points="${p}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.4" fill="${c}"/></svg>${delta ? `<span style="font-size:12px;font-weight:600;color:${c}">${up ? '▲' : '▼'} ${delta}</span>` : ''}</span>`;
}

// ---------- kartu dompet ----------
// warna tulisan di kartu dompet: putih atau hitam, pilih yang kontrasnya paling aman di semua titik gradien (DS: teks 4.5:1)
function inkOn(bg) {
  // balikin [gradien, warna tulisan]. Warna brand dipertahanin, titik gradien yang kurang kontras digeser dikit (terang/gelap) sampai 4.5:1
  const hx = bg.match(/#[0-9a-f]{6}/gi) || []; if (!hx.length) return [bg, '#fff', 'rgba(0,0,0,.18)'];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const W = [255, 255, 255], K = [17, 17, 19];
  const minC = (ink) => Math.min(...hx.map((h) => cr(rgb(h), ink)));
  const ink = minC(W) >= minC(K) ? W : K, to = ink === W ? [0, 0, 0] : [255, 255, 255];
  const fix = (h) => { let c = rgb(h); for (let t = 0; t < 40 && cr(c, ink) < 4.6; t++) c = c.map((v, k) => Math.round(v + (to[k] - v) * .04)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  return [bg.replace(/#[0-9a-f]{6}/gi, fix), ink === W ? '#fff' : '#111113', ink === W ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.4)'];
}
function wcard(w, o = {}) {
  const h = o.h || 214, front = o.front !== false;
  const [bg0, mot] = w.custom ? [`linear-gradient(135deg,${w.c1} 0%,${w.c2} 100%)`, 'umum'] : (WC[w.brand] || ['linear-gradient(135deg,#4a4a52,#1f1f24)', 'umum']);
  const [bg, ink, chipBg] = inkOn(bg0);
  const pct = o.pct ?? '';
  const duo = typeof duoW === 'function' && duoW(w.id); // dompet bareng: inisial pasangan nempel di logo
  const top = `<div style="position:relative;display:flex;align-items:center;gap:12px;padding:15px 16px 0">${duo ? `<span style="position:relative;flex:none" title="Dompet bareng ${esc(S.duo.name)}">${logoInv(w, 38)}<span class="p5-av b" style="position:absolute;right:-6px;bottom:-6px;width:20px;height:20px;font-size:11px;box-shadow:0 0 0 2px rgba(255,255,255,.92)">${esc((S.duo.name || '?')[0])}</span></span>` : logoInv(w, 38)}<div style="flex:1;min-width:0;display:grid"><b style="font-size:17px;line-height:22px">${esc(w.name)}</b><span style="font-size:12px;line-height:17px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.sub ?? w.sub ?? '')}</span></div><b class="num" style="font-size:17px;letter-spacing:-.01em;text-shadow:0 1px 3px rgba(0,0,0,.18)">${o.hide ? 'Rp•••••' : rp(w.bal)}</b></div>`;
  let bot = '';
  if (front) {
    let mid = '';
    if (w.brand === 'bca' && !w.custom) mid = `<span style="position:absolute;left:18px;top:88px;width:42px;height:31px;border-radius:7px;background:linear-gradient(135deg,#F6DC9A,#C8A04A);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)"><i style="position:absolute;inset:9px 0;border-top:1px solid rgba(0,0,0,.2);border-bottom:1px solid rgba(0,0,0,.2)"></i></span>`;
    if (!w.custom && IMPRINT[w.brand]) { const [v, ww, y] = IMPRINT[w.brand]; mid += `<span aria-hidden="true" style="position:absolute;right:18px;top:${y}px;opacity:.92;filter:drop-shadow(0 1px 2px rgba(0,0,0,.18))">${lgsvg(v, ww)}</span>`; }
    if (w.custom) mid += `<span aria-hidden="true" style="position:absolute;right:16px;top:62px;font-size:64px;line-height:1;font-weight:800;letter-spacing:-.04em;opacity:.16">${esc(w.init)}</span>`;
    const orn = w.brand === 'kmt' ? ic('nfc', 22, 2, ' style="opacity:.85"') : '';
    bot = `${mid}<div style="position:absolute;left:16px;right:16px;bottom:14px;display:flex;align-items:center;gap:8px"><span style="font-size:12px;font-weight:600;padding:4px 10px;border-radius:var(--radius-sm);background:${chipBg}">${w.custom ? 'Kartu buatanmu' : WTYPE[w.type] || ''}</span>${duo ? `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:4px 10px;border-radius:var(--radius-sm);background:${chipBg}">${ic('users', 13, 2.2)}Bareng ${esc(S.duo.name)}</span>` : ''}<span style="flex:1"></span>${orn}<span style="font-size:13px;font-weight:600;opacity:.92">${pct}</span></div>`;
  }
  const mt = o.overlap ? `margin-top:-${h - o.overlap}px;` : '';
  const tag = o.href ? 'a' : 'div';
  return `<${tag}${o.href ? ` href="${o.href}"` : ''} aria-label="${esc(w.name)}, saldo ${rp(w.bal)}" style="display:block;position:relative;height:${h}px;${mt}border-radius:22px;overflow:hidden;color:${ink};text-decoration:none;background:${bg};box-shadow:0 -6px 18px rgba(0,0,0,.14),0 10px 24px rgba(0,0,0,.10)"><svg viewBox="0 0 358 214" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%">${MOTIF[mot]()}</svg><span aria-hidden="true" style="position:absolute;inset:0;border-radius:inherit;background:linear-gradient(140deg,rgba(255,255,255,.24) 0%,rgba(255,255,255,0) 38%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),inset 0 1px 0 rgba(255,255,255,.4)"></span>${top}${bot}</${tag}>`;
}

// ---------- gaya biru gamager (Menu, Akun, Pro) ----------
const NOISE = 'url(data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .42 0 0 0 -.1'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>").replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';
// hero DS: gradien dari hero-2 ke hero, ikut palet. Tanpa cahaya terang di belakang teks biar kontrasnya kejaga
const BLUE = `${NOISE},linear-gradient(180deg,var(--hero-2) 0%,var(--hero) 60%)`;
const BLUE_CARD = `${NOISE},linear-gradient(150deg,var(--hero-2) 0%,var(--hero) 62%)`;
const GLASS = '--lq:1;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.06));box-shadow:inset 1.5px 1.5px 0 -.5px rgba(255,255,255,.9),inset -1px -1px 0 rgba(255,255,255,.36),inset 0 0 0 1px rgba(255,255,255,.2),inset 0 10px 18px -12px rgba(255,255,255,.5),0 8px 18px -10px rgba(16,16,24,.45)';
const orn = {
  dots: (pos, w = 240, h = 260, at = '100% 0%') => `<span aria-hidden="true" style="position:absolute;${pos};width:${w}px;height:${h}px;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 17px,rgba(255,255,255,.17) 17px 18px),repeating-linear-gradient(90deg,transparent 0 71px,rgba(255,255,255,.08) 71px 72px);-webkit-mask-image:radial-gradient(circle at ${at},#000 0%,transparent 70%);mask-image:radial-gradient(circle at ${at},#000 0%,transparent 70%)"></span>`,
  spark: (pos, s, col, op = 1) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" style="position:absolute;${pos};opacity:${op};pointer-events:none"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" style="fill:${col}"/></svg>`,
  rings: (pos, s, op = .16) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 100 100" style="position:absolute;${pos};pointer-events:none"><circle cx="50" cy="50" r="49" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width=".7"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-opacity="${(op * .8).toFixed(2)}" stroke-width=".7" stroke-dasharray="2 3"/><circle cx="50" cy="50" r="23" fill="none" stroke="#fff" stroke-opacity="${(op * .6).toFixed(2)}" stroke-width=".7"/></svg>`,
  coin: (pos, s, rot = -14, blush) => `<span aria-hidden="true" style="position:absolute;${pos};width:${s}px;height:${s}px;border-radius:50%;transform:rotate(${rot}deg);display:grid;place-items:center;background:linear-gradient(145deg,#f6ddd2,#d9a993);color:#7a4a37;font-weight:800;font-size:${Math.round(s * .3)}px;letter-spacing:-.02em;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6),inset 0 -3px 0 rgba(0,0,0,.08),0 10px 22px rgba(3,30,80,.22);pointer-events:none">Rp</span>`,
  squiggle: (pos, w, col, op = .8) => `<svg aria-hidden="true" width="${w}" height="18" viewBox="0 0 120 18" style="position:absolute;${pos};opacity:${op};pointer-events:none"><path d="M2 9c8-9 12 9 20 0s12 9 20 0 12 9 20 0 12 9 20 0 12 9 20 0 12 9 16 0" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
};
function tint(c, a) { c = c.replace('#', ''); const v = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16)); return '#' + v.map((x) => Math.round(255 - (255 - x) * a).toString(16).padStart(2, '0')).join(''); }
function shade(c, a = .82) { c = c.replace('#', ''); return '#' + [0, 2, 4].map((i) => Math.round(parseInt(c.substr(i, 2), 16) * a).toString(16).padStart(2, '0')).join(''); }

// ---------- paket Pro: label kecil di tempatnya, bukan popup ----------
const planName = () => ({ trial: 'Pro, masa coba', pro: 'Pro', habis: 'Gratis, masa coba habis' }[S.user.plan] || 'Paket gratis');
const proBadge = () => '<span class="badge pro">Pro</span>';
// kartu ajakan Pro yang nempel di tempat fiturnya. o: { icon, cta, href, compact }
function proCard(title, desc, o = {}) {
  return `<div class="card pro-card${o.mid ? ' pc-m' : ''}" style="display:grid;gap:10px;position:relative;overflow:hidden;background:${BLUE_CARD};color:var(--on-brand);box-shadow:0 12px 26px rgba(var(--hero-rgb),.22)">`
    + `${orn.dots('right:0;top:0', 180, 110)}<div class="row" style="gap:10px;position:relative;align-items:flex-start">${o.icon ? `<span style="width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;${GLASS}">${ic(o.icon, 19, 2)}</span>` : ''}`
    + `<div style="flex:1;min-width:0"><span class="badge pro">Pro</span><b style="display:block;font-size:17px;line-height:22px;margin-top:6px">${title}</b><p style="font-size:14px;line-height:19px;color:var(--on-hero-2);margin-top:2px">${desc}</p></div></div>${o.mid || ''}`
    + `<div class="row pc-cta" style="gap:10px 16px;position:relative;flex-wrap:wrap;justify-content:space-between"><span style="font-size:13px;line-height:18px;color:var(--on-hero-2);flex:1 1 150px;min-width:0">${rb(PRICE.bulan)} sebulan, atau ${rb(PRICE.tahun)} setahun</span><a class="btn sm" href="${o.href || '#pro'}" style="background:#fff;color:var(--brand-ink);min-height:38px;margin-left:auto;flex:none">${o.cta || (trialOver() ? 'Lanjut Pro' : 'Coba Pro 7 hari')}</a></div></div>`;
}
// ajakan Pro versi ringkas: satu baris (ikon, judul, satu kalimat, tombol). Di HP tombolnya turun penuh selebar kartu
function proSlim(title, desc, o = {}) {
  return `<div class="card pro-card pro-slim" style="position:relative;overflow:hidden;background:${BLUE_CARD};color:var(--on-brand);box-shadow:0 12px 26px rgba(var(--hero-rgb),.22)">${orn.dots('right:0;top:0', 180, 110)}`
    + `<div class="ps-in">${o.icon ? `<span class="ps-ic" style="${GLASS}">${ic(o.icon, 19, 2)}</span>` : ''}<div class="ps-tx"><b>${title}<span class="badge pro">Pro</span></b><p>${desc}</p></div>`
    + `<a class="btn sm ps-cta" href="${o.href || '#pro'}">${o.cta || (trialOver() ? 'Lanjut Pro' : 'Coba Pro 7 hari')}</a></div></div>`;
}
// baris kecil buat item yang lewat batas Gratis
const lockNote = (t = 'Baca-saja di paket gratis') => `<span class="badge" style="background:var(--fill);color:var(--ink-2)">${ic('lock', 12, 2.4)}${t}</span>`;
