/* Gaboncosplis: fitur fase 1b bagian B. Patungan, kata baru di Catat, Transaksi rutin */
'use strict';

// ---------- bantuan umum ----------
const P8 = { pre: null, open: null, undo: {} }; // pre: isian awal form rutin, open: bagian yang dibuka di halaman orang
const P8C = ['#257de0', '#D9447E', '#0E8F6E', '#E8590C', '#6741D9', '#0F8BA0', '#B45309', '#C2255C'];
const p8sum = (a, f = (x) => x) => a.reduce((s, x) => s + (f(x) || 0), 0);
const p8first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const p8bank = () => S.wallets.find((w) => w.type === 'bank' && !w.simpan) || S.wallets.find((w) => !isCardW(w)) || S.wallets[0];
const p8day = (k) => Math.max(0, Math.floor(k / 500) * 500);
const talKey = (who) => String(who || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
const waLink = (msg) => 'https://wa.me/?text=' + encodeURIComponent(msg);
// temen yang udah pakai Gaboncosplis (gabung lewat grup atau undangan). Cuma mereka yang bisa ditagih, pengingatnya masuk ke app mereka
const onApp = (who) => (S.onApp || ['sari', 'dimas', 'bima', 'tika', 'rani']).includes(talKey(who));
ACT.p8Tagih = (el) => {
  const p = talByPerson().find((x) => x.key === el.dataset.k); if (!p) return;
  S.tagihAt = { ...(S.tagihAt || {}), [p.key]: iso(new Date()) }; save();
  toast(`Pengingat kekirim ke ${p8first(p.who)} di Gaboncosplis`, null, 'bell'); return 'render';
};
const gjW = () => (isVar() ? 'akhir bulan' : 'gajian');
const p8imp = (t) => `<span class="p8-imp">${t}</span>`; // baris efek Catat yang boleh kepotong ke bawah
function pav(name, s = 36, st = '') { // bulatan inisial temen, warnanya tetap per nama
  const n = String(name || '?').trim() || '?'; let h = 0; for (const c of n.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `<span class="p8-av" style="--c:${P8C[h % P8C.length]};width:${s}px;height:${s}px;font-size:${Math.round(s * .42)}px${st ? ';' + st : ''}" aria-hidden="true">${esc(n[0].toUpperCase())}</span>`;
}
function p8hero(label, big, sub = '', extra = '', o = {}) {
  return `<section class="p8-hero${o.cls ? ' ' + o.cls : ''}" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 180)}${o.orn ?? orn.coin('right:22px;top:20px', 52, -14, true)}`
    + `<div class="p8-hl">${label}</div><p class="p8-hb${o.small ? ' s' : ''}">${big}</p>${sub ? `<p class="p8-hs">${sub}</p>` : ''}${extra}</section>`;
}
const p8chip = (i, l, v) => `<div class="p8-chip" style="${GLASS}"><span class="p8-ci">${ic(i, 15, 2.2)}</span><span><small>${l}</small><b class="num">${v}</b></span></div>`;
ACT.p8Ex = (el) => { openCatat(el.dataset.t); };
ACT.p8Copy = async (el) => {
  try { await navigator.clipboard.writeText(el.dataset.t); toast('Teksnya kesalin. Tinggal tempel di chat', null, 'clipboard-check'); }
  catch (e) { toast('Browser nggak ngizinin nyalin otomatis. Tahan teksnya buat nyalin manual', null, 'circle-alert'); }
};

// ==================== PATUNGAN ====================
const talOf = (p, dir) => p.items.filter((t) => t.dir === dir && t.st !== 'ikhlas' && talSisa(t) > 0).sort((a, b) => a.t.localeCompare(b.t));
function ppState(p) {
  const open = p.items.filter((t) => t.st !== 'ikhlas' && talSisa(t) > 0);
  if (!open.length) return p.items.every((t) => t.st === 'ikhlas') ? 'diikhlasin' : 'lunas';
  return open.some((t) => (t.paid || 0) > 0) ? 'sebagian' : 'belum';
}
const ST8 = { belum: ['Belum', 'n', 'clock'], sebagian: ['Sebagian', 'w', 'circle-dashed'], lunas: ['Lunas', 'ok', 'circle-check'], diikhlasin: ['Diikhlasin', 'n', 'heart-handshake'] };
const stBadge = (s) => badge(ST8[s][0], ST8[s][1], ST8[s][2]);
const txOf = (t) => t.tx && S.tx.find((x) => x.id === t.tx);
function talLine(t) {
  const first = p8first(t.who), st = talStatus(t), inn = t.dir === 'in', x = txOf(t);
  const sub = st === 'diikhlasin' ? 'Diikhlasin' : st === 'sebagian' ? `Sisa ${rb(talSisa(t))}` : st === 'lunas' ? (t.off ? 'Impas' : 'Lunas') : inn ? 'Kamu talangin' : 'Kamu ditalangin';
  const lead = itile(inn ? 'arrow-down-left' : 'arrow-up-right', inn ? '#2B8A3E' : '#E8590C', 32);
  const inner = `${lead}<div style="flex:1;min-width:0"><b class="p8-t1">${esc(t.n)}</b><p class="cap">${dm(t.t)} · ${sub}</p></div><div class="p8-r"><b class="num">${rb(t.a)}</b>${stBadge(st)}</div>`;
  return x ? `<a class="p8-it" href="#transaksi-${x.id}">${inner}</a>` : `<div class="p8-it">${inner}</div>`;
}
function tagihMsg(p) {
  const ins = talOf(p, 'in'), outs = talOf(p, 'out'), first = p8first(p.who), bank = p8bank();
  const what = ins.length === 1 ? `patungan ${ins[0].n.toLowerCase()} ${HARI[new Date(ins[0].t).getDay()]}` : `${ins.length} patungan kemarin`;
  let s = `Hai ${first}, ${what} `;
  if (outs.length) s += `kurang ${rb(p.din)}, dipotong ${outs.map((t) => t.n.toLowerCase()).join(', ')} ${rb(p.dout)} yang kamu bayarin, jadi tinggal ${rb(p.net)} ya.`;
  else if (ins.length === 1 && !ins[0].paid) s += `bagianmu ${rb(ins[0].a)} ya.`;
  else s += `${ins.some((t) => t.paid) ? 'kurang' : 'totalnya'} ${rb(p.din)} ya.`;
  return s + ` Bisa transfer ke ${bank ? bank.name : 'rekening'} ${S.user.name}. Makasih!`;
}
function ppSum(p) {
  const ins = talOf(p, 'in'), outs = talOf(p, 'out'), first = esc(p8first(p.who));
  if (ins.length && outs.length) return `Bersih, udah dipotong ${rb(p.dout)} yang ${first} talangin`;
  const open = ins.length ? ins : outs;
  if (!open.length) { const last = p.items.slice().sort((a, b) => b.t.localeCompare(a.t))[0]; return last ? `${esc(last.n)} · ${dm(last.t)}` : ''; }
  return open.length === 1 ? `${esc(open[0].n)} · ${dm(open[0].t)}` : `${open.length} patungan, terakhir ${dm(open[open.length - 1].t)}`;
}
function ppSub(p) { // baris kecil di bawah nama: singkat, detailnya ada di daftar bawahnya
  const ins = talOf(p, 'in'), outs = talOf(p, 'out'), n = ins.length + outs.length;
  if (ins.length && outs.length) return `Dipotong utangmu ${rb(p.dout)}`;
  return n ? `${n} patungan` : 'Beres';
}
function ppCard(p) {
  const st = ppState(p), shown = p.items.filter((t) => t.st !== 'ikhlas' && talSisa(t) > 0);
  const acts = p.net > 0
    ? `${onApp(p.who) ? btn('Tagih', 's sm', { icon: 'bell', is: 16, act: 'p8Tagih', data: { k: p.key } }) : ''}${btn('Udah dibayar', 's sm', { icon: 'circle-check', is: 16, act: 'p8PoGo', data: { k: p.key, m: 'bayar' } })}`
    : btn('Lunasin', 's sm', { icon: 'hand-coins', is: 16, act: 'p8PoGo', data: { k: p.key, m: 'bayar' } });
  return `<div class="p8-pp"><a class="p8-pph" href="#patungan-${p.key}">${pav(p.who, 44)}<div style="flex:1;min-width:0"><b class="p8-t1" style="font-size:17px">${esc(p.who)}</b><p class="cap">${ppSub(p)}</p></div>`
    + `<div class="p8-r"><b class="num" style="font-size:18px">${rb(Math.abs(p.net))}</b>${stBadge(st)}</div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3);flex:none"')}</a>`
    + `<div class="p8-its">${shown.map(talLine).join('')}</div><div class="p8-acts">${acts}</div></div>`;
}
function ptEmpty() {
  const step = (n, i, c, t, s) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 36)}<div style="flex:1"><b style="font-size:15px">${n}. ${t}</b><p class="cap">${s}</p></div></div>`;
  return `<div class="g12">`
    + p8hero(`${ic('users', 15, 2.2)}Patungan`, `Rp0<span> belum ada yang ditalangin</span>`, 'Bayarin temen dulu? Catat di sini, biar tau siapa yang belum bayar.',
      '', { cls: 'c7', orn: `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${['Bima', 'Tika', 'Yoga'].map((n) => pav(n, 38)).join('')}</span>` })
    + card(`<h2 class="h3">Cara kerjanya</h2>`
      + step(1, 'users', '#6741D9', 'Catat patungannya', 'Isi total sama siapa aja yang ikut.')
      + step(2, 'bell', '#0E8F6E', 'Tagih', 'Temen yang pakai Gaboncosplis dapet pengingat.')
      + step(3, 'circle-check', '#257de0', 'Tandain udah dibayar', 'Boleh sebagian. Jatahmu naik lagi.'), 'c5')
    + p8tip([['makan 300rb patungan sari ari', 'Bagi rata'], ['tiket 1,5jt talangin dimas', 'Nalangin'], ['bakso 60rb dibayarin sari', 'Ditalangin']], 'c12')
    + `</div>`;
}
// contoh kalimat yang bisa langsung diketik di kolom Catat (judul + baris kiri-kanan)
const p8tip = (rows, cls = '') => card(`<div><h2 class="h3">Bisa juga langsung diketik</h2><p class="cap" style="margin-top:2px">Tulis di kolom Catat paling atas. Klik contohnya buat nyoba.</p></div>`
  + rows.map(([t, d]) => `<button type="button" class="row ex p8-ex" data-act="p8Ex" data-t="${esc(t)}"><code>${esc(t)}</code><span class="cap">${d}</span></button>`).join(''), cls);
PAGES.patungan = () => {
  const all = talByPerson();
  const hd = head('Patungan', 'Yang kamu talangin dan yang nalangin kamu', btn('Patungan', 'p sm', { icon: 'plus', is: 16, href: '#patungan-baru' }))
    + (typeof p11tabs === 'function' ? p11tabs('orang') : ''); // tab Per orang | Grup (pages11.js)
  if (!all.length) return hd + ptEmpty();
  const din = all.filter((p) => p.net > 0), dout = all.filter((p) => p.net < 0), done = all.filter((p) => p.net === 0);
  const totIn = p8sum(din, (p) => p.net), totOut = p8sum(dout, (p) => -p.net);
  const offP = all.filter((p) => p.din > 0 && p.dout > 0), off = p8sum(offP, (p) => Math.min(p.din, p.dout));
  const back = p8sum((S.talangan || []).filter((t) => t.dir === 'in' && t.st !== 'ikhlas'), (t) => (t.paid || 0) - (t.off || 0));
  let big, sub;
  if (totIn > 0) {
    big = `${rb(totIn)}<span> masih di ${din.length} temen</span>`;
    sub = off ? `Udah dipotong utangmu ${rb(off)} ke ${esc(offP.map((p) => p8first(p.who)).join(', '))}. Jatahmu naik lagi pas mereka bayar.` : 'Jatahmu naik lagi pas mereka bayar.';
  } else if (totOut > 0) { big = `${rb(totOut)}<span> kamu utang ke ${dout.length} temen</span>`; sub = 'Udah dipotong dari jatahmu, jadi nggak kepake jajan.'; }
  else { big = `Rp0<span> semua udah beres</span>`; sub = 'Nggak ada yang perlu ditagih.'; }
  const stack = din.length ? `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${din.slice(0, 4).map((p) => pav(p.who, 38)).join('')}</span>` : null;
  const hero = p8hero(`${ic('users', 15, 2.2)}Di temen`, big, sub, `<div class="p8-chips">${p8chip('hand-coins', 'Udah balik', rb(back))}${p8chip('arrow-up-right', 'Kamu utang', rb(totOut))}${typeof p11chip === 'function' ? p11chip() : ''}</div>`, { orn: stack ?? undefined });
  const inCard = card(ct('Di temen', `<span class="cap num">${rb(totIn)}</span>`) + `<p class="cap" style="margin-top:-6px">Temen yang belum bayar ke kamu.</p>`
    + (din.length ? din.map(ppCard).join('') : `<div class="empty">${ic('circle-check', 20, 2, ' style="color:var(--positive)"')}<span>Nggak ada temen yang utang ke kamu.</span></div>`));
  const offNote = offP.filter((p) => p.net > 0).map((p) => { const o = talOf(p, 'out'); return `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('arrow-left-right', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${esc(o.map((t) => t.n).join(', '))} ${rb(p.dout)} udah dipotong dari utang ${esc(p8first(p.who))}.</span></p>`; }).join('');
  const outCard = card(ct('Ke temen', `<span class="cap num">${rb(totOut)}</span>`)
    + (dout.length ? dout.map(ppCard).join('') : `<div class="empty">${ic('circle-check', 20, 2, ' style="color:var(--positive)"')}<span>Kamu nggak lagi utang ke siapa-siapa.</span></div>`)
    + offNote + `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('lock', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Utang ke temen dipotong dari jatahmu sampai lunas.</span></p>`);
  const doneCard = done.length ? card(ct('Udah beres') + lst(done.slice(0, 6).map((p) => lia(`#patungan-${p.key}`, pav(p.who, 36), esc(p.who), ppSum(p), `<span class="v">${stBadge(ppState(p))}</span>`)).join(''))) : '';
  const tip = p8tip([['makan 300rb patungan sari ari', 'Bagi rata'], [`${p8first(din[0]?.who || 'sari').toLowerCase()} bayar 50rb`, 'Temen bayar'], ['bakso 60rb dibayarin sari', 'Ditalangin']], 'no-bal');
  const pp = period(), ptx = txIn(pp.start, pp.next).filter((x) => x.k === 'out' && x.tal && x.tal.length);
  const row = (i, c, t, s) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 34)}<div style="flex:1"><b style="font-size:15px">${t}</b><p class="cap">${s}</p></div></div>`;
  const eff = card(`<h2 class="h3">Efek ke jatahmu</h2>`
    + row('wallet', '#257de0', 'Pas kamu nalangin', 'Jatah turun dulu, biar aman kalau temen telat bayar.')
    + row('trending-up', '#2B8A3E', 'Pas temen bayar', 'Jatah naik lagi. Bukan pemasukan.')
    + row('chart-pie', '#6741D9', 'Di Budget dan Laporan', ptx.length ? `Cuma bagianmu: ${rb(p8sum(ptx, own))} dari ${rb(p8sum(ptx, (x) => x.a))}.` : 'Cuma bagianmu yang dihitung.'));
  return hd + `<div class="p8-g"><div class="c7 p8-col">${hero}${inCard}</div><div class="c5 p8-col">${outCard}${eff}${doneCard}${tip}</div></div>`;
};
ACT.p8PoGo = (el) => { P8.open = el.dataset.m; go('patungan-' + el.dataset.k); };

// ---------- halaman satu orang ----------
function talSettle(key, amount, wid) { // saling potong dulu, sisanya uang yang pindah. Balikin fungsi urungkan
  const p = talByPerson().find((x) => x.key === key); if (!p) return null;
  const snap = JSON.parse(JSON.stringify(S.talangan)), made = [], first = p8first(p.who);
  const ins = talOf(p, 'in'), outs = talOf(p, 'out');
  const cut = (list, v) => { for (const t of list) { if (v <= 0) break; const k = Math.min(v, talSisa(t)); t.paid = (t.paid || 0) + k; t.off = (t.off || 0) + k; v -= k; if (talSisa(t) <= 0) t.st = 'lunas'; } };
  const off = Math.min(p8sum(ins, talSisa), p8sum(outs, talSisa));
  if (off > 0) { cut(ins, off); cut(outs, off); }
  const dir = p.net >= 0 ? 'in' : 'out';
  let v = amount;
  for (const t of (dir === 'in' ? ins : outs).filter((t) => talSisa(t) > 0)) {
    if (v <= 0) break;
    const k = Math.min(v, talSisa(t)); t.paid = (t.paid || 0) + k; if (talSisa(t) <= 0) t.st = 'lunas';
    // temen bayar: uang masuk tapi bukan pemasukan. Kamu bayar: pindah saldo ke temen, jatah nggak berubah (utangnya udah dikunci)
    const x = addTx(dir === 'in' ? { k: 'in', a: k, cat: 'talangan', w: wid, n: `${first} bayar patungan`, talPay: t.id } : { k: 'move', a: k, cat: 'talangan', w: wid, n: `Bayar ke ${first}`, talPay: t.id, by: p.who });
    made.push(x.id); v -= k;
  }
  save();
  return { off, undo: () => { made.forEach(removeTx); S.talangan = snap; } };
}
function talIkhlas(key) {
  const p = talByPerson().find((x) => x.key === key); if (!p) return null;
  const snap = JSON.parse(JSON.stringify(S.talangan)), mines = [];
  const ins = talOf(p, 'in'), outs = talOf(p, 'out');
  const off = Math.min(p8sum(ins, talSisa), p8sum(outs, talSisa));
  const cut = (list, v) => { for (const t of list) { if (v <= 0) break; const k = Math.min(v, talSisa(t)); t.paid = (t.paid || 0) + k; t.off = (t.off || 0) + k; v -= k; if (talSisa(t) <= 0) t.st = 'lunas'; } };
  if (off > 0) { cut(ins, off); cut(outs, off); }
  let sum = 0;
  ins.filter((t) => talSisa(t) > 0).forEach((t) => {
    // talangan jadi pengeluaran di kategori aslinya: bagianmu di transaksi asal nambah. Saldo udah turun dari awal, jadi jatah nggak turun lagi
    const x = txOf(t), s = talSisa(t); sum += s; t.st = 'ikhlas'; t.ikhlas = s;
    if (x) { mines.push([x, x.mine]); x.mine = (x.mine ?? 0) + s; }
  });
  save();
  return { sum, undo: () => { S.talangan = snap; mines.forEach(([x, m]) => { if (m === undefined) delete x.mine; else x.mine = m; }); } };
}
function poTagih(p) {
  if (!onApp(p.who)) return ''; // temen yang nggak pakai Gaboncosplis nggak bisa ditagih dari sini
  const first = esc(p8first(p.who)), at = (S.tagihAt || {})[p.key];
  return card(`<div><h2 class="h3">Tagih ${first}</h2><p class="cap" style="margin-top:2px">${first} juga pakai Gaboncosplis, pengingatnya masuk ke app dia.</p></div>`
    + `<div class="p8-msg">${esc(tagihMsg(p))}</div>`
    + `<div class="p8-acts">${btn(at ? 'Ingetin lagi' : 'Kirim pengingat', 'p sm', { icon: 'bell', is: 16, act: 'p8Tagih', data: { k: p.key } })}${at ? `<span class="cap">Terakhir ${relDay(at)}</span>` : ''}</div>`);
}
function poBayar(p, hi) {
  const first = esc(p8first(p.who)), inn = p.net > 0, max = Math.abs(p.net), off = Math.min(p.din, p.dout);
  if (UI['po.a'] == null) UI['po.a'] = String(max);
  const wo = S.wallets.filter((w) => !isCardW(w)).map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const res = () => {
    const a = Math.min(max, numIn(val('po.a', max))), J = jatah(), left = max - a;
    const d = p8day((J.free + (inn ? a : 0) + off) / Math.max(1, J.p.left));
    const st = left <= 0 ? 'Lunas' : `Sebagian, sisa ${rb(left)}`;
    return `<div class="p8-res"><div class="between"><span class="cap">Statusnya jadi</span><b>${st}</b></div>`
      + (inn ? `<div class="between"><span class="cap">Jatah harian jadi</span><b class="num">${rb(d)}</b></div><p class="cap">Uang balik dari temen nggak dihitung pemasukan.</p>`
        : `<p class="cap">Kecatat sebagai pindah saldo ke ${first}. Jatah nggak berubah, utangnya udah dikunci dari awal.</p>`) + '</div>';
  };
  return card(`<div><h2 class="h3">${inn ? `${first} udah bayar?` : `Lunasin ke ${first}`}</h2><p class="cap" style="margin-top:2px">${inn ? `Catat pas ${first} transfer. Boleh sebagian.` : 'Catat pas kamu udah transfer. Boleh dicicil.'}</p></div>`
    + `<div class="g2" style="gap:14px">${fld(inn ? 'Masuk ke' : 'Dibayar dari', `<label class="inp fsel-w">${selectBox('po.w', wo, val('po.w', p8bank().id), inn ? 'Masuk ke dompet' : 'Dibayar dari dompet')}</label>`)}${fld('Nominal', moneyIn('po.a', '0', false, 'Nominal'))}</div>`
    + `<div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="pill" data-act="pick" data-k="po.a" data-v="${max}" data-money="1">Semua ${rb(max)}</button>${max >= 20000 ? `<button type="button" class="pill" data-act="pick" data-k="po.a" data-v="${Math.round(max / 2 / 1000) * 1000}" data-money="1">Separuh ${rb(Math.round(max / 2 / 1000) * 1000)}</button>` : ''}</div>`
    + (off ? `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('arrow-left-right', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${rb(off)} yang ${inn ? `kamu utang ke ${first}` : `${first} utang ke kamu`} ikut dipotong, jadi tinggal ${rb(max)}.</span></p>` : '')
    + live('por', res) + btn(inn ? `Catat ${first} bayar` : 'Catat udah dibayar', 'p', { act: 'p8PoPay', data: { k: p.key } }), hi ? 'p8-hi' : '');
}
function poIkhlas(p) {
  const first = esc(p8first(p.who)), ins = talOf(p, 'in');
  const cats = [...new Set(ins.map((t) => txOf(t)?.cat).filter(Boolean))].map((c) => CAT[c]?.[0].toLowerCase()).join(', ') || 'aslinya';
  const conf = val('po.m') === 'ikhlas';
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('heart-handshake', '#C2255C', 36)}<div style="flex:1"><h2 class="h3">Ikhlasin aja?</h2><p class="cap" style="margin-top:2px">Kalau ${first} nggak bakal bayar, sisa ${rb(p.net)} jadi pengeluaran ${esc(cats)} kamu. Jatah nggak turun lagi, uangnya udah keitung keluar dari awal.</p></div></div>`
    + (conf ? `<div class="p8-conf"><b>Ikhlasin ${rb(p.net)} dari ${first}?</b><p class="cap">Statusnya jadi Diikhlasin. Riwayatnya tetap ada.</p><div class="p8-acts">${btn('Batal', 's sm', { act: 'setr', data: { k: 'po.m', v: '' } })}${btn(`Ya, ikhlasin ${rb(p.net)}`, 'p sm', { act: 'p8PoIkhlas', data: { k: p.key } })}</div></div>`
      : btn(`Ikhlasin ${rb(p.net)}`, 's sm', { act: 'setr', data: { k: 'po.m', v: 'ikhlas' }, style: 'justify-self:end' })));
}
PAGES.patunganOrang = (key) => {
  const p = talByPerson().find((x) => x.key === key), back = ['Patungan', '#patungan'];
  if (!p) return head('Patungan', '', '', back) + `<div class="g12"><div class="c6">${card(`<p class="h3">Orangnya nggak ketemu</p><p class="cap">Mungkin talangannya udah dihapus.</p>${btn('Balik ke Patungan', 's', { href: '#patungan' })}`)}</div></div>`;
  if (P8.open) { UI['po.m'] = P8.open; P8.open = null; }
  const first = esc(p8first(p.who)), ins = talOf(p, 'in'), outs = talOf(p, 'out'), st = ppState(p);
  const big = p.net > 0 ? `${first} kurang <span class="num">${rb(p.net)}</span> ke kamu` : p.net < 0 ? `Kamu kurang <span class="num">${rb(-p.net)}</span> ke ${first}` : `Udah impas sama ${first}`;
  let sub;
  if (ins.length && outs.length) sub = p.net >= 0 ? `Sisa ${esc(ins.map((t) => t.n.toLowerCase()).join(', '))} ${rb(p.din)}, dipotong ${esc(outs.map((t) => t.n.toLowerCase()).join(', '))} ${rb(p.dout)} yang ${first} bayarin.` : `${esc(outs.map((t) => t.n).join(', '))} ${rb(p.dout)}, dipotong ${rb(p.din)} yang ${first} utang ke kamu.`;
  else if (ins.length) sub = ins.length === 1 ? `Sisa ${esc(ins[0].n.toLowerCase())} ${dm(ins[0].t)}${ins[0].paid ? `, udah balik ${rb(ins[0].paid)}` : ''}. Jatahmu naik lagi pas ${first} bayar.` : `Dari ${ins.length} patungan. Jatahmu naik lagi pas ${first} bayar.`;
  else if (outs.length) sub = `${esc(outs.map((t) => t.n).join(', '))} yang ${first} bayarin. Udah dikunci dari jatahmu sampai kamu lunasin.`;
  else sub = st === 'diikhlasin' ? 'Sisanya udah diikhlasin dan jadi pengeluaranmu.' : 'Semua talangan sama dia udah balik.';
  const hero = p8hero(`${pav(p.who, 30, 'box-shadow:0 0 0 2px rgba(255,255,255,.5)')}Patungan sama ${esc(p.who)}`, big, sub, `<div class="p8-chips">${stBadge(st)}</div>`, { small: true });
  const ids = new Set(p.items.map((t) => t.id)), pays = S.tx.filter((x) => x.talPay && ids.has(x.talPay));
  const items = p.items.slice().sort((a, b) => b.t.localeCompare(a.t));
  const rinci = card(ct('Rinciannya', `<span class="cap">${items.length} talangan</span>`) + `<div class="p8-its">${items.map(talLine).join('')}</div>`
    + (pays.length ? `<p class="lbl" style="margin:4px 0 -4px">Yang udah dibayar</p>${lst(pays.map((x) => txRow(x, true)).join(''))}` : ''));
  const right = [];
  const m = val('po.m');
  if (p.net > 0) {
    const pay = poBayar(p, m === 'bayar');
    if (m === 'bayar') right.push(pay, poTagih(p)); else right.push(poTagih(p), pay);
    right.push(poIkhlas(p));
  } else if (p.net < 0) right.push(poBayar(p, m === 'bayar'));
  else if (p.din > 0 && p.dout > 0) right.push(card(`<h2 class="h3">Saling potong</h2><p class="cap">${first} utang ${rb(p.din)} ke kamu, kamu juga utang ${rb(p.dout)}. Pas banget, tinggal diimpasin.</p>${btn('Impasin', 'p', { act: 'p8PoPay', data: { k: p.key, z: 1 } })}`));
  else right.push(card(`<div class="row" style="gap:12px">${stile('circle-check', '#2B8A3E', 36)}<div><h2 class="h3">Semua beres</h2><p class="cap">Nggak ada yang perlu ditagih atau dibayar.</p></div></div>${btn('Patungan baru', 's', { icon: 'plus', is: 18, href: '#patungan-baru' })}`));
  return head(esc(p.who), 'Patungan dan talangan', '', back) + `<div class="g12"><div class="c7 p8-col">${hero}${rinci}</div><div class="c5 p8-col">${right.join('')}</div></div>`;
};
ACT.p8PoPay = (el) => {
  const p = talByPerson().find((x) => x.key === el.dataset.k); if (!p) return;
  const first = p8first(p.who), max = Math.abs(p.net);
  const a = el.dataset.z ? 0 : numIn(val('po.a', max));
  if (!el.dataset.z && !a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (a > max) { toast(`Maksimal ${rb(max)} ya, segitu sisanya`, null, 'circle-alert'); return; }
  const r = talSettle(p.key, a, val('po.w', p8bank().id)); if (!r) return;
  const left = max - a;
  const msg = el.dataset.z ? `${esc(first)} sama kamu udah impas` : p.net > 0 ? `${esc(first)} bayar ${rb(a)}. ${left ? `Sisa ${rb(left)}` : 'Lunas'}` : `Kamu bayar ${rb(a)} ke ${esc(first)}. ${left ? `Sisa ${rb(left)}` : 'Lunas'}`;
  UI = {}; toast(msg, r.undo); return 'render';
};
ACT.p8PoIkhlas = (el) => {
  const p = talByPerson().find((x) => x.key === el.dataset.k); if (!p) return;
  const r = talIkhlas(p.key); if (!r) return;
  UI = {}; toast(`${rb(r.sum)} dari ${esc(p8first(p.who))} diikhlasin. Masuk pengeluaranmu`, r.undo, 'heart-handshake'); return 'render';
};

// ---------- form patungan baru ----------
function shareSplit(a, names, fix = {}, meFix = null, meZero = false) {
  // yang diisi sendiri tetap, sisanya dibagi rata ke yang belum diisi (termasuk kamu, kecuali ditalangin penuh)
  const fixed = p8sum(Object.values(fix)) + (meFix ?? 0);
  const free = names.map((_, i) => i).filter((i) => fix[i] == null), meFree = meFix == null && !meZero;
  const cnt = free.length + (meFree ? 1 : 0), rest = a - fixed;
  const each = cnt && rest > 0 ? Math.floor(rest / cnt / 500) * 500 : 0;
  const shares = names.map((_, i) => fix[i] ?? each);
  let mine = meFix ?? (meZero ? 0 : each);
  let diff = a - p8sum(shares) - mine;
  if (diff > 0 && meFree) { mine += diff; diff = 0; } else if (diff > 0 && free.length) { shares[free[0]] += diff; diff = 0; }
  return { shares, mine, diff };
}
function pbList() { // satu kolom per temen, diisi manual
  if (UI['pb.names'] != null) { const t = String(UI['pb.names']).split(/[,;]/).map((s) => s.trim()).filter(Boolean); t.forEach((n, i) => { UI['pb.nm.' + i] = n; }); UI['pb.nn'] = Math.max(2, t.length); delete UI['pb.names']; }
  if (UI['pb.nn'] == null) UI['pb.nn'] = 2;
  return Array.from({ length: UI['pb.nn'] }, (_, i) => String(UI['pb.nm.' + i] || ''));
}
function pbNames() { return pbList().map((s) => s.trim()).filter(Boolean).map(cap1); }
function pbCalc() {
  const a = numIn(val('pb.a')), nm = pbNames();
  const names = nm.length ? nm : Array.from({ length: Math.max(1, +val('pb.cnt', 4) - 1) }, (_, i) => 'Temen ' + (i + 1));
  const atur = val('pb.mode', 'rata') === 'atur', fix = {};
  let me = null;
  if (atur) { names.forEach((_, i) => { const v = UI['pb.sh.' + i]; if (v != null && String(v) !== '' && String(v) !== '0') fix[i] = numIn(v); }); const mv = UI['pb.sh.me']; if (mv != null && String(mv) !== '' && String(mv) !== '0') me = numIn(mv); }
  return { a, names, named: !!nm.length, ...shareSplit(a, names, fix, me) };
}
PAGES.patunganBaru = () => {
  const used = [...new Set((S.talangan || []).map((t) => t.who.trim()))];
  const wo = S.wallets.map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const who = () => {
    const c = pbCalc(), have = new Set(pbNames().map((n) => n.toLowerCase()));
    const sug = used.filter((n) => !have.has(n.toLowerCase())).slice(0, 6);
    let h = sug.length ? `<div class="row" style="gap:6px;flex-wrap:wrap"><span class="cap">Pernah patungan:</span>${sug.map((n) => `<button type="button" class="pill sm" data-act="p8PbAdd" data-n="${esc(n)}" style="padding-left:4px;min-height:30px">${pav(n, 22)}${esc(n)}</button>`).join('')}</div>` : '';
    if (!c.named) h += fld('Belum tau namanya? Berapa orang, termasuk kamu', `<label class="inp fsel-w">${selectBox('pb.cnt', Array.from({ length: 9 }, (_, i) => [String(i + 2), `${i + 2} orang`]), val('pb.cnt', '4'), 'Jumlah orang')}</label>`)
      + `<p class="cap">Talangannya dicatat atas nama Temen 1 sampai Temen ${c.names.length}. Namanya bisa diganti belakangan.</p>`;
    return h;
  };
  const people = () => {
    const c = pbCalc(); let h = '';
    if (val('pb.mode', 'rata') === 'atur') h +=`<div class="p8-sec"><p class="lbl" style="margin:0">Bagian tiap orang</p><p class="cap">Yang kosong ikut bagi rata.</p>`
      + [['me', 'Bagianmu', `<span class="p8-me">${ic('user-round', 16, 2)}</span>`], ...c.names.map((n, i) => [String(i), n, pav(n, 32)])]
        .map(([k, n, lead]) => `<div class="row" style="gap:10px">${lead}<b style="flex:1;min-width:0;font-size:15px" class="p8-t1">${esc(n)}</b><div style="width:170px">${moneyIn('pb.sh.' + k, 'Ikut rata', false, 'Bagian ' + n)}</div></div>`).join('') + '</div>';
    return h;
  };
  const result = () => {
    const c = pbCalc(), J = jatah(), tal = p8sum(c.shares);
    if (!c.a) return `<div class="p8-res" style="text-align:center;justify-items:center;padding:24px 10px">${itile('calculator', '#6B7280', 48)}<b>Isi totalnya dulu</b><p class="cap">Nanti kelihatan bagian tiap orang, plus efeknya ke jatahmu.</p></div>`;
    const row = (lead, n, v, sub = '') => `<div class="row" style="gap:10px">${lead}<div style="flex:1;min-width:0"><b class="p8-t1" style="font-size:15px">${n}</b>${sub ? `<p class="cap">${sub}</p>` : ''}</div><b class="num">${rp(v)}</b></div>`;
    const d = p8day((J.free - c.a) / Math.max(1, J.p.left));
    return `<div class="p8-sec">${row(`<span class="p8-me">${ic('user-round', 16, 2)}</span>`, 'Bagianmu', c.mine)}${c.names.map((n, i) => row(pav(n, 32), esc(n), c.shares[i])).join('')}</div>`
      + (c.diff ? `<div class="p8-warn">${ic('triangle-alert', 16, 2)}<span>${c.diff < 0 ? `Bagiannya kelebihan ${rb(-c.diff)} dari total` : `Masih kurang ${rb(c.diff)} biar pas sama total`}</span></div>` : '')
      + `<div class="p8-res"><div class="between"><span class="cap">Jadi talangan</span><b class="num">${rb(tal)} di ${c.names.length} temen</b></div><div class="between"><span class="cap">Jatah harian jadi</span><b class="num">${rb(d)}</b></div><p class="cap">Jatahmu naik lagi pas mereka bayar.</p></div>`
      + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: '#patungan', style: 'width:auto;padding:0 22px' })}${btn('Simpan patungan', 'p', { act: 'p8PbSave', style: 'width:auto;padding:0 22px', disabled: !!c.diff })}</div>`;
  };
  const mode = val('pb.mode', 'rata'), pbW = val('pb.w', S.lastWallet.makan && W(S.lastWallet.makan) ? S.lastWallet.makan : p8bank().id);
  return head('Patungan baru', 'Kamu yang bayar dulu, temen-temen nyusul', '', ['Patungan', '#patungan'])
    + `<div class="p8-g">` + card(fld('Totalnya', moneyIn('pb.a', '0', true, 'Total'))
      + `<div class="g2" style="gap:14px">${fld('Dibayar pakai', `<label class="inp fsel-w fsel-i"><span class="fsel-ic">${wlogo(pbW, 26, 8)}</span>${selectBox('pb.w', wo, pbW, 'Dompet')}</label>`)}${fld('Kategori', `<label class="inp fsel-w fsel-i"><span class="fsel-ic">${tile(val('pb.cat', 'makan'), 26)}</span>${selectBox('pb.cat', catOpts('out'), val('pb.cat', 'makan'), 'Kategori')}</label>`)}</div>`
      + fld('Buat apa', textIn('pb.n', 'misal: Makan bareng kantor', 'Buat apa', { max: 40 }))
      + fld('Patungan sama siapa', `<div class="p8-nms">${pbList().map((_, i) => textIn('pb.nm.' + i, `Nama temen ${i + 1}`, `Nama temen ${i + 1}`, { icon: 'user-round', max: 24 })).join('')}</div>`
        + `<button type="button" class="btn s sm p8-nmadd" data-act="p8PbMore">${ic('plus', 16, 2.2)}Tambah temen</button>`) + live('pbs', who, 'div', ' style="display:grid;gap:12px;margin-top:-4px"')
      + fld('Cara bagi', `<div class="ct-seg p8-seg2" role="radiogroup" aria-label="Cara bagi">${[['rata', 'Bagi rata'], ['atur', 'Atur sendiri']].map(([v, t]) => `<button type="button" role="radio" aria-checked="${mode === v}" data-act="setr" data-k="pb.mode" data-v="${v}"${mode === v ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`)
      + live('pbp', people, 'div', ' style="display:grid;gap:14px"'), 'c7')
    + card(`<h2 class="h3">Hasilnya</h2>` + live('pbr', result, 'div', ' style="display:grid;gap:14px"'), 'c5 p8-stick') + '</div>';
};
ACT.p8PbAdd = (el) => { const l = pbList(), i = l.findIndex((s) => !s.trim()); if (i >= 0) UI['pb.nm.' + i] = el.dataset.n; else { UI['pb.nm.' + l.length] = el.dataset.n; UI['pb.nn'] = l.length + 1; } return 'render'; };
ACT.p8PbMore = () => { const n = pbList().length; UI['pb.nn'] = n + 1; rerender(true); const el = document.querySelector(`[data-in="pb.nm.${n}"]`); if (el) el.focus(); };
ACT.p8PbSave = () => {
  const c = pbCalc();
  if (!c.a) { toast('Totalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (c.diff) { toast('Bagiannya belum pas sama total', null, 'circle-alert'); return; }
  const n = String(val('pb.n', '')).trim() || CAT[val('pb.cat', 'makan')][0];
  const x = addTx({ k: 'out', a: c.a, cat: val('pb.cat', 'makan'), w: val('pb.w', p8bank().id), n: cap1(n), mine: c.mine });
  x.tal = [];
  c.names.forEach((who, i) => { if (!(c.shares[i] > 0)) return; const id = 'tl' + uid(); S.talangan.push({ id, who, dir: 'in', a: c.shares[i], paid: 0, n: x.n, t: x.t, tx: x.id, st: 'buka' }); x.tal.push(id); });
  const ids = x.tal.slice(); S.lastWallet[x.cat] = x.w; save(); UI = {}; go('patungan');
  toast(`Patungan ${rb(c.a)} kecatat. ${rb(p8sum(c.shares))} ada di ${c.names.length} temen`, () => { removeTx(x.id); S.talangan = S.talangan.filter((t) => !ids.includes(t.id)); });
};

// ==================== CATAT: kata baru ====================
const CT_STOP = new Set(['pakai', 'pake', 'via', 'dari', 'buat', 'untuk', 'sama', 'ama', 'sm', 'dan', 'and', 'bareng', 'orang', 'org', 'temen', 'teman']);
function ctWords() {
  const ww = new Set(); walletAliases().forEach(([a]) => a.split(' ').forEach((w) => ww.add(w)));
  CAT_WORDS.forEach(([, w]) => w.split(' ').forEach((x) => ww.add(x)));
  IN_TRIGGERS.split(' ').forEach((x) => ww.add(x));
  ['kemarin', 'tadi', 'semalem', 'pagi', 'siang', 'sore', 'malem', 'malam', 'cicil', 'cicilan', 'patungan', 'talangin', 'dibayarin'].forEach((x) => ww.add(x));
  return ww;
}
function ctNames(s, kw) { // nama-nama setelah kata kunci; berhenti di nominal, dompet, kategori, atau kata waktu
  const w = s.trim().split(' '), i = w.findIndex((x) => kw.test(x)); if (i < 0) return null;
  const stop = ctWords(), names = []; let j = i + 1, num = 0;
  if (w[j] && /^\d{1,2}$/.test(w[j])) { num = +w[j]; j++; if (/^(orang|org)$/.test(w[j] || '')) j++; }
  else for (; j < w.length; j++) { const x = w[j]; if (CT_STOP.has(x)) continue; if (/\d|#/.test(x) || stop.has(x) || x.length < 2) break; names.push(cap1(x)); }
  return { names, num, s: ' ' + [...w.slice(0, i), ...w.slice(j)].join(' ') + ' ' };
}
// dipanggil parseOne (core.js) sebelum nominal dibaca: ambil kata baru, buang dari teks
function ctExtra(s) {
  const fx = {}; let hit = false;
  const tags = [...s.matchAll(/\s#([a-z0-9][a-z0-9_-]*)/g)].map((m) => m[1]);
  if (tags.length) { fx.tag = tags[0]; s = s.replace(/\s#[a-z0-9][a-z0-9_-]*/g, ' '); hit = true; }
  const cm = s.match(/\s(?:cicil|cicilan|nyicil|dicicil)\s*(\d{1,2})\s*(?:x|kali|bulan|bln)?(?=\s)/);
  if (cm) { fx.cicil = Math.max(2, Math.min(36, +cm[1])); s = s.replace(cm[0], ' '); hit = true; }
  const bm = s.match(/\s(?:dibayarin|dibayari|ditalangin|ditraktir)\s+(?:sama\s+|ama\s+|sm\s+|oleh\s+)?([a-z][a-z0-9]*)(?=\s)/);
  if (bm) { fx.by = cap1(bm[1]); s = s.replace(bm[0], ' '); hit = true; }
  const tg = ctNames(s, /^(talangin|nalangin|talangi|nalangi)$/);
  if (tg) { s = tg.s; hit = true; if (tg.names.length) { fx.pat = { names: tg.names }; fx.talangin = true; } }
  const pt = !tg && ctNames(s, /^(patungan|patungin|urunan)$/);
  if (pt) { s = pt.s; hit = true; fx.pat = { names: pt.names, num: pt.num }; }
  for (const nm of [...new Set((S.talangan || []).map((t) => t.who.trim()))]) {
    const re = new RegExp('\\s' + nm.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+(?:udah\\s+)?(?:bayar|transfer|tf|balikin|ngembaliin|bayarin)(?=\\s)');
    if (re.test(s)) { s = s.replace(re, ' '); fx.payBy = nm; hit = true; break; }
  }
  return hit ? { ...fx, s } : null;
}
// dipanggil parseOne di akhir: isi kolom transaksi dari kata yang kebaca
function ctApply(out, fx, said) {
  if (fx.tag) out.tag = fx.tag;
  if (fx.payBy) { out.k = 'in'; out.cat = 'talangan'; out.payBy = fx.payBy; out.n = `${p8first(fx.payBy)} bayar patungan`; if (!said) out.w = p8bank().id; return out; }
  if (out.k !== 'out') return out;
  if (fx.by) { out.by = fx.by; out.w = ''; }
  else if (fx.pat) {
    const names = fx.pat.names.length ? fx.pat.names : Array.from({ length: Math.max(0, (fx.pat.num || 0) - 1) }, (_, i) => 'Temen ' + (i + 1));
    out.pat = { names, num: fx.pat.num || 0, full: !!fx.talangin };
  }
  if (fx.cicil) out.cicil = fx.cicil;
  return out;
}
// titik dua = rincian satu transaksi: "superindo 850rb bca: oleh-oleh 600rb #mudik2027, sisanya dapur"
function ctSplitLine(g) {
  const ci = g.indexOf(':'), head = parseOne(g.slice(0, ci)); head.src = g.trim();
  if (head.k !== 'out' || !head.a) return head;
  const parts = g.slice(ci + 1).split(/,(?!\d)|\s+dan\s+(?=\D*\d)/i).map((x) => x.trim()).filter(Boolean);
  const lines = []; let rest = null;
  parts.forEach((pt) => {
    let s = ' ' + pt.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const tg = (s.match(/\s#([a-z0-9][a-z0-9_-]*)/) || [])[1]; s = s.replace(/\s#[a-z0-9][a-z0-9_-]*/g, ' ');
    const sis = /\s(sisanya|sisa|lainnya)\s/.test(s); s = s.replace(/\s(sisanya|sisa|lainnya)\s/, ' ');
    const am = parseAmount(s); if (am) s = s.replace(am.text, ' ');
    const cat = (CAT_WORDS.find(([, w]) => has(w, s)) || [head.cat])[0];
    const orig = pt.replace(/#[\w-]+/g, '').replace(/(^|\s)(sisanya|sisa|lainnya)(\s|$)/i, ' ').replace(am ? new RegExp(am.text.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : /$^/, ' ').replace(/\s+/g, ' ').trim();
    const l = { cat, a: am ? am.v : 0, n: cap1(orig) || CAT[cat][0], ...(tg ? { tag: tg } : {}) };
    if ((sis || !am) && !rest) rest = l; else lines.push(l);
  });
  const used = p8sum(lines, (l) => l.a);
  if (rest) { rest.a = Math.max(0, head.a - used); lines.push(rest); }
  else if (used < head.a) lines.push({ cat: head.cat, a: head.a - used, n: 'Lainnya' });
  head.split = lines.filter((l) => l.a > 0); head.splitOver = Math.max(0, used - head.a);
  return head;
}
// dipanggil ctRows (app.js): hitung bagianmu + talangan per orang, termasuk yang diubah manual
function ctPat(r, i) {
  if (!r.pat || !r.a || !r.pat.names.length) return r;
  const sh = (CT.ov[i] || {}).sh || {}, fix = {};
  r.pat.names.forEach((_, j) => { if (sh[j] != null) fix[j] = sh[j]; });
  const full = (CT.ov[i] || {}).full ?? r.pat.full; // pilihan "Aku ikut / Cuma nalangin" menang dari kata yang kebaca
  const res = shareSplit(r.a, r.pat.names, fix, full ? null : (sh.me ?? null), full);
  return { ...r, mine: res.mine, pat: { ...r.pat, full, shares: res.shares, diff: res.diff, atur: Object.keys(sh).length > 0 } };
}
document.addEventListener('input', (e) => {
  const el = e.target, d = el.dataset || {};
  if (d.p8sh) { const [i, j] = d.p8sh.split('|'); const o = (CT.ov[i] = CT.ov[i] || {}), sh = (o.sh = o.sh || {}); if (!el.value.trim()) delete sh[j]; else { sh[j] = numIn(el.value); el.value = fmtIn(sh[j]); } refreshLive(); }
  else if (d.p8rate) { const o = (CT.ov[d.p8rate] = CT.ov[d.p8rate] || {}); o.rate = el.value; refreshLive(); }
});
ACT.p8Full = (el) => { const o = (CT.ov[el.dataset.i] = CT.ov[el.dataset.i] || {}); o.full = el.dataset.m === 'tal'; delete o.sh; refreshLive(); };
ACT.p8ShReset = (el) => { const o = CT.ov[el.dataset.i]; if (o) delete o.sh; refreshLive(); };
ACT.p8Lc = (el) => { const [, , i, j] = el.dataset.k.split('.'); const o = (CT.ov[i] = CT.ov[i] || {}); o['lc' + j] = el.value; refreshLive(); };
const cicRate = (r) => { const v = parseFloat(String(r.rate ?? '').replace(',', '.')); return v > 0 && v < 20 ? v : 0; };
const cicAmt = (P, n, rate) => Math.round((P / n + P * rate / 100) / 100) * 100;
function cicStart(w) { return isCardW(w) ? tempoFor(w, cetakDate(w)) : addM(today(), 1); }
function cicEff(P, n, m) { // bunga efektif per bulan dari cicilan bunga flat (cari i yang bikin nilai sekarang = pokok)
  if (m * n <= P) return 0;
  let lo = 0, hi = 1; for (let k = 0; k < 60; k++) { const i = (lo + hi) / 2, pv = m * (1 - Math.pow(1 + i, -n)) / i; if (pv > P) lo = i; else hi = i; }
  return (lo + hi) / 2;
}
// "Jadiin rutin?": transaksi yang sama kecatat 3 bulan berturut-turut (bulan ini + 2 bulan sebelumnya)
function ruOffer(r) {
  if (r.k !== 'out' || !r.a || r.bill || r.pat || r.by || r.cicil || r.split) return null;
  const key = String(r.n || '').toLowerCase().trim(); if (key.length < 3) return null;
  if ((S.rutin || []).some((u) => { const n = u.n.toLowerCase(); return n.includes(key) || key.includes(n); })) return null;
  const T = today(), mk = (d) => d.getFullYear() * 12 + d.getMonth(), m0 = mk(T);
  const hits = S.tx.filter((x) => x.k === 'out' && !x.bill && String(x.n).toLowerCase().trim() === key && new Date(x.t) >= addM(new Date(T.getFullYear(), T.getMonth(), 1), -2));
  const ms = new Set(hits.map((x) => mk(new Date(x.t)))); if (!ms.has(m0 - 1) || !ms.has(m0 - 2)) return null;
  const perM = hits.length / 3; if (perM > 10) return null; // jajan harian bukan rutin
  const amts = [...hits.map((x) => x.a), r.a], lo = Math.min(...amts), hi = Math.max(...amts);
  const amt = hi - lo > Math.max(5000, hi * .1) ? { am: 'kisaran', lo, hi } : { am: 'tetap', a: r.a };
  if (perM >= 3) {
    const c = [0, 0, 0, 0, 0, 0, 0]; hits.forEach((x) => c[new Date(x.t).getDay()]++);
    const top = c.map((v, d) => [v, d]).sort((a, b) => b[0] - a[0]), dows = top.filter(([v], i) => v > 0 && (i === 0 || v >= top[0][0] * .6)).slice(0, perM >= 7 ? 2 : 1).map(([, d]) => d);
    return { n: cap1(r.n), k: 'out', cat: r.cat, w: r.w, s: 'minggu', dows, ...amt, label: 'tiap minggu' };
  }
  const c = {}; hits.forEach((x) => { const d = new Date(x.t).getDate(); c[d] = (c[d] || 0) + 1; });
  const day = +Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
  return { n: cap1(r.n), k: 'out', cat: r.cat, w: r.w, s: 'bulan', day, ...amt, label: 'tiap bulan' };
}
ACT.p8RuOffer = (el) => { const r = ctRows()[+el.dataset.i]; const o = r && ruOffer(r); if (!o) return; P8.pre = o; closeCatat(); go('rutin-baru'); };
// isi tambahan di bawah tiap baris hasil Catat (app.js ctRow)
function ctRowX(r, i) {
  const parts = [];
  // kartu kecil di bawah hasil Catat: ikon + judul (+ angka di kanan), isinya visual, teksnya sesedikit mungkin
  const box = (icon, col, title, body = '', extra = '', right = '') => `<div class="p8-cx"><div class="p8-cxh">${itile(icon, col, 30)}<div class="p8-cxt"><b>${title}</b>${body ? `<span class="cap">${body}</span>` : ''}</div>${right}</div>${extra}</div>`;
  if (r.pat) {
    const ns = r.pat.names, generic = /^Temen \d/.test(ns[0] || '');
    if (!ns.length) parts.push(box('users', '#6741D9', 'Patungan berapa orang?', 'Tulis misal <b>patungan 4</b> atau <b>patungan bima tika</b>.'));
    else if (!r.a) parts.push(box('users', '#6741D9', `Patungan sama ${esc(ns.join(', '))}`, 'Isi nominalnya dulu.'));
    else {
      const sh = r.pat.shares || [], full = !!r.pat.full;
      const inp = (j, v, n) => `<label class="p8-shi"><span>Rp</span><input class="fi num" inputmode="numeric" autocomplete="off" data-p8sh="${i}|${j}" value="${esc(fmtIn(v))}" aria-label="Bagian ${esc(n)}"></label>`;
      const rows = [`<div class="p8-sh"><span class="p8-me">${ic('user-round', 15, 2)}</span><b>Bagianmu</b>${full ? '<b class="num" style="padding-right:10px">Rp0</b>' : inp('me', r.mine, 'kamu')}</div>`]
        .concat(ns.map((n, j) => `<div class="p8-sh">${pav(n, 26)}<b>${esc(n)}</b>${inp(j, sh[j], n)}</div>`)).join('');
      // kebaca dari kata "patungan" / "talangin": kamu ikut nanggung atau cuma bayarin dulu? pilih di sini
      const seg = `<div class="ct-seg p8-seg2" role="radiogroup" aria-label="Kamu ikut nanggung?">${[['ikut', 'Aku ikut'], ['tal', 'Cuma nalangin']].map(([m, t]) => { const on = (m === 'tal') === full; return `<button type="button" role="radio" aria-checked="${on}" data-act="p8Full" data-i="${i}" data-m="${m}"${on ? ' class="on"' : ''}>${t}</button>`; }).join('')}</div>`;
      const who = generic ? `${ns.length} temen` : esc(ns.join(', '));
      const title = full ? `Talangin ${who}` : generic ? `Patungan ${ns.length + 1} orang` : `Patungan sama ${who}`;
      const body = full ? 'Bagianmu Rp0, semua kamu talangin.' : r.pat.atur ? 'Bagiannya diatur sendiri.' : `Bagi rata ${ns.length + 1} orang, termasuk kamu.`;
      const warn = r.pat.diff ? `<div class="p8-warn">${ic('triangle-alert', 15, 2)}<span>${r.pat.diff < 0 ? `Kelebihan ${rb(-r.pat.diff)}` : `Kurang ${rb(r.pat.diff)}`}</span></div>` : '';
      parts.push(box('users', '#6741D9', title, body, `${seg}<div class="p8-shs">${rows}</div>${warn}${r.pat.atur ? `<button type="button" class="brand p8-lnk" data-act="p8ShReset" data-i="${i}">Bagi rata lagi</button>` : ''}`));
    }
  }
  if (r.by && r.k === 'out') parts.push(box('hand-coins', '#E8590C', `Dibayarin ${esc(r.by)}`, `Jadi utangmu ke ${esc(r.by)}. Saldo nggak berkurang.`));
  if (r.payBy) {
    const p = talByPerson().find((x) => x.key === talKey(r.payBy)), first = esc(p8first(r.payBy)), open = p ? p.din : 0;
    const body = open ? (r.a >= open ? 'Utangnya lunas.' : `Sisa utangnya ${rb(open - (r.a || 0))}.`) : `${first} lagi nggak punya utang ke kamu.`;
    parts.push(box('hand-coins', '#2B8A3E', `${first} bayar balik`, body + ' Bukan pemasukan.'));
  }
  if (r.cicil && r.k === 'out') {
    const w = W(r.w), kartu = isCardW(w), rate = cicRate(r), n = r.cicil, amt = r.a ? cicAmt(r.a, n, rate) : 0, st = cicStart(w), end = addM(st, n - 1);
    const stats = amt ? `<div class="p8-cst"><span><small>Per bulan</small><b class="num">${rb(amt)}</b></span><span><small>Mulai</small><b>${dm(st)}</b></span><span><small>Lunas</small><b>${BLN[end.getMonth()]} ${end.getFullYear()}</b></span></div>`
      + `<div class="p8-cseg" aria-hidden="true">${Array.from({ length: Math.min(n, 24) }, (_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div>` : '';
    let extra = '';
    if (r.a && isPro()) {
      const cost = amt * n - r.a, eff = cicEff(r.a, n, amt), yr = Math.round((Math.pow(1 + eff, 12) - 1) * 100);
      extra = `<div class="p8-rate"><span class="cap" style="font-weight:600">Bunga/admin</span><label class="p8-shi" style="width:96px"><input class="fi num" inputmode="decimal" autocomplete="off" data-p8rate="${i}" value="${esc(r.rate ?? '')}" placeholder="0" aria-label="Bunga per bulan dalam persen"><span>%</span></label><span class="cap">sebulan</span></div>`
        + (rate ? `<div class="p8-cst p8-cst2"><span><small>Biaya asli</small><b class="num">${rb(cost)}</b></span><span><small>Setara bunga</small><b class="num">${yr}% setahun</b></span></div>` : '');
    } else if (r.a) extra = `<a class="p8-pl" href="#pro">${ic('percent', 15, 2)}<span>Biaya asli per tahun</span>${proBadge()}</a>`;
    parts.push(box('calendar-range', '#4B5563', `Dicicil ${n}x`, kartu ? `Masuk tagihan ${esc(w.name)}` : 'Pilih kartu kredit atau paylater di atas', stats + extra));
  }
  if (r.tag) {
    const a = (S.acara || []).find((x) => x.tag === tagOf(r.tag));
    if (a) {
      const used = acaraSpent(a) + (r.mine ?? r.a ?? 0), p = used / Math.max(1, a.budget);
      parts.push(box('tag', a.color, `#${esc(tagOf(r.tag))}`, esc(a.name), `<div class="p8-tgb">${pbar(p, a.color)}<div class="between cap"><span>${Math.round(p * 100)}% kepake</span><span>Sisa ${rb(Math.max(0, a.budget - used))}</span></div></div>`, `<span class="p8-cxr"><b class="num">${rb(used)}</b><small>dari ${rb(a.budget)}</small></span>`));
    } else parts.push(box('tag', '#257de0', `#${esc(tagOf(r.tag))}`, 'Tag baru. Bisa jadi budget acara.'));
  }
  if (Array.isArray(r.split) && r.split.length) {
    const tot = Math.max(1, p8sum(r.split, (l) => l.a));
    const bar = `<div class="p8-sbar" aria-hidden="true">${r.split.map((l, j) => `<i style="flex:${l.a};background:${CAT[r['lc' + j] || l.cat][2]}"></i>`).join('')}</div>`;
    const lines = r.split.map((l, j) => {
      const c = r['lc' + j] || l.cat;
      return `<div class="p8-sl">${tile(c, 28)}<div style="flex:1;min-width:0;display:grid;gap:3px"><b class="p8-t1" style="font-size:14.5px">${esc(l.n)}</b><span class="row" style="gap:6px;flex-wrap:wrap"><label class="pill chip p8-lc">${esc(CAT[c][0])}${selectBox(`ct.lc.${i}.${j}`, catOpts('out'), c, 'Kategori rincian', 'p8Lc')}${ic('chevron-down', 13, 2.2)}</label>${l.tag ? `<span class="p8-tc tag">#${esc(tagOf(l.tag))}</span>` : ''}</span></div><div class="p8-r"><b class="num">${rp(l.a)}</b><small class="cap">${Math.round(l.a / tot * 100)}%</small></div></div>`;
    }).join('');
    parts.push(box('split', '#0B8A80', `Dipecah ${r.split.length} kategori`, '', `${bar}<div class="p8-sls">${lines}</div>${r.splitOver ? `<div class="p8-warn">${ic('triangle-alert', 15, 2)}<span>Lewat ${rb(r.splitOver)} dari total</span></div>` : ''}`));
  }
  const o = ruOffer(r);
  if (o) {
    const now = today(), chips = o.s === 'bulan' ? [2, 1, 0].map((k) => BLN[addM(now, -k).getMonth()]) : o.dows.map((d) => HARI[d]);
    parts.push(`<div class="p8-cx p8-offer"><div class="p8-cxh">${itile('repeat', '#257de0', 30)}<div class="p8-cxt"><b>Rutin ${o.label}?</b><span class="p8-mths">${chips.map((c) => `<span>${ic('check', 12, 3)}${c}</span>`).join('')}</span></div><button type="button" class="btn s sm" data-act="p8RuOffer" data-i="${i}">Jadiin rutin</button></div></div>`);
  }
  return parts.length ? `<div class="p8-cxs">${parts.join('')}</div>` : '';
}

// baris efek tambahan di hasil Catat (app.js ctImpact)
function ctImpactX(rows, J) {
  const out = [], p = J.p, L = Math.max(1, p.left);
  const spendAll = p8sum(rows.filter((r) => r.k === 'out' && r.a && !r.bill && !r.cicil && !r.by), (r) => r.a);
  const byRows = rows.filter((r) => r.k === 'out' && r.by && r.a), byAll = p8sum(byRows, (r) => r.a);
  const daily = (x) => p8day((J.free - x) / L);
  const pat = rows.filter((r) => r.pat && r.pat.shares);
  if (pat.length) {
    const tal = p8sum(pat, (r) => p8sum(r.pat.shares)), mine = p8sum(pat, (r) => r.mine), names = [...new Set(pat.flatMap((r) => r.pat.names))];
    out.push([ic('users', 15, 2), p8imp(mine === 0 ? `Semua <b>${rb(tal)}</b> kamu talangin` : `Bagianmu <b>${rb(mine)}</b>, ${rb(tal)} kamu talangin`)]);
    out.push([ic('wallet', 15, 2), p8imp(`Jatah harian jadi <b>${rb(daily(spendAll + byAll))}</b>`)]);
  }
  if (byAll) {
    if (!pat.length) out.push([ic('wallet', 15, 2), p8imp(`Jatah harian jadi <b>${rb(daily(spendAll + byAll))}</b>`)]);
    out.push([ic('lock', 15, 2), p8imp(`Utang ke ${esc([...new Set(byRows.map((r) => r.by))].join(', '))} dipotong dari jatah`)]);
  }
  if (rows.some((r) => r.payBy)) out.push([ic('hand-coins', 15, 2, ' style="color:var(--positive)"'), p8imp('Talangan balik, bukan pemasukan')]);
  rows.filter((r) => r.cicil && r.k === 'out' && r.a).forEach((r) => {
    const w = W(r.w), st = cicStart(w), amt = cicAmt(r.a, r.cicil, cicRate(r)), now = st < p.next;
    out.push([ic(now ? 'lock' : 'calendar', 15, 2), p8imp(now ? `Cicilan pertama <b>${rb(amt)}</b> dipotong periode ini` : `Jatah aman, cicilan mulai ${dm(st)}`)]);
    if (isCardW(w)) { const s = cardInfo(w).sisa - r.a; out.push(s >= 0 ? [ic('credit-card', 15, 2), p8imp(`Sisa limit ${esc(w.name)} jadi <b>${rb(s)}</b>`)] : [ic('triangle-alert', 15, 2, ' style="color:var(--warning)"'), p8imp(`Lewat limit <b>${rb(-s)}</b>`)]); }
  });
  rows.filter((r) => r.k === 'out' && r.a && !r.cicil && !r.by && isCardW(W(r.w))).forEach((r) => { const w = W(r.w); out.push([ic('credit-card', 15, 2), p8imp(`Tagihan berjalan ${esc(w.name)} jadi <b>${rb(cardInfo(w).tagihan + r.a)}</b>`)]); });
  rows.filter((r) => Array.isArray(r.split) && r.split.length).forEach((r) => {
    const tagged = r.split.filter((l) => l.tag), other = r.split.filter((l) => !l.tag);
    if (tagged.length) { const a = (S.acara || []).find((x) => x.tag === tagOf(tagged[0].tag)); out.push([ic('tag', 15, 2), p8imp(`<b>${rb(p8sum(tagged, (l) => l.a))}</b> masuk ${a ? esc(a.name) : `#${esc(tagOf(tagged[0].tag))}`}`)]); }
  });
  return out;
}
// dipanggil catatSave (app.js) setelah transaksinya kebikin
function ctSaveX(r, x) {
  const U = (P8.undo[x.id] = { tal: [], pays: [], bill: null });
  if (r.tag) x.tag = tagOf(r.tag);
  if (Array.isArray(r.split) && r.split.length) x.split = r.split.map((l, j) => ({ cat: r['lc' + j] || l.cat, a: l.a, n: l.n, ...(l.tag ? { tag: tagOf(l.tag) } : {}) }));
  if (r.pat && r.pat.shares) {
    x.mine = r.mine; x.tal = [];
    r.pat.names.forEach((who, j) => { const a = r.pat.shares[j]; if (!(a > 0)) return; const id = 'tl' + uid(); S.talangan.push({ id, who, dir: 'in', a, paid: 0, n: x.n, t: x.t, tx: x.id, st: 'buka' }); x.tal.push(id); U.tal.push(id); });
  }
  if (r.by && !x.w) { const id = 'tl' + uid(); S.talangan.push({ id, who: r.by, dir: 'out', a: x.a, paid: 0, n: x.n, t: x.t, tx: x.id, st: 'buka' }); x.talOut = id; x.by = r.by; U.tal.push(id); }
  if (r.payBy) {
    const p = talByPerson().find((q) => q.key === talKey(r.payBy)); let v = x.a;
    (p ? talOf(p, 'in') : []).forEach((t) => { if (v <= 0) return; const k = Math.min(v, talSisa(t)); t.paid = (t.paid || 0) + k; if (talSisa(t) <= 0) t.st = 'lunas'; U.pays.push([t.id, k]); if (!x.talPay) x.talPay = t.id; v -= k; });
    if (!x.talPay) x.payBy = r.payBy;
  }
  if (r.cicil && x.k === 'out') {
    const w = W(x.w), n = r.cicil, rate = cicRate(r), amt = cicAmt(x.a, n, rate), id = 'cc' + uid();
    S.bills.push({ id, brand: w ? w.brand : undefined, icon: 'credit-card', name: `Cicilan ${x.n}`, note: `${w ? w.name + ', ' : ''}${n} kali`, kind: 'cicilan', amt, next: iso(cicStart(w)), total: n, paid: 0, rate, w: p8bank().id, ...(isCardW(w) ? { card: w.id } : {}) });
    applyTx(x, -1); x.cicil = { n, bill: id, amt }; U.bill = id; // belanja dicicil: saldo kartu nggak langsung turun, limit kepake lewat cicilannya
  }
}
function ctUndoX(ids) {
  ids.forEach((id) => {
    const U = P8.undo[id]; if (!U) return;
    S.talangan = S.talangan.filter((t) => !U.tal.includes(t.id));
    U.pays.forEach(([tid, k]) => { const t = S.talangan.find((q) => q.id === tid); if (t) { t.paid = Math.max(0, (t.paid || 0) - k); t.st = 'buka'; } });
    if (U.bill) S.bills = S.bills.filter((b) => b.id !== U.bill);
    delete P8.undo[id];
  });
}
function ctToastX(rows) {
  if (rows.length !== 1) return null;
  const r = rows[0];
  if (r.pat && r.pat.shares) return { msg: `${esc(r.n)} ${rb(r.a)} kecatat. ${rb(p8sum(r.pat.shares))} ada di ${r.pat.names.length} temen`, link: { label: 'Liat patungan', href: '#patungan' } };
  if (r.by) return { msg: `${esc(r.n)} ${rb(r.a)} kecatat. Kamu utang ${rb(r.a)} ke ${esc(r.by)}`, link: { label: 'Liat patungan', href: '#patungan' } };
  if (r.payBy) return { msg: `${esc(p8first(r.payBy))} bayar ${rb(r.a)}. Jatahmu naik lagi`, link: { label: 'Liat patungan', href: '#patungan' } };
  if (r.cicil) return { msg: `${esc(r.n)} dicicil ${r.cicil}x, masuk Kewajiban`, link: { label: 'Liat', href: '#kewajiban' } };
  return null;
}

// ==================== TRANSAKSI: tab, tag, rincian ====================
function txTabs(on) {
  const n = (S.rutin || []).filter((r) => !r.off).length;
  return `<nav class="p8-tabs" aria-label="Jenis transaksi"><a href="#transaksi"${on === 'semua' ? ' class="on" aria-current="page"' : ''}>${ic('receipt-text', 16, 2)}Semua</a><a href="#transaksi-rutin"${on === 'rutin' ? ' class="on" aria-current="page"' : ''}>${ic('repeat', 16, 2)}Rutin${n ? `<span class="p8-tn">${n}</span>` : ''}</a></nav>`;
}
function txTagChips() {
  const m = {};
  S.tx.forEach((x) => {
    if (x.k !== 'out') return;
    if (Array.isArray(x.split)) x.split.forEach((l) => { if (l.tag) { const k = tagOf(l.tag); m[k] = (m[k] || 0) + l.a; } });
    if (x.tag) { const k = tagOf(x.tag); m[k] = (m[k] || 0) + own(x); }
  });
  const tags = Object.entries(m).sort((a, b) => b[1] - a[1]); if (!tags.length) return '';
  const cur = val('t.tag');
  return `<div class="row p8-tags" style="gap:8px;flex-wrap:wrap"><span class="cap row" style="gap:5px;font-weight:600">${ic('tag', 15, 2)}Tag</span>${pill('Semua', !cur, 'setr', { k: 't.tag', v: '' })}`
    + tags.map(([t, a]) => pill(`#${esc(t)} <span class="num" style="opacity:.7">${rb(a)}</span>`, cur === t, 'setr', { k: 't.tag', v: t })).join('')
    + (cur ? `<span class="cap">Semua tanggal, termasuk baris rincian</span>` : '') + '</div>';
}
function txChips(x) {
  const c = [];
  if (x.tag) c.push(['tag', '#' + tagOf(x.tag)]);
  if (Array.isArray(x.split)) { [...new Set(x.split.map((l) => l.tag).filter(Boolean))].forEach((t) => c.push(['tag', '#' + tagOf(t)])); c.push(['', `Dipecah ${x.split.length}`]); }
  if (x.tal && x.tal.length) c.push(['', `Bagianmu ${rb(own(x))}`]);
  if (x.by && !x.w) c.push(['', `Dibayarin ${x.by}`]);
  if (x.cicil) c.push(['', `Dicicil ${x.cicil.n || x.cicil}x`]);
  if (x.rutin) c.push(['', 'Rutin']);
  return c.length ? `<span class="p8-tcs">${c.map(([k, t]) => `<span class="p8-tc${k ? ' ' + k : ''}">${esc(t)}</span>`).join('')}</span>` : '';
}
// isi tambahan di kartu detail transaksi: rincian pecahan, patungan, dibayarin, cicilan, rutin
function txExtra(x) {
  const h = [], sec = (lbl, inner, right = '') => `<div class="p8-sec p8-txs"><div class="between"><span class="lbl" style="margin:0">${lbl}</span>${right}</div>${inner}</div>`;
  if (x.tag) { const a = (S.acara || []).find((q) => q.tag === tagOf(x.tag)); h.push(`<div class="row" style="gap:8px;flex-wrap:wrap"><span class="p8-tc tag">#${esc(tagOf(x.tag))}</span>${a ? `<a class="brand cap" href="#acara-${a.id}" style="font-weight:600">Budget acara ${esc(a.name)}</a>` : ''}</div>`); }
  if (Array.isArray(x.split)) h.push(sec('Rinciannya', x.split.map((l) => `<div class="p8-it">${tile(l.cat, 32)}<div style="flex:1;min-width:0"><b class="p8-t1">${esc(l.n || CAT[l.cat]?.[0] || '')}</b><p class="cap">${esc(CAT[l.cat]?.[0] || '')}${l.tag ? ` · <span class="p8-tc tag">#${esc(tagOf(l.tag))}</span>` : ''}</p></div><b class="num">${rp(l.a)}</b></div>`).join(''), `<span class="cap">${x.split.length} baris</span>`));
  if (x.tal && x.tal.length) {
    const ts = x.tal.map((id) => (S.talangan || []).find((t) => t.id === id)).filter(Boolean);
    h.push(sec('Patungan', `<div class="p8-it"><span class="p8-me">${ic('user-round', 16, 2)}</span><div style="flex:1;min-width:0"><b>Bagianmu</b><p class="cap">Yang dihitung di Budget dan Laporan</p></div><b class="num">${rp(own(x))}</b></div>`
      + ts.map((t) => `<a class="p8-it" href="#patungan-${talKey(t.who)}">${pav(t.who, 32)}<div style="flex:1;min-width:0"><b class="p8-t1">${esc(t.who)}</b><p class="cap">${talStatus(t) === 'sebagian' ? `Udah balik ${rb(t.paid)}, sisa ${rb(talSisa(t))}` : 'Talangan'}</p></div><div class="p8-r"><b class="num">${rp(t.a)}</b>${stBadge(talStatus(t))}</div></a>`).join(''), `<a class="brand cap" href="#patungan" style="font-weight:600">Buka Patungan</a>`));
  }
  if (x.by && !x.w) { const t = (S.talangan || []).find((q) => q.id === x.talOut); h.push(sec('Dibayarin temen', `<a class="p8-it" href="#patungan-${talKey(x.by)}">${pav(x.by, 32)}<div style="flex:1;min-width:0"><b>${esc(x.by)} yang bayar</b><p class="cap">Saldo dompetmu nggak berkurang. Utangnya dikunci dari jatah sampai kamu bayar.</p></div>${t ? stBadge(talStatus(t)) : ''}</a>`)); }
  if (x.talPay || x.payBy) { const t = (S.talangan || []).find((q) => q.id === x.talPay), who = t ? t.who : x.payBy || x.by; if (who) h.push(sec('Talangan balik', `<a class="p8-it" href="#patungan-${talKey(who)}">${pav(who, 32)}<div style="flex:1;min-width:0"><b>${x.k === 'move' ? `Bayar utang ke ${esc(who)}` : `Dari ${esc(who)}`}</b><p class="cap">${x.k === 'move' ? 'Pindah saldo, jatah nggak berubah' : 'Nggak dihitung pemasukan'}${t ? ` · ${esc(t.n)}` : ''}</p></div>${t ? stBadge(talStatus(t)) : ''}</a>`)); }
  if (x.cicil) { const b = S.bills.find((q) => q.id === x.cicil.bill); h.push(sec('Dicicil', `<a class="p8-it" href="#kewajiban${b ? '-' + b.id : ''}">${itile('calendar-range', '#4B5563', 32)}<div style="flex:1;min-width:0"><b>${x.cicil.n || ''}x ${rb(x.cicil.amt || (b ? b.amt : 0))} sebulan</b><p class="cap">${b ? `${b.paid || 0} dari ${b.total} kali dibayar · berikutnya ${dm(b.next)}` : 'Cicilannya ada di Kewajiban'}</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`)); }
  if (x.rutin) { const r = (S.rutin || []).find((q) => q.id === x.rutin); if (r) h.push(`<a class="p8-it" href="#rutin-${r.id}" style="padding:0">${itile('repeat', '#257de0', 32)}<div style="flex:1;min-width:0"><b>Dari rutin ${esc(r.n)}</b><p class="cap">${ruSched(r)}</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`); }
  return h.join('');
}

// ==================== TRANSAKSI RUTIN ====================
const RU_K = { in: ['Masuk', 'arrow-down-left', '#2B8A3E', 'Uang yang rutin masuk, selain gaji'], move: ['Pindah', 'arrow-left-right', '#257de0', 'Ke tabungan, kantong pajak, atau e-wallet'], out: ['Keluar pasti', 'arrow-up-right', '#E8590C', 'Galon, bensin, laundry'] };
const ruAmt = (r) => (r.pct ? `${String(r.pct).replace('.', ',')}% tiap masuk` : r.lo ? `${rb(r.lo)} sampai ${rb(r.hi).replace(/^Rp/, '')}` : rb(r.a || 0));
function ruSched(r) {
  const s = r.sched || {};
  if (s.t === 'bulan') return `Tiap tanggal ${s.day}`;
  if (s.t === 'minggu') { const d = (s.dows || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); return d.length === 7 ? 'Tiap hari' : `Tiap ${d.map((x) => HARI[x]).join(' dan ')}${d.length > 1 ? `, ${d.length}x seminggu` : ''}`; }
  return 'Tiap ada pemasukan';
}
const ruNext = (r) => (r.sched?.t === 'masuk' || r.off ? null : rutinNext(r));
function ruLock(r, p = period()) { if (!rutinLocks(r)) return 0; return rutinDates(r, today(), p.next).filter((d) => !rutinDone(r, d)).length * rutinMid(r); }
function ruLead(r, s = 40) { if (r.k === 'move') return W(r.to) ? wlogo(r.to, s) : itile('arrow-left-right', '#257de0', s); return tile(r.cat || (r.k === 'in' ? 'proyek' : 'belanja'), s); }
const ruMode = (r) => (r.mode === 'catat' ? badge('Catat sendiri', 'n', 'zap') : badge('Ingetin dulu', 'n', 'bell'));
function ruLockTxt(r) {
  if (r.off) return 'Lagi dijeda';
  if (r.k === 'in') return 'Dihitung pas udah masuk';
  if (r.sched?.t === 'masuk') return `Ditanyain tiap ada uang masuk`;
  const L = ruLock(r); return L ? `Dikunci ${rb(L)} sampai ${gjW()}` : r.k === 'move' && !W(r.to)?.simpan ? 'Cuma pindah tempat, jatah tetap' : !rutinMid(r) ? 'Nominalnya belum diisi' : 'Nggak ada jadwal lagi periode ini';
}
const ruWhen = (d) => { const k = diffD(d, today()); return k === 0 ? 'hari ini' : k === 1 ? 'besok' : dm(d); };
function ruRow(r, link = true) {
  const nx = ruNext(r), sub = `${ruSched(r)}${nx ? ` · berikutnya ${ruWhen(nx)}` : ''}`;
  const sign = r.pct || r.lo ? '' : r.k === 'in' ? '+' : r.k === 'out' ? '-' : '';
  const inner = `${ruLead(r)}<div class="m"><b>${esc(r.n)}</b><span>${sub}</span><span class="p8-ru2">${ruMode(r)}<em>${ruLockTxt(r)}</em></span></div><span class="v"><span class="num ${r.pct || r.lo ? '' : r.k === 'in' ? 'in' : r.k === 'out' ? 'out' : ''}">${sign}${ruAmt(r)}</span>${r.lo ? `<span class="cap">tengahnya ${rb(rutinMid(r))}</span>` : ''}</span>`;
  return link ? `<a class="li p8-ru" href="#rutin-${r.id}">${inner}</a>` : `<div class="li p8-ru">${inner}</div>`;
}
const ruAddBtn = () => btn(`Rutin${!isPro() && rutinCount() >= 5 ? ' ' + proBadge() : ''}`, 'p sm', { icon: 'plus', is: 16, href: '#rutin-baru' });
const RU_EX = [
  { k: 'in', n: 'Retainer klien', a: 2500000, s: 'bulan', day: 5, cat: 'proyek', t: 'Retainer klien tiap tanggal 5' },
  { k: 'move', n: 'Sisihin pajak', am: 'persen', pct: 10, s: 'masuk', t: 'Sisihin 10% tiap ada pemasukan' },
  { k: 'out', n: 'Galon', a: 22000, s: 'minggu', dows: [1, 4], cat: 'belanja', t: 'Galon 2x seminggu' },
];
ACT.p8RuEx = (el) => { const o = RU_EX[+el.dataset.i]; P8.pre = { ...o }; go('rutin-baru'); };
PAGES.rutin = () => {
  const L = S.rutin || [], n = rutinCount(), J = jatah(), lim = !isPro() && n >= 5;
  const hd = head('Transaksi rutin', 'Yang pasti kejadian tiap periode', ruAddBtn()) + txTabs('rutin');
  const lock = p8sum(L, (r) => ruLock(r)), outs = L.filter((r) => ruLock(r) > 0);
  const nx = L.map((r) => [r, ruNext(r)]).filter(([, d]) => d).sort((a, b) => a[1] - b[1])[0];
  const hero = p8hero(`${ic('repeat', 15, 2.2)}Dikunci buat rutin sampai ${gjW()}`, `${rb(lock)}<span> dari jatahmu</span>`,
    lock ? `${esc(outs.map((r) => `${r.n} ${rutinDates(r, today(), J.p.next).filter((d) => !rutinDone(r, d)).length} kali`).join(', '))}. Disisihin dari awal biar jatah jajanmu jujur. Pemasukan rutin baru dihitung pas udah masuk.` : 'Belum ada pengeluaran rutin yang dikunci periode ini. Pemasukan rutin baru dihitung pas udah masuk.',
    `<div class="p8-chips">${p8chip('list', 'Rutin jalan', isPro() ? `${L.length}` : `${n} dari 5`)}${nx ? p8chip('calendar-clock', 'Berikutnya', `${esc(nx[0].n)}, ${ruWhen(nx[1])}`) : ''}</div>`);
  const grp = (k) => { const rs = L.filter((r) => r.k === k); return rs.length ? `<div class="p8-grp"><p class="lbl p8-gl">${ic(RU_K[k][1], 14, 2.2)}${RU_K[k][0]}</p>${lst(rs.map((r) => ruRow(r)).join(''))}</div>` : ''; };
  const list = L.length ? card(ct('Semua rutin', `<span class="cap">${L.length} rutin</span>`) + grp('in') + grp('move') + grp('out'))
    : card(`<div style="display:grid;gap:6px;justify-items:center;text-align:center;padding:10px 0">${itile('repeat', '#257de0', 52)}<p class="h3">Belum ada transaksi rutin</p><p class="cap" style="max-width:380px">Yang pasti kejadian, kayak galon tiap minggu atau sisihin pajak tiap ada pemasukan. Biar jatahmu nggak ketipu.</p></div>`
      + `<div style="display:grid;gap:8px">${RU_EX.map((o, i) => `<button type="button" class="dur" data-act="p8RuEx" data-i="${i}">${itile(RU_K[o.k][1], RU_K[o.k][2], 34)}<span style="flex:1;text-align:left;font-weight:600">${o.t}</span>${ic('plus', 18, 2)}</button>`).join('')}</div>`);
  const how = card(`<h2 class="h3">Gimana rutin ngaruh ke jatah</h2>`
    + ['in', 'move', 'out'].map((k) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(RU_K[k][1], RU_K[k][2], 34)}<div style="flex:1"><b style="font-size:15px">${RU_K[k][0]}</b><p class="cap">${{ in: 'Nggak dihitung sebelum beneran masuk. Kamu ditanya pas jadwalnya, jawab Udah atau Belum.', move: 'Pindah ke dompet simpanan (misal kantong pajak) dikunci dari jatah. Pindah biasa cuma pindah tempat.', out: 'Dikunci di awal periode, kayak kewajiban. Yang nominalnya naik-turun dikunci angka tengahnya.' }[k]}</p></div></div>`).join('')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Gaji tetap diatur di <a class="brand" href="#akun" style="font-weight:600">Akun</a>. Tagihan kayak internet atau Spotify tetap di <a class="brand" href="#kewajiban" style="font-weight:600">Kewajiban</a>, karena punya jatuh tempo.</span></p>`);
  const mode = card(`<h2 class="h3">Ingetin dulu atau catat sendiri</h2><div class="row" style="gap:10px;align-items:flex-start">${ic('bell', 18, 2, ' style="flex:none;margin-top:2px;color:var(--ink-2)"')}<p class="cap"><b style="color:var(--ink)">Ingetin dulu:</b> kamu ditanya pas jadwalnya, baru kecatat kalau udah kejadian.</p></div><div class="row" style="gap:10px;align-items:flex-start">${ic('zap', 18, 2, ' style="flex:none;margin-top:2px;color:var(--ink-2)"')}<p class="cap"><b style="color:var(--ink)">Catat sendiri:</b> cuma buat autodebet atau transfer terjadwal di bank, biar nggak nyatet yang nggak kejadian.</p></div>`);
  const pro = lim ? proCard('Rutin tanpa batas', `Paket gratis bisa ngatur 5 transaksi rutin, sekarang udah ${n}. Gaji nggak ikut diitung.`, { icon: 'repeat' }) : '';
  return hd + `<div class="p8-g"><div class="c7 p8-col">${hero}${list}</div><div class="c5 p8-col">${pro}${how}${mode}</div></div>`;
};

// ---------- form rutin baru ----------
function rnVals() {
  const k = val('rn.k', 'out'), bank = p8bank().id;
  let s = val('rn.s', 'bulan'); if (k === 'in' && s === 'masuk') s = 'bulan';
  let am = val('rn.am', 'tetap'); if (am === 'persen' && s !== 'masuk') am = 'tetap';
  const wl = S.wallets.filter((w) => !isCardW(w) || k === 'out');
  const w = wl.some((x) => x.id === val('rn.w')) ? val('rn.w') : (k === 'out' ? (W('cash') ? 'cash' : bank) : bank);
  let to = val('rn.to'); if (!W(to) || to === w || isCardW(W(to))) to = (S.wallets.find((x) => x.simpan && x.id !== w) || S.wallets.find((x) => x.id !== w && !isCardW(x)) || {}).id;
  const cats = k === 'in' ? IN_CATS : OUT_CATS; let cat = val('rn.cat'); if (!cats.includes(cat)) cat = k === 'in' ? 'proyek' : 'belanja';
  const dows = String(val('rn.dows', '1')).split(',').filter((x) => x !== '').map(Number);
  const day = Math.min(31, Math.max(1, +val('rn.day', today().getDate()) || 1));
  const why = k === 'in' ? 'Pemasukan selalu ditanya dulu, biar nggak kehitung sebelum beneran masuk.' : s === 'masuk' ? 'Yang tiap ada pemasukan selalu ditanya dulu, karena nominalnya ngikutin uang yang masuk.' : W(w)?.type === 'tunai' ? 'Tunai nggak bisa autodebet, jadi selalu ditanya dulu.' : '';
  const mode = why ? 'ingetin' : val('rn.mode', 'ingetin');
  return { k, s, am, w, to, cat, dows, day, mode, why, wl, n: String(val('rn.n', '')).trim(), a: numIn(val('rn.a')), lo: numIn(val('rn.lo')), hi: numIn(val('rn.hi')), pct: parseFloat(String(val('rn.pct', '')).replace(',', '.')) || 0 };
}
function rnObj(v, id) {
  const r = { id: id || 'ru' + uid(), k: v.k, n: v.n || (v.k === 'move' ? `Pindah ke ${W(v.to)?.name || ''}`.trim() : CAT[v.cat][0]), sched: v.s === 'bulan' ? { t: 'bulan', day: v.day } : v.s === 'minggu' ? { t: 'minggu', dows: v.dows } : { t: 'masuk' }, w: v.w, mode: v.mode };
  if (v.k === 'move') r.to = v.to; else r.cat = v.cat;
  if (v.am === 'persen') r.pct = v.pct; else if (v.am === 'kisaran') { r.lo = v.lo; r.hi = v.hi; } else r.a = v.a;
  return r;
}
function ruLimitPage() {
  return head('Rutin baru', '', '', ['Rutin', '#transaksi-rutin'])
    + `<div class="g12"><div class="c6">${proCard('Rutin tanpa batas', `Paket gratis bisa ngatur 5 transaksi rutin, sekarang udah ${rutinCount()}. Gaji nggak ikut diitung. Pakai Pro, semua yang pasti kejadian kekunci dari jatahmu.`, { icon: 'repeat' })}</div>`
    + card(`<div><h2 class="h3">Atau beresin yang lama</h2><p class="cap" style="margin-top:2px">Slotnya kebuka lagi kalau ada rutin yang kamu hapus.</p></div>${lst((S.rutin || []).map((r) => ruRow(r)).join(''))}`, 'c6') + '</div>';
}
PAGES.rutinBaru = () => {
  if (!isPro() && rutinCount() >= 5) return ruLimitPage();
  if (P8.pre) {
    const o = P8.pre; P8.pre = null;
    Object.assign(UI, { 'rn.k': o.k, 'rn.n': o.n, 'rn.s': o.s, 'rn.am': o.am || 'tetap', 'rn.cat': o.cat || '', 'rn.w': o.w || '' });
    if (o.a) UI['rn.a'] = String(o.a); if (o.lo) { UI['rn.lo'] = String(o.lo); UI['rn.hi'] = String(o.hi); } if (o.pct) UI['rn.pct'] = String(o.pct);
    if (o.day) UI['rn.day'] = String(o.day); if (o.dows) UI['rn.dows'] = o.dows.join(',');
  }
  const v = rnVals();
  const kinds = `<div class="p8-k3">${['in', 'move', 'out'].map((k) => `<button type="button" class="kc${v.k === k ? ' on' : ''}" data-act="setr" data-k="rn.k" data-v="${k}" aria-pressed="${v.k === k}">${itile(RU_K[k][1], RU_K[k][2], 36)}<span><b>${RU_K[k][0]}</b><small>${RU_K[k][3]}</small></span></button>`).join('')}</div>`;
  const sch = [['bulan', 'Tanggal tetap'], ['minggu', 'Mingguan'], ...(v.k === 'in' ? [] : [['masuk', 'Tiap ada pemasukan']])].map(([s, t]) => pill(t, v.s === s, 'setr', { k: 'rn.s', v: s })).join('');
  const dowOrder = [1, 2, 3, 4, 5, 6, 0];
  const schSub = v.s === 'bulan' ? fld('Tanggal', `<label class="inp fsel-w">${selectBox('rn.day', Array.from({ length: 31 }, (_, i) => [String(i + 1), `Tanggal ${i + 1}`]), String(v.day), 'Tanggal')}</label>`)
    : v.s === 'minggu' ? fld('Hari apa aja', `<div class="row" style="gap:6px;flex-wrap:wrap">${dowOrder.map((d) => pill(HR[d], v.dows.includes(d), 'p8Dow', { d })).join('')}</div>`)
      : `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Tiap kamu nyatet uang masuk, kamu ditanya mau nyisihin atau nggak. Nominalnya bisa persen dari uang yang masuk.</span></p>`;
  const ams = [['tetap', 'Tetap'], ['kisaran', 'Naik-turun'], ...(v.s === 'masuk' ? [['persen', 'Persen']] : [])].map(([a, t]) => pill(t, v.am === a, 'setr', { k: 'rn.am', v: a })).join('');
  const amIn = v.am === 'persen' ? `<label class="inp" style="font-size:17px;font-weight:600"><input class="fi num" inputmode="decimal" data-in="rn.pct" value="${esc(val('rn.pct', ''))}" placeholder="10" aria-label="Persen"><span style="color:var(--ink-3)">% dari tiap pemasukan</span></label>`
    : v.am === 'kisaran' ? `<div class="g2" style="gap:10px">${moneyIn('rn.lo', 'Paling kecil', false, 'Paling kecil')}${moneyIn('rn.hi', 'Paling gede', false, 'Paling gede')}</div><p class="cap">Yang dikunci angka tengahnya, yang dicatat angka aslinya.</p>`
      : moneyIn('rn.a', '0', false, 'Nominal');
  const wo = v.wl.map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const wsel = (key, cur, l, list = wo) => `<label class="inp fsel-w">${selectBox(key, list, cur, l, 'setr')}</label>`;
  const wallets = v.k === 'move' ? `<div class="g2" style="gap:14px">${fld('Dari', wsel('rn.w', v.w, 'Dari dompet'))}${fld('Ke', wsel('rn.to', v.to, 'Ke dompet', wo.filter(([id]) => id !== v.w)))}</div>`
    : `<div class="g2" style="gap:14px">${fld(v.k === 'in' ? 'Masuk ke' : 'Dari', wsel('rn.w', v.w, 'Dompet'))}${fld('Kategori', `<label class="inp fsel-w">${selectBox('rn.cat', catOpts(v.k), v.cat, 'Kategori')}</label>`)}</div>`;
  const modeB = (m, t, s, dis) => `<button type="button" class="dur${v.mode === m ? ' on' : ''}" data-act="setr" data-k="rn.mode" data-v="${m}" aria-pressed="${v.mode === m}"${dis ? ' disabled style="opacity:.5;cursor:not-allowed"' : ''}><span class="radio${v.mode === m ? ' on' : ''}"></span><span style="flex:1;display:grid;gap:2px;text-align:left"><b style="font-size:15px">${t}</b><span class="cap">${s}</span></span>${ic(m === 'catat' ? 'zap' : 'bell', 18, 2, ' style="color:var(--ink-3)"')}</button>`;
  const modes = modeB('ingetin', 'Ingetin dulu', 'Kamu ditanya pas jadwalnya, baru kecatat kalau udah kejadian') + modeB('catat', 'Catat sendiri', 'Cuma buat autodebet atau transfer terjadwal di bank', !!v.why)
    + (v.why ? `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${v.why}</span></p>` : '');
  const num = (n) => `<span class="p8-num">${n}</span>`;
  const result = () => {
    const v2 = rnVals(), r = rnObj(v2, 'baru'), J = jatah(), p = J.p, L = Math.max(1, p.left);
    const ok = v2.am === 'persen' ? v2.pct > 0 && v2.pct <= 100 : v2.am === 'kisaran' ? v2.lo > 0 && v2.hi > v2.lo : v2.a > 0;
    let eff;
    if (!ok) eff = `<p class="cap">Isi nominalnya dulu, nanti kelihatan efeknya ke jatah.</p>`;
    else if (v2.k === 'in') eff = `<p style="font-size:14px;line-height:19px">Nggak dihitung ke jatah sebelum beneran masuk. ${v2.s === 'bulan' ? `Tiap tanggal ${v2.day}` : 'Pas jadwalnya'}, Beranda nanya “${esc(r.n)} ${rb(rutinMid(r))} udah masuk?”</p>`;
    else if (v2.s === 'masuk') { const ex = 1000000, a = v2.am === 'persen' ? Math.round(ex * v2.pct / 100) : rutinMid(r); eff = `<p style="font-size:14px;line-height:19px">Misal ada uang masuk ${rb(ex)}, kamu ditanya “Sisihin ${rb(a)}${v2.k === 'move' ? ` ke ${esc(W(v2.to)?.name || '')}` : ''}?”${v2.k === 'move' && W(v2.to)?.simpan ? ' Uang di dompet simpanan nggak ikut jatah jajan.' : ''}</p>`; }
    else {
      const cnt = rutinDates(r, today(), p.next).length, lock = rutinLocks(r) ? cnt * rutinMid(r) : 0;
      eff = lock ? `<div class="between"><span class="cap">Dikunci sampai ${gjW()}</span><b class="num">${rb(lock)}</b></div><div class="between"><span class="cap">Jatah harian jadi</span><b class="num">${rb(p8day((J.free - lock) / L))}</b></div><p class="cap">${cnt} kali ${r.lo ? `× angka tengah ${rb(rutinMid(r))}` : `× ${rb(rutinMid(r))}`}. Kalau dilewatin, uangnya balik ke jatah.</p>`
        : v2.k === 'move' ? `<p style="font-size:14px;line-height:19px">Cuma pindah tempat antar dompet jajan, jatah nggak berubah. Kalau tujuannya dompet simpanan, uangnya dikunci.</p>` : `<p class="cap">Periode ini nggak ada jadwalnya lagi. Mulai dikunci periode depan.</p>`;
    }
    return `<p class="lbl" style="margin:0">Bakal kelihatan kayak gini</p>${lst(ruRow(r, false))}<div class="p8-res">${eff}</div>`
      + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: '#transaksi-rutin', style: 'width:auto;padding:0 22px' })}${btn('Simpan rutin', 'p', { act: 'p8RnSave', style: 'width:auto;padding:0 22px', disabled: !ok })}</div>`;
  };
  return head('Rutin baru', 'Yang pasti kejadian, biar jatahmu nggak ketipu', '', ['Rutin', '#transaksi-rutin'])
    + `<div class="p8-g">` + card(`<div class="row" style="gap:10px">${num(1)}<h2 class="h3">Rutin apa?</h2></div>${kinds}`
      + fld('Namanya', textIn('rn.n', { in: 'misal: Retainer Studio Arka', move: 'misal: Sisihin pajak', out: 'misal: Galon' }[v.k], 'Nama rutin', { max: 32 }))
      + `<div class="row" style="gap:10px;margin-top:6px">${num(2)}<h2 class="h3">Kapan dan berapa?</h2></div>`
      + fld('Jadwal', `<div class="row" style="gap:6px;flex-wrap:wrap">${sch}</div>`) + schSub
      + fld('Nominal', `<div class="row" style="gap:6px;flex-wrap:wrap">${ams}</div>`) + amIn + wallets
      + `<div class="row" style="gap:10px;margin-top:6px">${num(3)}<h2 class="h3">Dicatat gimana?</h2></div>${modes}`, 'c7')
    + card(`<h2 class="h3">Hasilnya</h2>` + live('rnr', result, 'div', ' style="display:grid;gap:14px"'), 'c5 p8-stick') + '</div>';
};
ACT.p8Dow = (el) => { const v = rnVals(), d = +el.dataset.d; const s = new Set(v.dows); if (s.has(d)) { if (s.size > 1) s.delete(d); } else s.add(d); UI['rn.dows'] = [...s].join(','); return 'render'; };
ACT.p8RnSave = () => {
  if (!isPro() && rutinCount() >= 5) return 'render';
  const v = rnVals();
  if (v.am === 'persen' ? !(v.pct > 0 && v.pct <= 100) : v.am === 'kisaran' ? !(v.lo > 0 && v.hi > v.lo) : !v.a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (v.k === 'move' && !v.to) { toast('Butuh dompet tujuan buat pindah', null, 'circle-alert'); return; }
  const r = rnObj(v); S.rutin = S.rutin || []; S.rutin.push(r); save(); UI = {}; go('transaksi-rutin');
  toast(`Rutin ${esc(r.n)} jadi. ${r.k === 'in' ? 'Kamu ditanya pas jadwalnya' : ruLock(r) ? `${rb(ruLock(r))} dikunci sampai ${gjW()}` : 'Kamu diingetin pas jadwalnya'}`, () => { S.rutin = S.rutin.filter((x) => x !== r); });
};

// ---------- detail rutin ----------
function ruStat(r, d) {
  const k = ymdK(d), tx = S.tx.find((x) => x.rutin === r.id && sameD(x.t, d));
  if (tx || (r.got || []).includes(k)) return r.k === 'in' ? badge('Udah masuk', 'ok', 'circle-check') : badge('Kecatat', 'ok', 'circle-check');
  if ((r.skip || []).includes(k)) return badge('Dilewatin', 'n', 'skip-forward');
  if (diffD(d, today()) < 0) return r.k === 'in' ? badge('Belum masuk', 'w', 'clock') : badge('Nggak kecatat', 'n');
  return diffD(d, today()) === 0 ? badge('Hari ini', 'w', 'clock') : badge('Nanti', 'n');
}
PAGES.rutinDetail = (id) => {
  const r = (S.rutin || []).find((x) => x.id === id), back = ['Rutin', '#transaksi-rutin'];
  if (!r) return head('Rutin', '', '', back) + `<div class="g12"><div class="c6">${card(`<p class="h3">Rutinnya udah nggak ada</p><p class="cap">Transaksi yang udah kecatat tetap ada di Transaksi.</p>${btn('Balik ke Rutin', 's', { href: '#transaksi-rutin' })}`)}</div></div>`;
  const T = today(), from = W(r.w), to = W(r.to), mid = rutinMid(r);
  const route = r.k === 'move' ? `${from ? from.name : '?'} ke ${to ? to.name : '?'}` : r.k === 'in' ? `masuk ${from ? from.name : '?'}` : `dari ${from ? from.name : '?'}`;
  const hero = p8hero(`${ic(RU_K[r.k][1], 15, 2.2)}${RU_K[r.k][0]} · ${r.mode === 'catat' ? 'Catat sendiri' : 'Ingetin dulu'}`, `${ruAmt(r)}`, `${ruSched(r)}, ${esc(route)}. ${ruLockTxt(r)}.`,
    `<div class="p8-chips">${r.sched?.t === 'masuk' ? p8chip('circle-check', 'Disisihin periode ini', rb(S.tx.filter((x) => x.rutin === r.id && diffD(x.t, period().start) >= 0).reduce((t, x) => t + x.a, 0))) : p8chip(r.k === 'in' ? 'trending-up' : 'lock', r.k === 'in' ? 'Dihitung' : 'Dikunci periode ini', r.k === 'in' ? 'pas masuk' : rb(ruLock(r)))}${ruNext(r) ? p8chip('calendar-clock', 'Berikutnya', ruWhen(ruNext(r))) : ''}</div>`, { cls: 'c12', orn: `<span style="position:absolute;right:20px;top:20px">${ruLead(r, 52)}</span>` });
  let sched;
  if (r.sched?.t === 'masuk') {
    const inc = S.tx.filter((x) => isIncome(x) && diffD(T, x.t) <= 45).slice(0, 5);
    sched = card(ct('Uang masuk terakhir') + (inc.length ? lst(inc.map((x) => { const a = r.pct ? Math.round(x.a * r.pct / 100 / 1000) * 1000 : mid; const done = (r.doneFor || []).includes(x.id), no = (r.noFor || []).includes(x.id);
      return li(tile(x.cat, 36), esc(x.n), `${dm(x.t)} · ${rb(x.a)}`, `<span class="v"><span class="num">${rb(a)}</span>${done ? badge('Udah disisihin', 'ok', 'circle-check') : no ? badge('Dilewatin', 'n') : diffD(T, x.t) <= 3 ? badge('Belum', 'w', 'clock') : badge('Lewat', 'n')}</span>`); }).join('')) : `<div class="empty">${ic('info', 18, 2)}<span>Belum ada uang masuk 45 hari terakhir.</span></div>`)
      + `<p class="cap">${r.pct ? `${String(r.pct).replace('.', ',')}% dari tiap pemasukan` : `${rb(mid)} tiap ada pemasukan`}. Talangan yang balik dari temen nggak dihitung.</p>`);
  } else {
    const ds = rutinDates(r, addD(T, -14), addD(T, 45)).slice(0, 7), nxt = ds.find((d) => diffD(d, T) >= 0 && !rutinDone(r, d));
    sched = card(ct('Jadwalnya', nxt ? btn('Lewatin sekali', 's sm', { icon: 'skip-forward', is: 16, act: 'p8RuSkip', data: { id: r.id, d: ymdK(nxt) } }) : '')
      + (ds.length ? lst(ds.map((d) => li(`<span class="p8-dt"><b>${d.getDate()}</b><small>${BLN[d.getMonth()]}</small></span>`, HARI[d.getDay()], `${r.lo ? `kira-kira ${rb(mid)}` : rb(mid)}${d === nxt ? ' · berikutnya' : ''}`, `<span class="v">${ruStat(r, d)}</span>`)).join('')) : `<div class="empty">${ic('calendar', 18, 2)}<span>Nggak ada jadwal dalam 45 hari ke depan.</span></div>`)
      + `<p class="cap">${r.k === 'in' ? 'Kalau belum masuk, ditanya lagi 2 hari kemudian. Nggak pernah dihitung sebelum beneran masuk.' : 'Lewatin sekali kalau minggu ini nggak kejadian. Uang yang dikunci buat itu balik ke jatah.'}</p>`);
  }
  const hist = S.tx.filter((x) => x.rutin === r.id);
  const histC = card(ct('Yang udah kecatat', `<span class="cap">${hist.length} transaksi</span>`) + (hist.length ? lst(hist.slice(0, 6).map((x) => txRow(x, true)).join('')) : `<div class="empty">${ic('receipt-text', 18, 2)}<span>Belum ada yang kecatat dari rutin ini.</span></div>`));
  const conf = val('rd.del') === '1';
  const del = card(conf ? `<div class="p8-conf"><b>Hapus rutin ${esc(r.n)}?</b><p class="cap">Transaksi yang udah kecatat tetap ada. Uang yang dikunci buat rutin ini balik ke jatah.</p><div class="p8-acts">${btn('Batal', 's sm', { act: 'setr', data: { k: 'rd.del', v: '' } })}${btn('Ya, hapus', 'sm out-b', { act: 'p8RuDel', data: { id: r.id } })}</div></div>`
    : `<div class="between" style="flex-wrap:wrap"><div><h2 class="h3">Udah nggak kejadian lagi?</h2><p class="cap">Transaksi yang udah kecatat tetap ada.</p></div>${btn('Hapus rutin', 's sm', { icon: 'trash-2', is: 16, act: 'setr', data: { k: 'rd.del', v: '1' }, style: 'color:var(--critical)' })}</div>`);
  return head(esc(r.n), ruSched(r), '', back) + `<div class="g12">${hero}</div><div class="p8-g"><div class="c7 p8-col">${sched}</div><div class="c5 p8-col">${histC}${del}</div></div>`;
};
ACT.p8RuSkip = (el) => {
  const r = (S.rutin || []).find((x) => x.id === el.dataset.id); if (!r) return; const k = el.dataset.d;
  r.skip = [...(r.skip || []), k]; save();
  const [y, m, d] = k.split('-').map(Number), dd = new Date(y, m - 1, d);
  toast(`${esc(r.n)} ${dm(dd)} dilewatin${rutinLocks(r) ? `. ${rb(rutinMid(r))} balik ke jatah` : ''}`, () => { r.skip = r.skip.filter((x) => x !== k); }, 'skip-forward'); return 'render';
};
ACT.p8RuDel = (el) => {
  const i = (S.rutin || []).findIndex((x) => x.id === el.dataset.id); if (i < 0) return;
  const [r] = S.rutin.splice(i, 1); save(); UI = {}; go('transaksi-rutin');
  toast(`Rutin ${esc(r.n)} dihapus. Transaksi yang udah kecatat tetap ada`, () => { S.rutin.splice(i, 0, r); });
};

// ---------- kartu Beranda: rutin yang lagi jatuh jadwal (mode Ingetin dulu) ----------
const ruPctAmt = (r, x) => (r.pct ? Math.round(x.a * r.pct / 100 / 1000) * 1000 : rutinMid(r));
const ruFor = (r) => { const n = r.n.trim(); return /^sisihin\s+/i.test(n) ? 'buat ' + n.replace(/^sisihin\s+/i, '') : 'buat ' + n.toLowerCase(); };
function rutinAsks() {
  const T = today(), qs = [];
  (S.rutin || []).filter((r) => !r.off && (r.mode || 'ingetin') === 'ingetin').forEach((r) => {
    const t = r.sched?.t;
    if (t === 'masuk') {
      const x = S.tx.filter((q) => isIncome(q) && q.id && diffD(T, q.t) >= 0 && diffD(T, q.t) <= 3 && !(r.doneFor || []).includes(q.id) && !(r.noFor || []).includes(q.id)).sort((a, b) => b.t.localeCompare(a.t))[0];
      if (x) qs.push({ r, x, kind: 'pct', pri: 1 });
    } else if (r.k === 'in') {
      rutinDates(r, addD(T, -20), addD(T, 1)).filter((d) => !rutinDone(r, d)).forEach((d) => {
        if (r.belum && r.belum.k === ymdK(d) && diffD(T, r.belum.at) < 2) return; // "Belum": ditanya lagi 2 hari kemudian
        qs.push({ r, d, kind: 'in', pri: 0 });
      });
    } else if (rutinDates(r, T, addD(T, 1)).some((d) => !rutinDone(r, d))) qs.push({ r, d: T, kind: 'today', pri: 2 });
  });
  return qs.sort((a, b) => a.pri - b.pri);
}
function rutinBerandaCard(cls = '') {
  const qs = rutinAsks().slice(0, 3); if (!qs.length) return '';
  const rows = qs.map((q) => {
    const r = q.r, data = { id: r.id, kind: q.kind, d: q.d ? ymdK(q.d) : '', x: q.x ? q.x.id : '' };
    let t, s, yes, no;
    if (q.kind === 'in') { const late = diffD(today(), q.d); t = `${esc(r.n)} ${rb(rutinMid(r))} udah masuk?`; s = `Jadwalnya ${dm(q.d)}${late > 0 ? `, telat ${late} hari` : ''} · ke ${esc(W(r.w)?.name || '?')}`; yes = 'Udah'; no = 'Belum'; }
    else if (q.kind === 'pct') { t = `Sisihin ${rb(ruPctAmt(r, q.x))}${r.k === 'move' ? ` ke ${esc(W(r.to)?.name || '?')}` : ''} ${esc(ruFor(r))}?`; s = `${r.pct ? `${String(r.pct).replace('.', ',')}% dari ` : 'Dari '}${esc(q.x.n)} ${rb(q.x.a)}`; yes = r.k === 'move' ? 'Udah dipindah' : 'Udah'; no = 'Nanti'; }
    else { t = `${esc(r.n)} ${r.lo ? '' : rb(rutinMid(r)) + ' '}udah ${r.k === 'move' ? 'dipindah' : ['belanja', 'makan', 'jajan', 'pribadi'].includes(r.cat) ? 'dibeli' : 'dibayar'}?`; s = `Jadwal hari ini · ${r.k === 'move' ? `${esc(W(r.w)?.name || '?')} ke ${esc(W(r.to)?.name || '?')}` : `dari ${esc(W(r.w)?.name || '?')}`}`; yes = 'Udah'; no = 'Lewatin'; }
    const amt = q.kind === 'today' && r.lo ? `<div style="width:150px">${moneyIn('ask.' + r.id, shortAmt(rutinMid(r)), false, 'Nominal asli')}</div>` : '';
    return `<div class="p8-ask">${q.kind === 'pct' && W(r.to) ? wlogo(r.to, 40) : ruLead(r, 40)}<div class="p8-askt"><b style="font-size:15.5px;line-height:20px;display:block">${t}</b><p class="cap">${s}</p></div>${amt}<div class="p8-acts p8-askb">${btn(yes, 'p sm', { act: 'p8AskYes', data })}${btn(no, 's sm', { act: 'p8AskNo', data })}</div></div>`;
  }).join('');
  return card(ct('Rutin hari ini', more('Semua rutin', '#transaksi-rutin')) + `<div class="p8-asks">${rows}</div>`, cls);
}
ACT.p8AskYes = (el) => {
  const r = (S.rutin || []).find((x) => x.id === el.dataset.id); if (!r) return;
  const kind = el.dataset.kind, key = el.dataset.d;
  if (kind === 'in') {
    const x = addTx({ k: 'in', a: rutinMid(r), cat: r.cat || 'proyek', w: r.w, n: r.n, rutin: r.id });
    r.got = [...(r.got || []), key]; r.skip = [...(r.skip || []), key]; const was = r.belum; delete r.belum; save();
    toast(`${esc(r.n)} ${rb(x.a)} kecatat masuk ${esc(W(r.w)?.name || '')}. Jatahmu naik`, () => { removeTx(x.id); r.got = r.got.filter((k) => k !== key); r.skip = r.skip.filter((k) => k !== key); if (was) r.belum = was; }, 'trending-up');
    return 'render';
  }
  if (kind === 'pct') {
    const inc = S.tx.find((q) => q.id === el.dataset.x); if (!inc) return;
    const a = ruPctAmt(r, inc), x = addTx(r.k === 'move' ? { k: 'move', a, cat: 'move', w: r.w, to: r.to, n: r.n, rutin: r.id } : { k: 'out', a, cat: r.cat || 'tagihan', w: r.w, n: r.n, rutin: r.id });
    r.doneFor = [...(r.doneFor || []), inc.id]; save();
    toast(`${rb(a)} ${r.k === 'move' ? `pindah ke ${esc(W(r.to)?.name || '')}` : 'kecatat'}`, () => { removeTx(x.id); r.doneFor = r.doneFor.filter((k) => k !== inc.id); });
    return 'render';
  }
  const a = r.lo ? (numIn(val('ask.' + r.id)) || rutinMid(r)) : rutinMid(r);
  const x = addTx(r.k === 'move' ? { k: 'move', a, cat: 'move', w: r.w, to: r.to, n: r.n, rutin: r.id } : { k: 'out', a, cat: r.cat || 'belanja', w: r.w, n: r.n, rutin: r.id });
  save(); toast(`${esc(r.n)} ${rb(a)} kecatat`, () => removeTx(x.id)); return 'render';
};
ACT.p8AskNo = (el) => {
  const r = (S.rutin || []).find((x) => x.id === el.dataset.id); if (!r) return;
  const kind = el.dataset.kind, key = el.dataset.d;
  if (kind === 'in') { const was = r.belum; r.belum = { k: key, at: iso(today()) }; save(); toast('Oke, ditanya lagi 2 hari lagi. Belum dihitung ke jatah', () => { if (was) r.belum = was; else delete r.belum; }, 'clock'); return 'render'; }
  if (kind === 'pct') { const xid = el.dataset.x; r.noFor = [...(r.noFor || []), xid]; save(); toast('Oke, kali ini nggak disisihin', () => { r.noFor = r.noFor.filter((k) => k !== xid); }, 'info'); return 'render'; }
  r.skip = [...(r.skip || []), key]; save();
  toast(`${esc(r.n)} dilewatin${rutinLocks(r) ? `. ${rb(rutinMid(r))} balik ke jatah` : ''}`, () => { r.skip = r.skip.filter((k) => k !== key); }, 'skip-forward'); return 'render';
};
