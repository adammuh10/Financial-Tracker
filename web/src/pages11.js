/* Gaboncosplis: Grup patungan (kos, kantor, trip) + sinkron grup dan kata kunci bareng (fase 2) */
'use strict';

// ---------- data ----------
// S.grup = [{ id, name, icon, color, since, members: [{ id, name, me? }],
//   items: [{ id, n, a, by, split: { type: 'rata', who: [ids] } | { type: 'nominal', amt: { id: a } }, t, cat, tx? }],
//   lunas: [{ id, from, to, a, t, tx? }], kunci?: { words }, undang?: { code } }]
// Kamu yang bayar: transaksi keluar penuh di dompet, x.mine = bagianmu. Temen yang bayar: transaksi tanpa dompet (x.w = '', x.by) seharga bagianmu,
// utangnya dikunci dari jatah lewat lockExtra (fitur.js) sampai lunas. Lunasin: kamu bayar = pindah saldo, temen bayar = masuk tapi bukan pemasukan.
const P11 = { pre: null };
const P11C = ['#E8590C', '#257de0', '#0E8F6E', '#D9447E', '#6741D9', '#0F8BA0', '#B45309', '#C2255C'];
const P11I = [['house', 'Kos'], ['briefcase', 'Kantor'], ['plane', 'Trip'], ['utensils', 'Makan'], ['gift', 'Arisan'], ['trophy', 'Olahraga'], ['users', 'Lainnya']];
const P11CAT = { house: 'tagihan', briefcase: 'makan', plane: 'hobi', utensils: 'makan', gift: 'hadiah', trophy: 'hobi', users: 'makan' };
const P11T = [['Kos', 'house', '#E8590C', 'Wifi, stok dapur, iuran kebersihan'], ['Kantor', 'briefcase', '#257de0', 'Makan siang, kado temen'], ['Trip', 'plane', '#0E8F6E', 'Villa, bensin, tiket masuk']];
function p11init() { if (!S.grup) S.grup = []; }
const G11 = (id) => (S.grup || []).find((g) => g.id === id);
const p11me = (g) => g.members.find((m) => m.me) || g.members[0];
const p11m = (g, id) => g.members.find((m) => m.id === id);
const p11who = (g, id, low) => { const m = p11m(g, id); return !m ? '?' : m.me ? (low ? 'kamu' : 'Kamu') : m.name; }; // nama yang ditampilin
const p11real = (g, id) => { const m = p11m(g, id); return !m ? '?' : m.me ? S.user.name : m.name; }; // nama asli (avatar, pesan)
const p11list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1];

// bagian tiap anggota di satu pengeluaran
function p11shares(g, it) {
  const sp = it.split || {}, out = {};
  if (sp.type === 'nominal') { Object.entries(sp.amt || {}).forEach(([k, v]) => { if (v > 0 && p11m(g, k)) out[k] = v; }); return out; }
  const who = (sp.who && sp.who.length ? sp.who : g.members.map((m) => m.id)).filter((id) => p11m(g, id));
  if (!who.length) return out;
  const each = Math.floor(it.a / who.length);
  who.forEach((id) => { out[id] = each; });
  out[who.includes(it.by) ? it.by : who[0]] += it.a - each * who.length; // sisa pembulatan
  return out;
}
// saldo bersih tiap anggota: plus = nerima, minus = masih kurang. Totalnya selalu nol
function p11bal(g) {
  const b = {}; g.members.forEach((m) => { b[m.id] = 0; });
  g.items.forEach((it) => { b[it.by] = (b[it.by] || 0) + it.a; Object.entries(p11shares(g, it)).forEach(([k, v]) => { b[k] = (b[k] || 0) - v; }); });
  (g.lunas || []).forEach((l) => { b[l.from] = (b[l.from] || 0) + l.a; b[l.to] = (b[l.to] || 0) - l.a; });
  return b;
}
const p11pos = (g) => p11bal(g)[p11me(g).id] || 0;
// cara lunasin dengan transfer paling sedikit: yang paling banyak kurang dipasangin sama yang paling banyak lebih, ulang sampai habis
function p11plan(g) {
  const b = p11bal(g), out = [];
  const cr = Object.entries(b).filter(([, v]) => v >= 1).map(([id, v]) => ({ id, v }));
  const db = Object.entries(b).filter(([, v]) => v <= -1).map(([id, v]) => ({ id, v: -v }));
  while (cr.length && db.length) {
    cr.sort((x, y) => y.v - x.v); db.sort((x, y) => y.v - x.v);
    const c = cr[0], d = db[0], a = Math.min(c.v, d.v);
    if (a >= 1) out.push({ from: d.id, to: c.id, a: Math.round(a) });
    c.v -= a; d.v -= a;
    if (c.v < 1) cr.shift();
    if (d.v < 1) db.shift();
  }
  return out;
}
// dipakai lockExtra (fitur.js): utangmu di semua grup dikunci dari jatah sampai lunas
function grupUtang() { return (S.grup || []).reduce((s, g) => s + Math.max(0, -p11pos(g)), 0); }
function grupPiutang() { return (S.grup || []).reduce((s, g) => s + Math.max(0, p11pos(g)), 0); }
const p11mine = (g) => { const me = p11me(g).id; return g.items.reduce((s, it) => s + (p11shares(g, it)[me] || 0), 0); };
const p11total = (g) => g.items.reduce((s, it) => s + it.a, 0);
const p11last = (g) => g.items.slice().sort((a, b) => b.t.localeCompare(a.t))[0];
const p11posTxt = (v) => v >= 1 ? `Nerima ${rb(v)}` : v <= -1 ? `Kurang ${rb(-v)}` : 'Lunas';
const p11soon = (t) => `<p class="p11-soon">${ic('clock', 14, 2.2)}<span>${t}</span></p>`;
const p11gic = (g, s = 40) => stile(g.icon || 'users', g.color || P11C[0], s);
// urutan kartu di HP (dua kolom laptop jadi satu): sisipin order di tag pembuka kartu/hero
const p11o = (h, n) => h.replace(' style="', ` style="order:${n};`); // style pertama = punya kartu/hero itu sendiri

// ---------- tab di Patungan + chip di hero Per orang ----------
function p11tabs(on) {
  const n = (S.grup || []).length;
  return `<nav class="p8-tabs p11-tabs" aria-label="Jenis patungan"><a href="#patungan"${on === 'orang' ? ' class="on" aria-current="page"' : ''}>${ic('user-round', 16, 2)}Per orang</a>`
    + `<a href="#patungan-grup"${on === 'grup' ? ' class="on" aria-current="page"' : ''}>${ic('users', 16, 2)}Grup${n ? `<span class="p8-tn">${n}</span>` : ''}</a></nav>`;
}
function p11chip() {
  const pi = grupPiutang(), ut = grupUtang();
  return pi ? p8chip('users', 'Di temen grup', rb(pi)) : ut ? p8chip('users', 'Kurang di grup', rb(ut)) : '';
}

// ---------- daftar grup ----------
function p11card(g) {
  const pos = p11pos(g), last = p11last(g), others = g.members.filter((m) => !m.me);
  const st = pos >= 1 ? badge('Kamu nerima', 'ok', 'arrow-down-left') : pos <= -1 ? badge('Kamu kurang', 'w', 'arrow-up-right') : badge('Lunas', 'ok', 'circle-check');
  return `<a class="p11-gc" href="#patungan-grup-${g.id}">${p11gic(g, 46)}<div class="p11-gm"><b class="p8-t1">${esc(g.name)}</b>`
    + `<p class="cap p8-t1">${g.members.length} anggota<span class="p11-wd"> · ${last ? `terakhir ${dm(last.t)}` : 'belum ada catatan'}</span></p>`
    + `<span class="p8-stack">${others.slice(0, 5).map((m) => pav(m.name, 24)).join('')}</span></div>`
    + `<div class="p8-r"><b class="num" style="font-size:18px">${rb(Math.abs(Math.round(pos)))}</b>${st}</div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3);flex:none"')}</a>`;
}
function p11eff(g) {
  const row = (i, c, t, s) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 34)}<div style="flex:1"><b style="font-size:15px">${t}</b><p class="cap">${s}</p></div></div>`;
  const tot = g ? p11total(g) : 0;
  return card(`<h2 class="h3">Efek ke jatahmu</h2>`
    + row('wallet', '#257de0', 'Pas kamu yang bayar', 'Saldo turun penuh. Bagian temen jadi uang di temen, jatahmu naik lagi pas mereka transfer.')
    + row('lock', '#E8590C', 'Pas temen yang bayar', 'Saldomu nggak berkurang. Bagianmu jadi utang di grup, dikunci dari jatah sampai lunas.')
    + row('chart-pie', '#6741D9', 'Di Budget dan Laporan', g && tot ? `Cuma bagianmu yang dihitung: ${rb(p11mine(g))} dari ${rb(tot)} pengeluaran grup.` : 'Cuma bagianmu yang dihitung, bukan totalnya.'));
}
function p11empty() {
  const step = (n, i, c, t, s) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 36)}<div style="flex:1"><b style="font-size:15px">${n}. ${t}</b><p class="cap">${s}</p></div></div>`;
  return `<div class="g12">`
    + p8hero(`${ic('users', 15, 2.2)}Grup patungan`, `Rp0<span> belum ada grup</span>`, 'Buat yang bareng terus, kayak anak kos, temen kantor, atau trip. Siapa aja boleh bayar duluan, nanti dihitungin siapa transfer ke siapa.',
      `<div class="p8-acts" style="position:relative">${btn('Bikin grup', 'sm', { icon: 'plus', is: 16, href: '#patungan-grup-baru', style: 'background:#fff;color:var(--brand-ink)' })}</div>`,
      { cls: 'c7', orn: `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${['Bayu', 'Gilang', 'Teddy', 'Sasa'].map((n) => pav(n, 38)).join('')}</span>` })
    + card(`<h2 class="h3">Cara kerjanya</h2>`
      + step(1, 'users', '#6741D9', 'Bikin grup', 'Ketik nama anggotanya. Mereka nggak harus punya akun.')
      + step(2, 'receipt', '#0E8F6E', 'Catat tiap ada yang bayar', 'Bagi rata ke yang ikut, atau atur nominal per orang.')
      + step(3, 'hand-coins', '#257de0', 'Lunasin sekali jalan', 'Dihitungin transfer paling sedikit biar semua impas.'), 'c5')
    + card(`<div><h2 class="h3">Mulai dari contoh</h2><p class="cap" style="margin-top:2px">Namanya bisa diganti nanti.</p></div>`
      + `<div class="p11-tpl">${P11T.map(([n, i, c, d], k) => `<button type="button" class="dur" data-act="p11Tpl" data-i="${k}">${stile(i, c, 40)}<span style="flex:1;text-align:left;min-width:0"><b style="display:block;font-size:15px">${n}</b><span class="cap">${d}</span></span>${ic('plus', 18, 2)}</button>`).join('')}</div>`, 'c12')
    + `</div>`;
}
ACT.p11Tpl = (el) => { const [n, i, c] = P11T[+el.dataset.i]; P11.pre = { 'gb.n': n === 'Kos' ? 'Anak kos' : n === 'Kantor' ? 'Makan siang kantor' : 'Trip', 'gb.icon': i, 'gb.color': c }; go('patungan-grup-baru'); };
PAGES.grup = () => {
  p11init();
  const hd = head('Patungan', 'Bareng-bareng sama anak kos, kantor, atau trip', btn('Grup', 'p sm', { icon: 'plus', is: 16, href: '#patungan-grup-baru' })) + p11tabs('grup');
  if (!S.grup.length) return hd + p11empty();
  const gs = S.grup.slice().sort((a, b) => Math.abs(p11pos(b)) - Math.abs(p11pos(a)));
  const pi = grupPiutang(), ut = grupUtang(), nIn = gs.filter((g) => p11pos(g) >= 1), nOut = gs.filter((g) => p11pos(g) <= -1);
  let big, sub;
  if (pi) { const nP = new Set(gs.flatMap((g) => p11plan(g).filter((t) => t.to === p11me(g).id).map((t) => talKey(p11real(g, t.from))))).size; big = `${rb(pi)}<span> di ${nP} temen grup</span>`; sub = `Di ${esc(p11list(nIn.map((g) => g.name)))}. Jatahmu naik lagi pas mereka transfer, uangnya nggak dihitung pemasukan.`; }
  else if (ut) { big = `${rb(ut)}<span> kamu kurang di grup</span>`; sub = `Di ${esc(p11list(nOut.map((g) => g.name)))}. Udah dikunci dari jatahmu sampai kamu lunasin, jadi nggak bakal kepake jajan.`; }
  else { big = `Rp0<span> semua grup lunas</span>`; sub = 'Nggak ada yang perlu kamu tagih atau transfer.'; }
  const hero = p8hero(`${ic('users', 15, 2.2)}Grup patungan`, big, sub, `<div class="p8-chips">${pi && ut ? p8chip('arrow-up-right', 'Kamu kurang', rb(ut)) : ''}${p8chip('users', 'Grup', `${gs.length}`)}${p8chip('receipt', 'Pengeluaran grup', rb(p8sum(gs, p11total)))}</div>`,
    { orn: `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${gs.slice(0, 3).map((g) => `<span class="p11-hg">${p11gic(g, 38)}</span>`).join('')}</span>` });
  const list = card(ct('Grup kamu', `<span class="cap">${gs.length} grup</span>`) + `<div class="p11-gl">${gs.map(p11card).join('')}</div>`
    + btn('Grup baru', 's', { icon: 'plus', is: 18, href: '#patungan-grup-baru' }));
  const tip = card(`<h2 class="h3">Grup atau per orang?</h2>`
    + `<div class="row" style="gap:12px;align-items:flex-start">${stile('user-round', '#0F8BA0', 34)}<div style="flex:1"><b style="font-size:15px">Per orang</b><p class="cap">Sekali-sekali kamu nalangin temen, atau temen nalangin kamu.</p></div></div>`
    + `<div class="row" style="gap:12px;align-items:flex-start">${stile('users', '#6741D9', 34)}<div style="flex:1"><b style="font-size:15px">Grup</b><p class="cap">Yang bareng terus dan gantian bayar. Dihitung bersihnya, jadi nggak saling transfer bolak-balik.</p></div></div>`);
  return hd + `<div class="p8-g"><div class="c7 p8-col">${hero}${list}</div><div class="c5 p8-col">${p11eff()}${tip}</div></div>`;
};

// ---------- grup baru ----------
const p11mem = () => (Array.isArray(UI['gb.mem']) ? UI['gb.mem'] : []);
function p11addNames(list, raw) {
  const have = new Set(list.map((n) => n.toLowerCase()).concat([String(S.user.name).toLowerCase(), 'kamu', 'aku']));
  String(raw || '').split(/[,;]|\s+dan\s+/).map((s) => cap1(s.trim().replace(/\s+/g, ' '))).filter(Boolean).forEach((n) => { if (!have.has(n.toLowerCase()) && n.length <= 24) { list.push(n); have.add(n.toLowerCase()); } });
  return list;
}
PAGES.grupBaru = () => {
  p11init();
  if (P11.pre) { Object.assign(UI, P11.pre); P11.pre = null; }
  const icon = val('gb.icon', 'house'), color = val('gb.color', P11C[0]), mem = p11mem();
  const used = [...new Set([...(S.talangan || []).map((t) => t.who.trim()), ...S.grup.flatMap((g) => g.members.filter((m) => !m.me).map((m) => m.name))])];
  const sug = used.filter((n) => !mem.some((m) => m.toLowerCase() === n.toLowerCase())).slice(0, 6);
  const icons = `<div class="p11-ics">${P11I.map(([i, t]) => `<button type="button" class="p11-ic${icon === i ? ' on' : ''}" data-act="setr" data-k="gb.icon" data-v="${i}" aria-pressed="${icon === i}" aria-label="${t}">${stile(i, color, 38)}<span>${t}</span></button>`).join('')}</div>`;
  const colors = `<div class="p11-sws">${P11C.map((c) => `<button type="button" class="p11-sw${color === c ? ' on' : ''}" data-act="setr" data-k="gb.color" data-v="${c}" style="--c:${c}" aria-pressed="${color === c}" aria-label="Warna ${c}"></button>`).join('')}</div>`;
  const chips = `<div class="p11-mcs"><span class="p11-mc on is">${pav(S.user.name, 24)}Kamu</span>${mem.map((n, i) => `<span class="p11-mc">${pav(n, 24)}${esc(n)}<button type="button" class="p11-x" data-act="p11Rm" data-i="${i}" aria-label="Hapus ${esc(n)}">${ic('x', 14, 2.4)}</button></span>`).join('')}</div>`;
  const add = `<div class="row" style="gap:8px"><label class="inp" style="flex:1;min-width:0;font-size:17px;font-weight:600">${ic('user-plus', 18, 2, ' style="color:var(--ink-3)"')}<input class="fi" data-in="gb.add" data-enter="p11Add" value="${esc(val('gb.add', ''))}" placeholder="Ketik nama anggota" autocomplete="off" aria-label="Nama anggota"></label>${btn('Tambah', 's', { act: 'p11Add', style: 'width:auto;padding:0 18px' })}</div>`
    + (sug.length ? `<div class="row" style="gap:6px;flex-wrap:wrap"><span class="cap">Pernah patungan:</span>${sug.map((n) => `<button type="button" class="pill sm" data-act="p11Sug" data-n="${esc(n)}" style="padding-left:4px;min-height:30px">${pav(n, 22)}${esc(n)}</button>`).join('')}</div>` : '');
  const prev = () => {
    const n = String(val('gb.n', '')).trim(), ok = n && p11mem().length;
    const g = { id: 'x', name: n || 'Nama grup', icon, color, members: [{ id: 'me', name: S.user.name, me: true }, ...p11mem().map((m, i) => ({ id: 'm' + i, name: m }))], items: [], lunas: [] };
    return `<div class="p11-pv">${p11gic(g, 52)}<div style="flex:1;min-width:0"><b class="p8-t1" style="font-size:18px">${esc(g.name)}</b><p class="cap">${g.members.length} anggota, termasuk kamu</p><span class="p8-stack" style="margin-top:6px">${g.members.map((m) => pav(m.me ? S.user.name : m.name, 26)).join('')}</span></div></div>`
      + `<div class="p8-res"><p class="cap">Anggota nggak perlu punya akun. Kamu yang nyatet buat semua, saldo tiap orang dihitung otomatis.</p></div>`
      + (ok ? '' : `<p class="cap row" style="gap:6px">${ic('info', 15, 2)}<span>${n ? 'Tambahin minimal satu anggota lagi.' : 'Kasih nama grupnya dulu.'}</span></p>`)
      + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: '#patungan-grup', style: 'width:auto;padding:0 22px' })}${btn('Simpan grup', 'p', { act: 'p11Save', style: 'width:auto;padding:0 22px', disabled: !ok })}</div>`;
  };
  return head('Grup baru', 'Buat yang bareng terus dan gantian bayar', '', ['Patungan', '#patungan-grup'])
    + `<div class="p8-g">` + card(fld('Nama grup', textIn('gb.n', 'misal: Kos Bu Sri', 'Nama grup', { max: 32 })) + fld('Ikon', icons) + fld('Warna', colors) + fld('Anggota', chips + add), 'c7')
    + card(`<h2 class="h3">Nanti kelihatannya gini</h2>` + live('gbp', prev, 'div', ' style="display:grid;gap:14px"'), 'c5 p8-stick') + '</div>';
};
ACT.p11Add = () => { const el = document.querySelector('[data-in="gb.add"]'); const raw = el ? el.value : val('gb.add'); if (!String(raw).trim()) return; UI['gb.mem'] = p11addNames(p11mem().slice(), raw); UI['gb.add'] = ''; return 'render'; };
ACT.p11Sug = (el) => { UI['gb.mem'] = p11addNames(p11mem().slice(), el.dataset.n); return 'render'; };
ACT.p11Rm = (el) => { const m = p11mem().slice(); m.splice(+el.dataset.i, 1); UI['gb.mem'] = m; return 'render'; };
ACT.p11Save = () => {
  p11init();
  const pend = document.querySelector('[data-in="gb.add"]'); if (pend && pend.value.trim()) UI['gb.mem'] = p11addNames(p11mem().slice(), pend.value);
  const n = String(val('gb.n', '')).trim(), mem = p11mem();
  if (!n) { toast('Kasih nama grupnya dulu ya', null, 'circle-alert'); return; }
  if (!mem.length) { toast('Tambahin minimal satu anggota lagi', null, 'circle-alert'); return; }
  const g = { id: 'g' + uid(), name: cap1(n), icon: val('gb.icon', 'house'), color: val('gb.color', P11C[0]), since: iso(new Date()), members: [{ id: 'me', name: S.user.name, me: true }, ...mem.map((m) => ({ id: 'm' + uid(), name: m }))], items: [], lunas: [] };
  S.grup.push(g); save(); UI = {}; go('patungan-grup-' + g.id);
  toast(`Grup ${esc(g.name)} jadi. Catat pengeluaran pertamanya`, () => { S.grup = S.grup.filter((x) => x.id !== g.id); });
};

// ---------- detail grup ----------
function p11nf(back) {
  return head('Grup', '', '', back) + `<div class="g12"><div class="c6">${card(`<p class="h3">Grupnya nggak ketemu</p><p class="cap">Mungkin udah dihapus.</p>${btn('Balik ke Grup', 's', { href: '#patungan-grup' })}`)}</div></div>`;
}
function p11trRow(g, t) {
  const me = p11me(g).id, out = t.from === me, inn = t.to === me;
  const sub = out ? 'Dari dompetmu, udah dikunci' : inn ? 'Tandain pas udah masuk' : 'Di antara mereka';
  return `<button type="button" class="p11-tr${out || inn ? ' me' : ''}" data-act="p11LGo" data-g="${g.id}" data-f="${t.from}" data-t="${t.to}" data-a="${t.a}">`
    + `<span class="p11-trp">${pav(p11real(g, t.from), 32)}${ic('arrow-right', 15, 2.4)}${pav(p11real(g, t.to), 32)}</span>`
    + `<span class="p11-trm"><b class="p8-t1">${esc(p11who(g, t.from))} ke ${esc(p11who(g, t.to, true))}</b><span class="cap">${sub}</span></span>`
    + `<b class="num${out ? ' out' : inn ? ' in' : ''}">${out ? '-' : inn ? '+' : ''}${rb(t.a)}</b>${ic('chevron-right', 16, 2, ' style="color:var(--ink-3);flex:none"')}</button>`;
}
function p11itemRow(g, it) {
  const sh = p11shares(g, it), mine = sh[p11me(g).id] || 0, cnt = Object.keys(sh).length, x = it.tx && S.tx.find((q) => q.id === it.tx);
  const how = it.split?.type === 'nominal' ? ' · nominal per orang' : cnt === g.members.length ? '' : ` · dibagi ${cnt} orang`;
  const inner = `${tile(it.cat || 'belanja', 36)}<div style="flex:1;min-width:0"><b class="p8-t1">${esc(it.n)}</b><p class="cap p8-t1">${dm(it.t)} · ${esc(p11who(g, it.by))} yang bayar${how}</p></div>`
    + `<div class="p8-r"><b class="num">${rb(it.a)}</b><span class="cap">${mine ? `bagianmu ${rb(mine)}` : 'kamu nggak ikut'}</span></div>`;
  return x ? `<a class="p8-it" href="#transaksi-${x.id}">${inner}</a>` : `<div class="p8-it">${inner}</div>`;
}
function p11lunasRow(g, l) {
  const x = l.tx && S.tx.find((q) => q.id === l.tx);
  const inner = `${itile('hand-coins', '#2B8A3E', 36)}<div style="flex:1;min-width:0"><b class="p8-t1">${esc(p11who(g, l.from))} transfer ke ${esc(p11who(g, l.to, true))}</b><p class="cap">${dm(l.t)} · lunasin</p></div><div class="p8-r"><b class="num">${rb(l.a)}</b>${badge('Lunas', 'ok', 'check')}</div>`;
  return x ? `<a class="p8-it" href="#transaksi-${x.id}">${inner}</a>` : `<div class="p8-it">${inner}</div>`;
}
function p11rekap(g, plan) {
  const nm = (id) => p11real(g, id);
  return `Rekap patungan ${g.name}, biar semua impas:\n${plan.map((t) => `- ${nm(t.from)} transfer ke ${nm(t.to)} ${rp(t.a)}`).join('\n')}\nMakasih!`;
}
PAGES.grupDetail = (id) => {
  p11init();
  const g = G11(id); if (!g) return p11nf(['Patungan', '#patungan-grup']);
  const me = p11me(g).id, pos = Math.round(p11pos(g)), plan = p11plan(g), bal = p11bal(g), others = g.members.filter((m) => !m.me);
  let big, sub;
  if (pos >= 1) { const from = plan.filter((t) => t.to === me).map((t) => p11who(g, t.from)); big = `Kamu nerima <span class="num">${rb(pos)}</span>`; sub = `${from.length ? `Dari ${esc(p11list(from))}. ` : ''}Jatahmu naik lagi pas mereka transfer.`; }
  else if (pos <= -1) { const to = plan.filter((t) => t.from === me).map((t) => p11who(g, t.to)); big = `Kamu kurang <span class="num">${rb(-pos)}</span>`; sub = `${to.length ? `Ke ${esc(p11list(to))}. ` : ''}Udah dikunci dari jatahmu sampai kamu lunasin.`; }
  else { big = 'Kamu udah lunas'; sub = plan.length ? 'Bagianmu udah beres. Tinggal yang lain saling transfer.' : g.items.length ? 'Semua anggota udah impas. Mantap.' : 'Belum ada yang dicatat. Mulai dari yang terakhir dibayar.'; }
  const cta = `<div class="p8-acts" style="position:relative">${btn('Catat di grup', 'sm', { icon: 'plus', is: 16, href: `#patungan-grup-${g.id}-catat`, style: 'background:#fff;color:var(--brand-ink)' })}`
    + (plan.length ? btn('Lunasin', 'sm', { icon: 'hand-coins', is: 16, href: `#patungan-grup-${g.id}-lunas`, style: `${GLASS};color:var(--on-brand)` }) : '') + '</div>';
  const hero = p8hero(`${p11gic(g, 30)}${esc(g.name)}`, big, sub, `<div class="p8-chips">${p8chip('receipt', 'Total grup', rb(p11total(g)))}${p8chip('user-round', 'Bagianmu', rb(p11mine(g)))}</div>${cta}`,
    { small: true, orn: `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${others.slice(0, 4).map((m) => pav(m.name, 38)).join('')}</span>` });
  const msg = p11rekap(g, plan);
  const cara = card(ct('Cara lunasin', `<span class="cap">${plan.length ? `${plan.length} transfer` : 'Beres'}</span>`)
    + (plan.length ? `<p class="cap" style="margin-top:-6px">Jumlah transfer paling sedikit biar semua impas. Klik buat nandain udah dibayar.</p><div class="p11-trs">${plan.map((t) => p11trRow(g, t)).join('')}</div>`
      + `<div class="p8-acts"><a class="btn s sm" href="${waLink(msg)}" target="_blank" rel="noopener">${ic('send', 16, 2)}Kirim rekap</a>${btn('Salin rekap', 'g sm', { icon: 'copy', is: 16, act: 'p8Copy', data: { t: msg } })}</div>`
      : `<div class="empty">${ic('circle-check', 20, 2, ' style="color:var(--positive)"')}<span>${g.items.length ? 'Semua anggota udah impas. Nggak ada yang perlu transfer.' : 'Belum ada pengeluaran, jadi belum ada yang perlu transfer.'}</span></div>`));
  const ev = [...g.items.map((it) => ({ t: it.t, h: p11itemRow(g, it) })), ...(g.lunas || []).map((l) => ({ t: l.t, h: p11lunasRow(g, l) }))].sort((a, b) => b.t.localeCompare(a.t));
  const riw = card(ct('Riwayat', `<span class="cap">${g.items.length} pengeluaran${(g.lunas || []).length ? `, ${g.lunas.length} lunasin` : ''}</span>`)
    + (ev.length ? `<div class="p8-its">${ev.map((e) => e.h).join('')}</div>` : `<div class="empty">${ic('receipt', 20, 2)}<span>Belum ada yang dicatat di grup ini.</span></div>${btn('Catat di grup', 's', { icon: 'plus', is: 18, href: `#patungan-grup-${g.id}-catat` })}`));
  const paid = {}, share = {}, sent = {}, recv = {};
  g.items.forEach((it) => { paid[it.by] = (paid[it.by] || 0) + it.a; Object.entries(p11shares(g, it)).forEach(([k, v]) => { share[k] = (share[k] || 0) + v; }); });
  (g.lunas || []).forEach((l) => { sent[l.from] = (sent[l.from] || 0) + l.a; recv[l.to] = (recv[l.to] || 0) + l.a; });
  const mx = Math.max(1, ...Object.values(bal).map((v) => Math.abs(v)));
  const mrow = (m) => {
    const v = Math.round(bal[m.id] || 0), extra = sent[m.id] ? `, udah transfer ${rb(sent[m.id])}` : recv[m.id] ? `, udah nerima ${rb(recv[m.id])}` : '';
    return `<div class="p11-mb">${pav(p11real(g, m.id), 36)}<div style="flex:1;min-width:0;display:grid;gap:5px"><div class="between" style="gap:8px"><b class="p8-t1">${esc(m.me ? 'Kamu' : m.name)}</b><b class="num">${v >= 1 ? '+' : v <= -1 ? '-' : ''}${rb(Math.abs(v))}</b></div>`
      + `<div class="p11-bar" aria-hidden="true"><i class="${v >= 0 ? 'pos' : 'neg'}" style="--w:${Math.round(Math.abs(v) / mx * 100)}%"></i></div>`
      + `<p class="cap">${v >= 1 ? 'Nerima' : v <= -1 ? 'Kurang' : 'Impas'} · bayarin ${rb(paid[m.id] || 0)}, ${m.me ? 'bagianmu' : 'bagiannya'} ${rb(share[m.id] || 0)}${extra}</p></div></div>`;
  };
  const saldo = card(ct('Saldo anggota', `<span class="cap">${g.members.length} orang</span>`) + `<div class="p11-mbs">${g.members.slice().sort((a, b) => (bal[b.id] || 0) - (bal[a.id] || 0)).map(mrow).join('')}</div>`
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Plus berarti nerima, minus berarti masih kurang. Kalau dijumlah, hasilnya selalu nol.</span></p>`);
  const inv = card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('user-plus', '#0F8BA0', 36)}<div style="flex:1;min-width:0"><h2 class="h3">Undang anggota</h2><p class="cap">Biar tiap orang bisa nyatet sendiri dan saldonya muncul di HP masing-masing. Catatannya dikunci pakai kata kunci bareng.</p></div></div>`
    + `<div class="between" style="gap:10px;flex-wrap:wrap"><span class="p8-stack p11-st">${others.slice(0, 6).map((m) => pav(m.name, 30)).join('')}</span>${btn('Undang anggota', 's sm', { icon: 'link', is: 16, href: `#patungan-grup-${g.id}-undang` })}</div>`
    + p11soon('Nyusul pas akun tersambung. Sampai itu, kamu yang nyatet buat semua.'));
  const conf = val('gd.del') === '1';
  const atur = card(ct('Atur grup') + fld('Tambah anggota', `<div class="row" style="gap:8px"><label class="inp" style="flex:1;min-width:0;font-size:17px;font-weight:600">${ic('user-plus', 18, 2, ' style="color:var(--ink-3)"')}<input class="fi" data-in="gd.add" data-enter="p11MAdd" data-g="${g.id}" value="${esc(val('gd.add', ''))}" placeholder="Nama anggota baru" autocomplete="off" aria-label="Nama anggota baru"></label>${btn('Tambah', 's', { act: 'p11MAdd', data: { g: g.id }, style: 'width:auto;padding:0 18px' })}</div>`)
    + (conf ? `<div class="p8-conf"><b>Hapus grup ${esc(g.name)}?</b><p class="cap">Saldo grupnya ikut hilang. Transaksi di dompetmu tetap ada.</p><div class="p8-acts">${btn('Batal', 's sm', { act: 'setr', data: { k: 'gd.del', v: '' } })}${btn('Ya, hapus grup', 'p sm', { act: 'p11Del', data: { g: g.id } })}</div></div>`
      : btn('Hapus grup', 'g sm', { icon: 'trash-2', is: 16, act: 'setr', data: { k: 'gd.del', v: '1' }, style: 'justify-self:start' })));
  return head(esc(g.name), `${g.members.length} anggota · grup patungan`, '', ['Patungan', '#patungan-grup'])
    + `<div class="p8-g p11-dg"><div class="c7 p8-col">${p11o(hero, 1)}${p11o(cara, 2)}${p11o(riw, 4)}</div><div class="c5 p8-col">${p11o(saldo, 3)}${p11o(inv, 5)}${p11o(p11eff(g), 6)}${p11o(atur, 7)}</div></div>`;
};
ACT.p11MAdd = (el) => {
  const g = G11(el.dataset.g); if (!g) return;
  const inp = document.querySelector('[data-in="gd.add"]'), raw = inp ? inp.value : val('gd.add');
  const before = g.members.filter((m) => !m.me).map((m) => m.name), add = p11addNames(before.slice(), raw).slice(before.length);
  if (!add.length) { toast(String(raw).trim() ? 'Nama itu udah ada di grup' : 'Ketik namanya dulu ya', null, 'circle-alert'); return; }
  const ids = add.map((n) => { const m = { id: 'm' + uid(), name: n }; g.members.push(m); return m.id; });
  UI['gd.add'] = ''; save(); toast(`${esc(p11list(add))} masuk ${esc(g.name)}`, () => { g.members = g.members.filter((m) => !ids.includes(m.id)); }, 'user-plus'); return 'render';
};
ACT.p11Del = (el) => {
  const i = S.grup.findIndex((g) => g.id === el.dataset.g); if (i < 0) return;
  const [g] = S.grup.splice(i, 1); save(); UI = {}; go('patungan-grup');
  toast(`Grup ${esc(g.name)} dihapus`, () => { S.grup.splice(i, 0, g); });
};

// ---------- catat di grup ----------
function p11calc(g) {
  const me = p11me(g).id, a = numIn(val('gc.a')), by = val('gc.by', me), mode = val('gc.mode', 'rata');
  const cat = val('gc.cat', P11CAT[g.icon] || 'makan'), n = cap1(String(val('gc.n', '')).trim()) || CAT[cat][0];
  const w = val('gc.w', S.lastWallet[cat] && W(S.lastWallet[cat]) ? S.lastWallet[cat] : p8bank().id);
  let split, sh, diff = 0;
  if (mode === 'nominal') {
    const amt = {}; g.members.forEach((m) => { const v = numIn(UI['gc.sh.' + m.id]); if (v > 0) amt[m.id] = v; });
    split = { type: 'nominal', amt }; sh = { ...amt }; diff = a - p8sum(Object.values(amt));
  } else {
    const who = Array.isArray(UI['gc.who']) ? UI['gc.who'] : g.members.map((m) => m.id);
    split = { type: 'rata', who: g.members.map((m) => m.id).filter((id) => who.includes(id)) };
    sh = a ? p11shares(g, { a, by, split }) : {};
  }
  return { me, a, by, mode, cat, n, w, split, sh, diff };
}
PAGES.grupCatat = (id) => {
  p11init();
  const g = G11(id); if (!g) return p11nf(['Patungan', '#patungan-grup']);
  const me = p11me(g).id, c = p11calc(g), nm = (m) => (m.me ? 'Kamu' : m.name);
  const wo = S.wallets.map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const payer = `<div class="p11-mcs">${g.members.map((m) => `<button type="button" class="p11-mc${c.by === m.id ? ' on' : ''}" data-act="setr" data-k="gc.by" data-v="${m.id}" aria-pressed="${c.by === m.id}">${pav(p11real(g, m.id), 24)}${esc(nm(m))}</button>`).join('')}</div>`;
  const who = c.mode === 'rata' ? c.split.who : [];
  const split = c.mode === 'rata'
    ? `<div class="p11-mcs">${g.members.map((m) => { const on = who.includes(m.id); return `<button type="button" class="p11-mc${on ? ' on' : ''}" data-act="p11Who" data-id="${m.id}" aria-pressed="${on}">${pav(p11real(g, m.id), 24)}${esc(nm(m))}${on ? ic('check', 14, 2.6) : ''}</button>`; }).join('')}</div><p class="cap">Yang nggak ikut tinggal diklik biar lepas.</p>`
    : `<div class="p8-sec">${g.members.map((m) => `<div class="row" style="gap:10px">${pav(p11real(g, m.id), 32)}<b style="flex:1;min-width:0;font-size:15px" class="p8-t1">${esc(nm(m))}</b><div style="width:170px">${moneyIn('gc.sh.' + m.id, '0', false, 'Bagian ' + nm(m))}</div></div>`).join('')}<p class="cap">Yang nggak ikut biarin kosong.</p></div>`;
  const result = () => {
    const c = p11calc(g);
    if (!c.a) return `<div class="p8-res" style="text-align:center;justify-items:center;padding:24px 10px">${itile('calculator', '#6B7280', 48)}<b>Isi nominalnya dulu</b><p class="cap">Nanti kelihatan bagian tiap orang, posisimu di grup, sama efeknya ke jatahmu.</p></div>`;
    const row = (m, v) => `<div class="row" style="gap:10px">${pav(p11real(g, m.id), 32)}<div style="flex:1;min-width:0"><b class="p8-t1" style="font-size:15px">${esc(nm(m))}</b>${m.id === c.by ? '<p class="cap">Yang bayar</p>' : ''}</div><b class="num">${rp(v)}</b></div>`;
    const rows = g.members.filter((m) => c.sh[m.id] > 0).map((m) => row(m, c.sh[m.id])).join('');
    const J = jatah(), pos = p11pos(g), mine = c.sh[me] || 0, byMe = c.by === me;
    const pos2 = pos + (byMe ? c.a : 0) - mine, lockD = Math.max(0, -pos2) - Math.max(0, -pos);
    const d = p8day((J.free - (byMe ? c.a : 0) - lockD) / Math.max(1, J.p.left));
    const eff = byMe ? `Saldo ${esc(W(c.w)?.name || 'dompet')} turun ${rb(c.a)}. ${c.a - mine > 0 ? `${rb(c.a - mine)} jadi uang di temen grup.` : ''}`
      : mine ? (lockD > 0 ? `Saldo dompetmu nggak berkurang. Bagianmu ${rb(mine)} jadi utang di grup, dikunci dari jatah sampai lunas.` : `Saldo dompetmu nggak berkurang. Bagianmu ${rb(mine)} dipotong dari yang temen grup utang ke kamu.`) : 'Kamu nggak ikut, jadi saldo dan jatahmu nggak berubah.';
    const bad = !Object.keys(c.sh).length || c.diff;
    return (rows ? `<div class="p8-sec">${rows}</div>` : '')
      + (c.diff ? `<div class="p11-warn">${ic('triangle-alert', 16, 2)}<span>${c.diff < 0 ? `Bagiannya kelebihan ${rb(-c.diff)} dari total` : `Masih kurang ${rb(c.diff)} biar pas sama total`}</span></div>` : '')
      + (!Object.keys(c.sh).length && !c.diff ? `<div class="p11-warn">${ic('triangle-alert', 16, 2)}<span>Pilih minimal satu orang yang ikut</span></div>` : '')
      + (bad ? '' : `<div class="p8-res"><div class="between"><span class="cap">Posisimu di grup jadi</span><b class="num">${p11posTxt(pos2)}</b></div><div class="between"><span class="cap">Jatah harian jadi</span><b class="num">${rb(d)}</b></div><p class="cap">${eff} Di Budget cuma bagianmu yang dihitung.</p></div>`)
      + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: `#patungan-grup-${g.id}`, style: 'width:auto;padding:0 22px' })}${btn('Simpan', 'p', { act: 'p11CSave', data: { g: g.id }, style: 'width:auto;padding:0 22px', disabled: !!bad })}</div>`;
  };
  return head('Catat di grup', esc(g.name), '', [g.name, `#patungan-grup-${g.id}`])
    + `<div class="p8-g">` + card(fld('Nominal', moneyIn('gc.a', '0', true, 'Nominal'))
      + `<div class="g2" style="gap:14px">${fld('Buat apa', textIn('gc.n', 'misal: Wifi Desember', 'Buat apa', { max: 40 }))}${fld('Kategori', `<label class="inp fsel-w">${selectBox('gc.cat', catOpts('out'), c.cat, 'Kategori')}</label>`)}</div>`
      + fld('Dibayar siapa', payer)
      + (c.by === me ? fld('Dibayar pakai', `<label class="inp fsel-w">${selectBox('gc.w', wo, c.w, 'Dompet')}</label>`)
        : `<p class="cap row" style="gap:8px;align-items:flex-start;margin-top:-4px">${ic('hand-coins', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${esc(p11who(g, c.by))} yang bayar, jadi nggak ada transaksi di dompetmu. Bagianmu dicatat sebagai utang di grup.</span></p>`)
      + fld('Cara bagi', `<div class="row" style="gap:6px;flex-wrap:wrap">${pill('Bagi rata', c.mode === 'rata', 'setr', { k: 'gc.mode', v: 'rata' })}${pill('Nominal per orang', c.mode === 'nominal', 'setr', { k: 'gc.mode', v: 'nominal' })}</div>`)
      + fld(c.mode === 'rata' ? 'Dibagi rata ke' : 'Bagian tiap orang', split), 'c7')
    + card(`<h2 class="h3">Hasilnya</h2>` + live('gcr', result, 'div', ' style="display:grid;gap:14px"'), 'c5 p8-stick') + '</div>';
};
ACT.p11Who = (el) => {
  const g = G11(ROUTE.p[0]); if (!g) return;
  const cur = Array.isArray(UI['gc.who']) ? UI['gc.who'].slice() : g.members.map((m) => m.id), id = el.dataset.id;
  UI['gc.who'] = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; return 'render';
};
ACT.p11CSave = (el) => {
  const g = G11(el.dataset.g); if (!g) return;
  const c = p11calc(g);
  if (!c.a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (!Object.keys(c.sh).length) { toast('Pilih minimal satu orang yang ikut', null, 'circle-alert'); return; }
  if (c.diff) { toast('Bagiannya belum pas sama total', null, 'circle-alert'); return; }
  const it = { id: 'gi' + uid(), n: c.n, a: c.a, by: c.by, split: c.split, t: iso(new Date()), cat: c.cat }, mine = c.sh[c.me] || 0;
  let x = null;
  if (c.by === c.me) { x = addTx({ k: 'out', a: c.a, cat: c.cat, w: c.w, n: c.n, mine, grup: g.id, gi: it.id }); S.lastWallet[c.cat] = c.w; }
  else if (mine) x = addTx({ k: 'out', a: mine, cat: c.cat, w: '', by: p11real(g, c.by), n: c.n, grup: g.id, gi: it.id }); // dibayarin temen grup: tanpa dompet
  if (x) it.tx = x.id;
  g.items.push(it); save(); UI = {}; go('patungan-grup-' + g.id);
  toast(`${esc(c.n)} ${rb(c.a)} kecatat di ${esc(g.name)}`, () => { if (x) removeTx(x.id); g.items = g.items.filter((q) => q.id !== it.id); });
};

// ---------- lunasin ----------
ACT.p11LGo = (el) => { P11.pre = { 'gl.from': el.dataset.f, 'gl.to': el.dataset.t, 'gl.a': el.dataset.a }; go(`patungan-grup-${el.dataset.g}-lunas`); };
const p11cap = (g, f, t) => { const b = p11bal(g); return Math.max(0, Math.round(Math.min(-(b[f] || 0), b[t] || 0))); };
ACT.p11LSel = (el) => { UI[el.dataset.k] = el.value; const g = G11(ROUTE.p[0]); if (g) UI['gl.a'] = String(p11cap(g, val('gl.from'), val('gl.to'))); return 'render'; };
ACT.p11LPick = (el) => { UI['gl.from'] = el.dataset.f; UI['gl.to'] = el.dataset.t; UI['gl.a'] = el.dataset.a; return 'render'; };
PAGES.grupLunas = (id) => {
  p11init();
  const g = G11(id); if (!g) return p11nf(['Patungan', '#patungan-grup']);
  if (P11.pre) { Object.assign(UI, P11.pre); P11.pre = null; }
  const me = p11me(g).id, plan = p11plan(g);
  if (UI['gl.from'] == null) { const t = plan.find((q) => q.from === me || q.to === me) || plan[0]; if (t) Object.assign(UI, { 'gl.from': t.from, 'gl.to': t.to, 'gl.a': String(t.a) }); else Object.assign(UI, { 'gl.from': me, 'gl.to': g.members.find((m) => !m.me)?.id || me, 'gl.a': '0' }); }
  const f = val('gl.from'), to = val('gl.to'), cap = p11cap(g, f, to), mo = g.members.map((m) => [m.id, m.me ? 'Kamu' : m.name]);
  const involve = f === me || to === me;
  const wo = S.wallets.filter((w) => !isCardW(w)).map((w) => [w.id, `${w.name} · ${rp(w.bal)}`]);
  const sug = plan.length ? `<div class="p11-trs">${plan.map((t) => { const on = t.from === f && t.to === to; return `<button type="button" class="p11-tr sel${on ? ' on' : ''}${t.from === me || t.to === me ? ' me' : ''}" data-act="p11LPick" data-f="${t.from}" data-t="${t.to}" data-a="${t.a}" aria-pressed="${on}"><span class="p11-trp">${pav(p11real(g, t.from), 30)}${ic('arrow-right', 15, 2.4)}${pav(p11real(g, t.to), 30)}</span><span class="p11-trm"><b class="p8-t1">${esc(p11who(g, t.from))} ke ${esc(p11who(g, t.to, true))}</b></span><b class="num">${rb(t.a)}</b><span class="p11-rd">${on ? ic('check', 14, 3) : ''}</span></button>`; }).join('')}</div>`
    : `<div class="empty">${ic('circle-check', 20, 2, ' style="color:var(--positive)"')}<span>Semua udah impas. Nggak ada saran transfer.</span></div>`;
  const res = () => {
    const a = numIn(val('gl.a')), J = jatah(), b = p11bal(g), pos = p11pos(g), fn = esc(p11who(g, f)), tn = esc(p11who(g, to, true));
    const ok = f !== to && a > 0 && a <= cap;
    const pos2 = pos + (f === me ? a : 0) - (to === me ? a : 0);
    const sl = (id, v) => `<div class="between"><span class="cap">Saldo ${esc(p11who(g, id))} di grup jadi</span><b class="num">${p11posTxt(v)}</b></div>`;
    let lines = involve ? `<div class="between"><span class="cap">Posisimu di grup jadi</span><b class="num">${p11posTxt(pos2)}</b></div>${sl(f === me ? to : f, f === me ? (b[to] || 0) - a : (b[f] || 0) + a)}`
      : sl(f, (b[f] || 0) + a) + sl(to, (b[to] || 0) - a);
    if (to === me) lines += `<div class="between"><span class="cap">Jatah harian jadi</span><b class="num">${rb(p8day((J.free + a) / Math.max(1, J.p.left)))}</b></div><p class="cap">Uang balik dari temen nggak dihitung pemasukan.</p>`;
    else if (f === me) lines += `<p class="cap">Kecatat sebagai pindah saldo ke ${tn}. Jatah nggak berubah, utangnya udah dikunci dari awal.</p>`;
    else lines += `<p class="cap">Cuma dicatat di grup. Dompet dan jatahmu nggak berubah.</p>`;
    const warn = f === to ? 'Pilih dua orang yang beda' : !cap ? `${fn} nggak lagi kurang ke ${tn} di grup ini` : a > cap ? `Maksimal ${rb(cap)} ya, segitu yang perlu ditransfer` : '';
    return (warn ? `<div class="p11-warn">${ic('triangle-alert', 16, 2)}<span>${warn}</span></div>` : '') + `<div class="p8-res">${lines}</div>`
      + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: `#patungan-grup-${g.id}`, style: 'width:auto;padding:0 22px' })}${btn('Catat lunas', 'p', { act: 'p11LSave', data: { g: g.id }, style: 'width:auto;padding:0 22px', disabled: !ok })}</div>`;
  };
  const wf = f === me ? fld('Dibayar dari', `<label class="inp fsel-w">${selectBox('gl.w', wo, val('gl.w', p8bank().id), 'Dibayar dari dompet')}</label>`)
    : to === me ? fld('Masuk ke', `<label class="inp fsel-w">${selectBox('gl.w', wo, val('gl.w', p8bank().id), 'Masuk ke dompet')}</label>`) : '';
  return head('Lunasin', esc(g.name), '', [g.name, `#patungan-grup-${g.id}`])
    + `<div class="p8-g">` + card(`<div><h2 class="h3">Saran transfer</h2><p class="cap" style="margin-top:2px">Pilih yang udah dibayar, atau isi sendiri di bawah.</p></div>` + sug
      + `<div class="g2" style="gap:14px">${fld('Dari', `<label class="inp fsel-w">${selectBox('gl.from', mo, f, 'Dari', 'p11LSel')}</label>`)}${fld('Ke', `<label class="inp fsel-w">${selectBox('gl.to', mo, to, 'Ke', 'p11LSel')}</label>`)}</div>`
      + `<div class="g2" style="gap:14px">${fld('Nominal', moneyIn('gl.a', '0', false, 'Nominal'))}${wf}</div>`
      + (cap ? `<div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="pill" data-act="pick" data-k="gl.a" data-v="${cap}" data-money="1">Semua ${rb(cap)}</button>${cap >= 20000 ? `<button type="button" class="pill" data-act="pick" data-k="gl.a" data-v="${Math.round(cap / 2 / 1000) * 1000}" data-money="1">Separuh ${rb(Math.round(cap / 2 / 1000) * 1000)}</button>` : ''}</div>` : ''), 'c7')
    + card(`<h2 class="h3">Hasilnya</h2>` + live('glr', res, 'div', ' style="display:grid;gap:14px"'), 'c5 p8-stick') + '</div>';
};
ACT.p11LSave = (el) => {
  const g = G11(el.dataset.g); if (!g) return;
  const me = p11me(g).id, f = val('gl.from'), to = val('gl.to'), a = numIn(val('gl.a')), cap = p11cap(g, f, to);
  if (f === to) { toast('Pilih dua orang yang beda', null, 'circle-alert'); return; }
  if (!a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (a > cap) { toast(cap ? `Maksimal ${rb(cap)} ya` : 'Yang ini udah impas', null, 'circle-alert'); return; }
  const l = { id: 'gl' + uid(), from: f, to, a, t: iso(new Date()) }, w = val('gl.w', p8bank().id);
  let x = null;
  if (f === me) x = addTx({ k: 'move', a, cat: 'talangan', w, n: `Bayar ke ${p11real(g, to)} · ${g.name}`, by: p11real(g, to), grup: g.id });
  else if (to === me) x = addTx({ k: 'in', a, cat: 'talangan', w, n: `${p11real(g, f)} bayar · ${g.name}`, grup: g.id }); // bukan pemasukan
  if (x) l.tx = x.id;
  g.lunas = g.lunas || []; g.lunas.push(l); save(); UI = {}; go('patungan-grup-' + g.id);
  const left = Math.round(p11pos(g));
  const msg = f === me ? `Kamu bayar ${rb(a)} ke ${esc(p11real(g, to))}` : to === me ? `${esc(p11real(g, f))} bayar ${rb(a)}. Jatahmu naik lagi` : `${esc(p11real(g, f))} ke ${esc(p11real(g, to))} ${rb(a)} kecatat`;
  toast(`${msg}${f === me || to === me ? `. ${left ? p11posTxt(left) : 'Kamu lunas'}` : ''}`, () => { if (x) removeTx(x.id); g.lunas = g.lunas.filter((q) => q.id !== l.id); });
};

// ---------- kata kunci bareng (dipakai Grup dan Mode berdua) ----------
const P11W = ('kucing kelinci gajah jerapah lebah semut bebek ayam ikan paus kancil rusa harimau singa kerbau kambing domba burung merpati elang kakatua penyu kepiting udang cumi belalang capung bangau landak tupai koala panda unta kuda sapi angsa katak siput '
  + 'mangga pisang jeruk apel anggur nanas salak durian rambutan manggis pepaya semangka melon kelapa alpukat jambu sawo nangka duku sirsak markisa belimbing leci '
  + 'kopi teh susu roti nasi bakso sate soto martabak cilok tahu tempe kerupuk rendang pecel bubur donat keju madu kue cokelat permen kolak klepon serabi '
  + 'payung sepeda kereta kapal perahu layangan balon lilin lampu kursi meja bantal selimut jendela pintu tangga sendok piring gelas panci kompor kipas radio gitar drum suling kamera buku pensil kertas topi sepatu sandal jaket kacamata cincin gelang kalung ember sapu gunting benang kancing bola kelereng boneka '
  + 'pantai gunung sungai danau hutan sawah kebun taman pulau bukit laut ombak pasir batu awan hujan pelangi bintang bulan matahari angin embun salju kabut lembah tebing karang '
  + 'merah biru hijau kuning ungu oranye putih ceria santai manis segar hangat sejuk tenang lucu rajin berani ramah gesit lincah riang wangi cerah '
  + 'pasar stasiun sekolah museum menara jembatan istana candi kampung desa kota').split(' ');
function p11hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function p11rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function p11rand(n, seed) { // data contoh pakai seed biar mockup stabil, akun beneran pakai crypto
  if (seed != null) { const r = p11rng(p11hash(seed)); return Array.from({ length: n }, () => r()); }
  const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a, (v) => v / 4294967296);
}
function p11words(seed) {
  const out = []; for (const v of p11rand(12, seed)) { const w = P11W[Math.floor(v * P11W.length)]; if (!out.includes(w)) out.push(w); if (out.length === 4) break; }
  return out;
}
function p11code(seed) { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = p11rand(8, seed).map((v) => A[Math.floor(v * A.length)]).join(''); return c.slice(0, 4) + '-' + c.slice(4); }
const p11obj = (owner) => (owner === 'duo' ? S.duo : G11(owner));
function p11kunci(owner) {
  const o = p11obj(owner); if (!o) return { words: [] };
  if (!o.kunci) { o.kunci = { words: p11words(S.persona ? `${S.persona}:${owner}:kunci` : null), at: iso(new Date()) }; save(); }
  return o.kunci;
}
function p11acak(text, words) { // contoh teks acak yang disimpen server (ilustrasi, enkripsi beneran nyusul fase 2)
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', r = p11rng(p11hash(words.join(' ') + '|' + text)), n = Math.ceil((text.length + 28) / 3) * 4;
  let s = ''; for (let i = 0; i < n; i++) s += A[Math.floor(r() * 64)];
  return s;
}
function p11ex(owner) {
  if (owner === 'duo') return `Belanja sayur · ${rp(85000)} · dicatat ${S.user.name}`;
  const g = G11(owner), it = g && p11last(g);
  return it ? `${it.n} · ${rp(it.a)} · dibayar ${p11real(g, it.by)}` : `Wifi bareng · ${rp(400000)} · dibayar ${S.user.name}`;
}
// komponen dipakai di layar undang grup dan di alur undang Mode berdua (pages5.js)
function kunciCard(owner, o = {}) {
  const words = p11kunci(owner).words, ex = p11ex(owner), duo = owner === 'duo';
  const lead = o.step ? `<span class="p11-step">${o.step}</span>` : stile('key-round', '#6741D9', 36);
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${lead}<div style="flex:1;min-width:0"><h2 class="h3">Kata kunci bareng</h2><p class="cap">Kasih tau ${duo ? 'pasanganmu' : 'anggota grup'} langsung atau lewat chat lain. Jangan dikirim bareng link undangannya.</p></div></div>`
    + `<div class="p11-words" aria-label="Kata kunci: ${esc(words.join(' '))}">${words.map((w, i) => `<span class="p11-w"><small>${i + 1}</small><b>${esc(w)}</b></span>`).join('')}</div>`
    + `<div class="p8-acts">${btn('Salin kata kunci', 's sm', { icon: 'copy', is: 16, act: 'p11KCopy', data: { o: owner } })}${btn('Ganti kata', 'g sm', { icon: 'refresh-cw', is: 16, act: 'p11KNew', data: { o: owner } })}</div>`
    + `<div class="p11-flow"><div class="p11-fl"><span class="p11-fk">${ic('smartphone', 14, 2.2)}Di HP kamu</span><p>${esc(ex)}</p></div><span class="p11-fa" aria-hidden="true">${ic('lock', 15, 2.4)}</span>`
    + `<div class="p11-fl cy"><span class="p11-fk">${ic('server', 14, 2.2)}Yang disimpen server</span><code>${p11acak(ex, words)}</code></div></div>`
    + `<p class="cap">Catatan ${duo ? 'bareng' : 'grup'} dikunci di HP pakai kata kunci ini sebelum dikirim. Server cuma nyimpen versi acaknya, jadi isinya nggak kebaca sama siapa pun, termasuk kami.</p>`
    + `<div class="p11-warn">${ic('triangle-alert', 16, 2.2)}<span><b>Simpen baik-baik.</b> Kalau kata kuncinya hilang, data bareng nggak bisa dibuka lagi. Kami juga nggak bisa bukain.</span></div>`
    + p11soon('Kunci data bareng nyusul pas akun tersambung. Kata kuncinya udah bisa kamu simpen dari sekarang.'), o.cls || '');
}
ACT.p11KCopy = async (el) => {
  const k = p11kunci(el.dataset.o);
  try { await navigator.clipboard.writeText(k.words.join(' ')); toast('Kata kunci kesalin. Simpen di tempat yang aman ya', null, 'clipboard-check'); }
  catch (e) { toast('Browser nggak ngizinin nyalin otomatis. Catat keempat katanya manual ya', null, 'circle-alert'); }
};
ACT.p11KNew = (el) => {
  const o = p11obj(el.dataset.o); if (!o) return;
  const old = o.kunci; o.kunci = { words: p11words(null), at: iso(new Date()) }; save();
  toast('Kata kuncinya diganti', () => { o.kunci = old; }, 'refresh-cw'); return 'render';
};

// ---------- undang anggota grup ----------
function p11undang(g) { if (!g.undang) { g.undang = { code: p11code(S.persona ? `${S.persona}:${g.id}:undang` : null) }; save(); } return g.undang; }
const p11url = (g) => `[DOMAIN GABONCOSPLIS]/gabung/${p11undang(g).code}`;
PAGES.grupUndang = (id) => {
  p11init();
  const g = G11(id); if (!g) return p11nf(['Patungan', '#patungan-grup']);
  const others = g.members.filter((m) => !m.me), code = p11undang(g).code;
  const hero = p8hero(`${ic('link', 15, 2.2)}Sinkron grup`, `${others.length}<span> anggota belum gabung</span>`, `Begitu gabung, catatan ${esc(g.name)} muncul di HP masing-masing. Siapa pun yang nyatet, saldo semua orang ikut kebaru.`,
    `<div class="p8-chips">${p8chip('key-round', 'Kata kunci', '4 kata')}${p8chip('users', 'Anggota', `${g.members.length} orang`)}</div>`,
    { orn: `<span class="p8-stack p8-hstack" style="position:absolute;right:22px;top:22px">${others.slice(0, 4).map((m) => pav(m.name, 38)).join('')}</span>` });
  const link = card(`<div class="row" style="gap:12px;align-items:flex-start"><span class="p11-step">1</span><div style="flex:1;min-width:0"><h2 class="h3">Kirim link undangan</h2><p class="cap">Kirim ke chat grup. Yang buka link ini bisa gabung ke ${esc(g.name)} setelah masuk akunnya.</p></div></div>`
    + `<div class="p11-link">${ic('link', 18, 2)}<span class="p8-t1"><small>Link undangan</small><b class="num">…/gabung/${code}</b></span></div>`
    + `<div class="p8-acts">${btn('Salin link', 'p sm', { icon: 'copy', is: 16, act: 'p11LCopy', data: { g: g.id } })}${btn('Bikin link baru', 'g sm', { icon: 'refresh-cw', is: 16, act: 'p11LNew', data: { g: g.id } })}</div>`);
  const st = card(ct('Status anggota', `<span class="cap">${others.length} belum gabung</span>`)
    + lst([`<div class="li">${pav(S.user.name, 36)}<div class="m"><b>Kamu</b><span>Yang bikin grup</span></div>${badge('Udah di sini', 'ok', 'check')}</div>`, ...others.map((m) => `<div class="li">${pav(m.name, 36)}<div class="m"><b>${esc(m.name)}</b><span>Masih kamu catetin</span></div>${badge('Belum gabung', 'n')}</div>`)].join(''))
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Yang udah kamu catat tetap kepakai. Pas mereka gabung, riwayatnya langsung kelihatan.</span></p>`);
  const how = card(`<h2 class="h3">Gimana gabungnya</h2>` + [['link', '#0F8BA0', 'Buka link', 'Daftar atau masuk dulu kalau belum punya akun.'], ['key-round', '#6741D9', 'Ketik kata kuncinya', 'Empat kata yang kamu kasih tau, urutannya harus sama.'], ['users', '#0E8F6E', 'Catatan grup kebuka', 'Saldo tiap orang muncul di HP masing-masing.']]
    .map(([i, c, t, s], k) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 34)}<div style="flex:1"><b style="font-size:15px">${k + 1}. ${t}</b><p class="cap">${s}</p></div></div>`).join(''));
  return head('Undang anggota', esc(g.name), '', [g.name, `#patungan-grup-${g.id}`])
    + `<div class="p8-g p11-dg"><div class="c7 p8-col">${p11o(hero, 1)}${p11o(link, 2)}${p11o(st, 4)}</div><div class="c5 p8-col">${p11o(kunciCard(g.id, { step: 2 }), 3)}${p11o(how, 5)}</div></div>`;
};
ACT.p11LCopy = async (el) => {
  const g = G11(el.dataset.g); if (!g) return;
  try { await navigator.clipboard.writeText(p11url(g)); toast('Link undangan kesalin. Link-nya bisa dibuka begitu akun tersambung', null, 'clipboard-check'); }
  catch (e) { toast('Browser nggak ngizinin nyalin otomatis. Coba buka langsung di browser', null, 'circle-alert'); }
};
ACT.p11LNew = (el) => { const g = G11(el.dataset.g); if (!g) return; g.undang = { code: p11code(null) }; save(); toast('Link baru jadi. Link yang lama nggak kepakai lagi', null, 'link'); return 'render'; };

// link "Dibayarin <nama>" di detail transaksi ngarah ke #patungan-<nama>. Kalau namanya cuma ada di grup, buka grupnya (bukan "nggak ketemu")
(() => {
  const orig = PAGES.patunganOrang; if (!orig) return;
  PAGES.patunganOrang = (key) => {
    if (!talByPerson().some((p) => p.key === key)) { const g = (S.grup || []).find((q) => q.members.some((m) => !m.me && talKey(m.name) === key)); if (g) return PAGES.grupDetail(g.id); }
    return orig(key);
  };
})();

// ---------- data contoh ----------
SAMPLE_HOOKS.push((s, who, { tx, at }) => {
  s.grup = [];
  const mk = (id, name, icon, color, names, since) => { const g = { id, name, icon, color, since: at(since, '20.00'), members: [{ id: 'me', name: s.user.name, me: true }, ...names.map((n) => ({ id: n.toLowerCase(), name: n }))], items: [], lunas: [] }; s.grup.push(g); return g; };
  const item = (g, d, t, n, a, by, cat, w, split) => {
    const it = { id: 'gi' + uid(), n, a, by, split: split || { type: 'rata', who: g.members.map((m) => m.id) }, t: at(d, t), cat };
    const mine = p11shares(g, it).me || 0;
    if (by === 'me') it.tx = tx(d, t, cat, n, w, a, 'out', { mine, grup: g.id, gi: it.id }).id;
    else if (mine) it.tx = tx(d, t, cat, n, '', mine, 'out', { by: p11m(g, by).name, grup: g.id, gi: it.id }).id;
    g.items.push(it);
  };
  const lunas = (g, d, t, from, to, a, w) => {
    const l = { id: 'gl' + uid(), from, to, a, t: at(d, t) };
    if (from === 'me') l.tx = tx(d, t, 'talangan', `Bayar ke ${p11m(g, to).name} · ${g.name}`, w, a, 'move', { by: p11m(g, to).name, grup: g.id }).id;
    else if (to === 'me') l.tx = tx(d, t, 'talangan', `${p11m(g, from).name} bayar · ${g.name}`, w, a, 'in', { grup: g.id }).id;
    g.lunas.push(l);
  };
  if (who === 'raka') {
    const k = mk('kos', 'Kos Bu Sri', 'house', '#E8590C', ['Bayu', 'Gilang', 'Teddy'], 120);
    item(k, 9, '19.10', 'Wifi Desember', 400000, 'me', 'pulsa', 'bca');
    item(k, 7, '17.45', 'Stok dapur bareng', 88000, 'bayu', 'belanja');
    item(k, 6, '08.20', 'Ganti lampu dapur', 92000, 'gilang', 'tagihan');
    item(k, 4, '10.05', 'Iuran kebersihan', 100000, 'teddy', 'tagihan');
    item(k, 2, '20.15', 'Sabun, tisu, pel', 64000, 'me', 'belanja', 'cash');
    lunas(k, 1, '21.30', 'teddy', 'me', 86000, 'gopay');
    k.kunci = { words: ['mangga', 'payung', 'sepeda', 'pelangi'] };
    const f = mk('futsal', 'Futsal Kamis', 'trophy', '#257de0', ['Dimas', 'Ari', 'Bayu', 'Fikri'], 60);
    item(f, 7, '21.00', 'Sewa lapangan', 450000, 'dimas', 'hobi');
    lunas(f, 7, '22.10', 'me', 'dimas', 90000, 'gopay'); lunas(f, 6, '09.30', 'ari', 'dimas', 90000); lunas(f, 6, '12.40', 'bayu', 'dimas', 90000); lunas(f, 5, '19.05', 'fikri', 'dimas', 90000);
  }
  if (who === 'dinda') {
    const t = mk('trip', 'Trip Bandung', 'plane', '#0E8F6E', ['Bima', 'Tika', 'Yoga', 'Sasa'], 14);
    item(t, 6, '09.20', 'Bensin dan tol', 450000, 'yoga', 'transport');
    item(t, 6, '14.00', 'Villa Lembang 2 malam', 1500000, 'bima', 'hobi');
    item(t, 5, '10.15', 'Tiket Kawah Putih', 250000, 'tika', 'hobi');
    item(t, 5, '20.30', 'Makan malam', 500000, 'me', 'makan', 'bca');
    item(t, 4, '16.40', 'Kopi di Dago', 150000, 'tika', 'jajan', null, { type: 'nominal', amt: { me: 25000, bima: 30000, tika: 45000, yoga: 50000 } });
    lunas(t, 3, '12.00', 'sasa', 'bima', 540000);
    t.kunci = { words: ['kelapa', 'gunung', 'layangan', 'merpati'] };
  }
});
