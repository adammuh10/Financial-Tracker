/* Gaboncosplis: Beranda yang nyesuaiin profil, batas paket Gratis di halaman harian,
   simulasi pelunasan, mode budget naik-turun, tren 12 bulan, bayar kewajiban lewat Catat */
'use strict';

// ---------- kata yang nyesuaiin cara kamu dibayar ----------
const gjWord = () => (isVar() ? 'ganti bulan' : 'gajian');
const gjUntil = () => (isVar() ? 'sampai akhir bulan' : 'sebelum gajian');
const gjLeft = (p) => (p.left === 1 ? `besok ${gjWord()}` : `${p.left} hari lagi ${gjWord()}`);
const heroLabel = () => (isFam() ? 'Aman belanja hari ini' : 'Aman jajan hari ini');
function heroSub(J, short) {
  const base = short ? '' : `Kepake ${rp(J.spentToday)} dari jatah ${rp(J.daily)}.`;
  if (isVar()) return `Dari uang yang udah masuk aja. ${base}`.trim();
  if (isFam()) return `Buat sekeluarga. ${base}${short ? '' : ' '}Kewajiban udah dikunci.`;
  return (base + ({ paylater: ' Cicilan sama tagihan udah dikunci.', ortu: ' Kiriman ortu sama tagihan udah dikunci.' }[prof().pusing] || ' Kewajiban udah dikunci.')).trim();
}
const pct1 = (v) => String(Math.round(v * 1000) / 10).replace('.', ',') + '%';

// ---------- kapan bebas cicilan ----------
function cicilanJalan() {
  return S.bills.filter((b) => b.total && !b.done).map((b) => { const left = b.total - (b.paid || 0); return { b, left, end: addM(new Date(b.next), left - 1) }; }).sort((a, b) => a.end - b.end);
}
const monthsTo = (d) => { const T = today(); return Math.max(0, (d.getFullYear() - T.getFullYear()) * 12 + d.getMonth() - T.getMonth()); };
const blnLagi = (n) => (n <= 0 ? 'bulan ini' : n === 1 ? 'bulan depan' : `${n} bulan lagi`);
function bebasRow() {
  const c = cicilanJalan(), last = c[c.length - 1];
  const box = 'gap:10px;padding:10px 12px;border-radius:14px;background:var(--positive-tint);color:var(--ink)';
  if (!last) return `<div class="row" style="${box}">${ic('party-popper', 18, 2, ' style="color:var(--positive);flex:none"')}<p style="font-size:14px;line-height:19px;flex:1"><b>Kamu bebas cicilan.</b> Nggak ada cicilan yang lagi jalan.</p></div>`;
  return `<a class="row" href="#kewajiban-${last.b.id}" style="${box}">${ic('flag', 18, 2, ' style="color:var(--positive);flex:none"')}<span style="flex:1;min-width:0;font-size:14px;line-height:19px"><b>Bebas cicilan ${myLong(last.end)}</b><span class="cap" style="display:block">${cap1(blnLagi(monthsTo(last.end)))}, ${c.length > 1 ? `${c.length} cicilan lagi jalan` : `abis ${esc(last.b.name)} lunas`}</span></span>${ic('chevron-right', 16, 2, ' style="color:var(--ink-3);flex:none"')}</a>`;
}
// panel krem buat yang paling pusing sama paylater: tanggal bebas cicilan + tiap cicilan
function bebasPanel() {
  const c = cicilanJalan(), last = c[c.length - 1];
  if (!last) return bebasRow();
  const per = c.reduce((a, x) => a + x.b.amt, 0);
  const rows = c.map((x) => `<div style="display:grid;gap:6px"><div class="row" style="gap:8px">${billLogo(x.b, 26)}<b style="flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.b.name)}</b><span style="font-size:12.5px;font-weight:600;white-space:nowrap;opacity:.75">lunas ${my(x.end)}</span></div>`
    + `<div style="height:6px;border-radius:999px;background:rgba(17,17,19,.1)"><i style="display:block;height:100%;width:${(x.b.paid / x.b.total * 100).toFixed(0)}%;border-radius:999px;background:var(--brand)"></i></div><span style="font-size:12px;opacity:.7">${x.b.paid} dari ${x.b.total} kali udah dibayar</span></div>`).join('');
  return `<div class="p6-bebas">${orn.spark('right:16px;top:14px', 22, 'var(--brand)', .9)}${orn.spark('right:44px;top:40px', 11, '#f47230', .9)}`
    + `<div><p style="font-size:13px;font-weight:600;opacity:.7">Kapan bebas cicilan</p><p style="font-weight:800;font-size:30px;line-height:36px;letter-spacing:-.03em">${myLong(last.end)}</p><p style="font-size:13.5px;line-height:18px;opacity:.78;white-space:nowrap">${cap1(blnLagi(monthsTo(last.end)))} · jatah +${rb(per)}/bln</p></div>`
    + `<div style="display:grid;gap:12px">${rows}</div><a href="#lunas-${last.b.id}" class="row more" style="gap:6px;font-weight:600;font-size:14px;color:var(--brand-text);justify-self:start">${ic('calculator', 15, 2.2)}Simulasi pelunasan${isPro() ? '' : ' ' + proBadge()}</a></div>`;
}

// ---------- Beranda: urutan kartu nyesuaiin profil, isinya tetap sama ----------
function berandaLayout(C) {
  const pz = prof().pusing;
  const kind = isVar() ? 'var' : isFam() ? 'fam' : pz === 'paylater' ? 'cicilan' : pz === 'ortu' ? 'ortu' : 'umum';
  const ny = typeof nyasarCard === 'function' ? nyasarCard() || '' : '';
  const ms = typeof musimCard === 'function' ? musimCard() || '' : '';
  const lg = typeof langgananCard === 'function' ? langgananCard(true) || '' : '';
  const row = (cs, al = 'stretch') => `<div class="g12" style="align-items:${al}">${cs.filter(Boolean).join('')}</div>`;
  const col = (c, ...xs) => { xs = xs.filter(Boolean); return xs.length > 1 ? `<div class="${c} p6-col">${xs.join('')}</div>` : xs[0]; };
  const nyR = (ny ? `<div class="g12"><div class="c12">${ny}</div></div>` : '') + (typeof p12beranda === 'function' ? p12beranda() : '') + (C.extra || ''); // C.extra: kartu fase 1b (pages7.js); p12beranda: saldo cukup + banding bulan lalu + Tanya (pages12.js)
  const R = {
    cicilan: () => [row([C.hero, C.kwb('c7')]), nyR, row([C.chart('c7'), C.week('c5')]), row([C.hari('c4'), C.dom('c4'), C.flow('c4')]),
      row([C.cats('c4'), col('c4', C.budget('c4'), lg), col('c4', C.target('c4'), ms)])],
    ortu: () => [row([C.hero, C.chart('c7')]), nyR, row([C.kw('c5 wrap'), col('c7', targetBigCard('c7'), ms)]),
      row([C.hari('c4'), C.dom('c4'), C.week('c4')]), row([C.cats('c4'), C.flow('c4'), col('c4', C.budget('c4'), lg)])],
    var: () => [row([C.hero, masukCard('c7')]), nyR, row([C.chart('c7'), C.kw('c5')]), row([C.hari('c4'), C.dom('c4'), C.week('c4')]),
      row([C.cats('c4'), col('c4', C.budget('c4'), lg), col('c4', C.target('c4'), ms)])],
    fam: () => [row([C.hero, famBudgetCard('c7')]), nyR, row([C.kw('c4'), C.hari('c4'), C.dom('c4')]), row([C.chart('c7'), C.week('c5')]),
      row([C.cats('c4'), col('c4', C.flow('c4'), lg), col('c4', C.target('c4'), ms)])],
    umum: () => [row([C.hero, C.chart('c7')]), nyR, row([C.kw('c4'), C.hari('c4'), C.dom('c4')]), row([C.week('c4'), C.cats('c4'), C.flow('c4')]),
      row([col('c6', C.budget('c6'), lg), col('c6', C.target('c6'), ms)])],
  };
  return (typeof pwaTop === 'function' ? pwaTop() : '') + habisBanner() + anakOffer() + R[kind]().join('');
}
function habisBanner() {
  if (!trialOver()) return '';
  return `<div class="p6-note" role="status">${itile('hourglass', '#6B7280', 36)}<p style="flex:1 1 220px;font-size:14px;line-height:19px"><b>Masa coba Pro udah habis.</b> Datamu aman, yang lewat batas jadi baca-saja.</p><a class="btn s sm" href="#pro" style="flex:none">Liat Pro</a></div>`;
}
// nawarin, bukan nebak: kalau banyak catatan kebutuhan bayi tapi profilnya belum ada anak
const BABY = /(^|\s)(susu|popok|pampers|diaper|bayi|mpasi|daycare|stroller|anak)(\s|$)/i;
function anakNotes() { const T = today(); return txIn(addD(T, -45), addD(T, 1)).filter((x) => x.k === 'out' && (x.cat === 'anak' || BABY.test(' ' + x.n + ' '))); }
function anakOffer() {
  if ((prof().anak || 0) > 0 || (S.hide || []).includes('anak')) return '';
  const n = anakNotes().length; if (n < 3) return '';
  return `<div class="p6-note">${tile('anak', 36)}<p style="flex:1 1 260px;font-size:14px;line-height:19px"><b>Mau aktifin kategori Anak?</b> Ada ${n} catatan kayak susu atau popok sebulan terakhir. Kalau diaktifin, Budget keluarga ikut nampilin Anak &amp; sekolah.</p>`
    + `<span class="row" style="gap:8px;flex:none;margin-left:auto">${btn('Nanti aja', 's sm', { act: 'anakNo' })}${btn('Aktifin', 'p sm', { act: 'anakOn' })}</span></div>`;
}
ACT.anakOn = () => {
  const before = JSON.stringify({ p: S.profile, b: S.budget });
  const sum = anakNotes().reduce((a, x) => a + x.a, 0);
  S.profile.anak = 1; if (!S.budget.anak) S.budget.anak = Math.max(100000, Math.round(sum / 1.5 / 50000) * 50000);
  save(); toast(`Kategori Anak aktif, budgetnya ${rb(S.budget.anak)} sebulan. Bisa diubah di Budget`, () => { const o = JSON.parse(before); S.profile = o.p; S.budget = o.b; });
  return 'render';
};
ACT.anakNo = () => { S.hide = [...new Set([...(S.hide || []), 'anak'])]; save(); toast('Oke, nggak ditawarin lagi. Bisa diatur di Akun, Situasi kamu', null, 'info'); return 'render'; };

// freelance: uang masuk bulan ini dibanding patokan bulan sepi
function masukCard(cls) {
  const p = period(), ins = txIn(p.start, p.next).filter((x) => x.k === 'in' && !x.target && !x.adj);
  const got = ins.reduce((a, x) => a + x.a, 0), low = S.user.low || 0;
  const hs = (S.hist || []).slice(-5).map((h) => ({ m: new Date(h.m), v: h.in })).concat([{ m: p.start, v: got, now: 1 }]);
  const svg = (W_, H_, fs) => {
    const T_ = 18, Bm = 22, ph = H_ - T_ - Bm, n = hs.length, step = (W_ - 8) / n, bw = Math.min(44, step * .5), max = Math.max(low, ...hs.map((x) => x.v), 1) * 1.12, Y = (v) => T_ + ph - v / max * ph;
    let s = '';
    hs.forEach((x, i) => { const cx = 4 + i * step + step / 2;
      s += `<path d="${bpath(cx - bw / 2, Y(x.v), bw, Y(0) - Y(x.v))}" fill="var(--${x.now ? 'chart-1' : 'chart-muted'})"><title>${myLong(x.m)}: ${rp(x.v)}</title></path>`
        + (x.now ? gt(cx, Y(x.v) - 6, rb(x.v), { a: 'middle', b: 1, fs }) : '')
        + gt(cx, H_ - 5, x.now ? 'Bulan ini' : BLN[x.m.getMonth()], { a: 'middle', fs, b: x.now }); });
    s = `<line x1="4" x2="${W_ - 4}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" ${G_BASE}/>` + s;
    if (low) s += gdots(4, W_ - 4, Y(low), step / 6);
    return `<svg width="${W_}" height="${H_}" viewBox="0 0 ${W_} ${H_}" role="img" aria-label="Uang masuk 6 bulan terakhir dibanding bulan sepi ${rp(low)}">${s}</svg>`;
  };
  const st = low ? (got >= low ? badge('Udah lewat patokan bulan sepi', 'ok', 'check') : badge(`${rb(low - got)} lagi ke patokan bulan sepi`, 'n')) : '';
  return card(ct('Uang masuk bulan ini vs bulan sepi', more('Budget', '#budget'))
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap;gap:8px"><div><p class="num" style="font-weight:700;font-size:30px;line-height:36px;letter-spacing:-.02em">${rp(got)}</p><p class="cap">udah masuk dari ${ins.length} bayaran${low ? `, bulan sepi biasanya ${rb(low)}` : ''}</p></div>${st}</div>`
    + `<div class="only-l fit">${svg(560, 170, 12)}</div><div class="only-s fit">${svg(340, 160, 11)}</div>`
    + keys([['var(--chart-1)', 'Bulan ini'], ['var(--chart-muted)', 'Bulan-bulan lalu'], ...(low ? [['dot', `Bulan sepi ${rb(low)}`]] : [])], 'flex-wrap:nowrap;justify-content:space-between;white-space:nowrap')
    + (ins.length ? lst(ins.slice(0, 3).map((x) => txRow(x, true)).join('')) : '')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 14, 2, ' style="flex:none;margin-top:2px"')}<span>Jatahmu cuma dihitung dari bayaran yang udah cair.</span></p>`, cls);
}

// keluarga: budget kebutuhan rumah + keluarga, kategori Anak ditaruh paling depan
function famBudgetCard(cls) {
  const bg = budgetGroups(), p = bg.p;
  const mini = ([c, u, k]) => `<div class="p6-mini">${tile(c, 30)}<div style="flex:1;min-width:0;display:grid;gap:5px"><div class="between" style="gap:6px"><span style="font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(SHORT[c] || CAT[c][0])}</span><span class="cap num" style="white-space:nowrap">${u > k ? `<b class="warn">lewat ${rb(u - k)}</b>` : `<b style="color:var(--ink)">${rb(k - u)}</b> lagi`}</span></div>${pbar(k ? u / k : 0, CAT[c][2])}</div></div>`;
  const add = `<button type="button" class="p6-mini" data-act="famAnak" style="border:0;font:inherit;cursor:pointer;text-align:left;box-shadow:inset 0 0 0 1.5px var(--separator);background:none">${tile('anak', 30)}<div style="flex:1;min-width:0"><b style="font-size:13.5px">Anak &amp; sekolah</b><p class="cap">Belum ada budget. Atur</p></div></button>`;
  const grp = (g, order) => {
    const x = bg.g[g]; const [name, col] = GROUP[g];
    const cats = x ? x.cats.slice().sort((a, b) => (order.indexOf(a[0]) + 1 || 99) - (order.indexOf(b[0]) + 1 || 99)) : [];
    const needAnak = g === 'keluarga' && !S.budget.anak && (prof().anak || 0) > 0;
    if (!cats.length && !needAnak) return '';
    const left = x ? x.cap - x.used : 0;
    return `<div style="display:grid;gap:10px"><div class="between" style="gap:4px 10px;flex-wrap:wrap"><span class="row" style="gap:8px"><span class="dot" style="--c:${col};width:10px;height:10px"></span><b style="font-size:15px">${name}</b></span>`
      + (x ? `<span class="cap num" style="margin-left:auto">${left >= 0 ? `<b style="color:var(--ink)">${rb(left)}</b> lagi dari ${rb(x.cap)}` : `<b class="warn">lewat ${rb(-left)}</b> dari ${rb(x.cap)}`}</span>` : '') + '</div>'
      + `<div class="p6-fam">${(needAnak ? add : '') + cats.map(mini).join('')}</div></div>`;
  };
  const gy = bg.g.gaya;
  return card(ct('Budget keluarga', more('Atur budget', '#budget')) + `<p class="cap" style="margin-top:-8px">Periode ${p.name} · kebutuhan rumah, anak, sama keluarga</p>`
    + grp('keluarga', ['anak', 'kirim', 'hadiah']) + grp('pokok', ['makan', 'belanja', 'sehat', 'transport'])
    + (gy ? `<div class="between" style="gap:6px 12px;flex-wrap:wrap;border-top:1px solid var(--separator);padding-top:12px"><span class="row" style="gap:8px"><span class="dot" style="--c:${GROUP.gaya[1]};width:10px;height:10px"></span><span style="font-size:14px;font-weight:500">Gaya hidup</span></span><span class="cap num">${gy.cap - gy.used >= 0 ? `<b style="color:var(--ink)">${rb(gy.cap - gy.used)}</b> lagi dari ${rb(gy.cap)}` : `<b class="warn">lewat ${rb(gy.used - gy.cap)}</b> dari ${rb(gy.cap)}`}</span></div>` : ''), cls);
}
ACT.famAnak = () => { go('budget'); setTimeout(() => { UI['b.edit'] = '1'; rerender(); }, 0); };

// nanggung ortu: target paling gede ditaruh di depan
function targetBigCard(cls) {
  const ts = S.targets, lk = lockedIds('target');
  if (!ts.length) return card(ct('Target') + `<p class="cap">Belum ada target. <a class="brand" href="#target-baru" style="font-weight:600">Bikin satu</a></p>`, cls);
  const t = ts.filter((x) => !lk.has(x.id) && x.saved < x.price).sort((a, b) => b.price - a.price)[0] || ts[0], P = targetPlan(t);
  const rest = ts.filter((x) => x !== t).map((x) => `<a href="#target-${x.id}" class="row" style="gap:10px">${itile(x.icon, x.color, 28)}<b style="flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)}</b>${lk.has(x.id) ? lockNote('Baca-saja') : `<span class="cap num">${rb(x.saved)} dari ${rb(x.price)}</span>`}</a>`).join('');
  return card(ct('Target paling gede', more('Semua target', '#target'))
    + `<a href="#target-${t.id}" style="display:grid;gap:12px"><div class="row" style="gap:12px">${itile(t.icon, t.color, 48)}<div style="flex:1;min-width:0"><b style="font-size:17px;line-height:22px;display:block">${esc(t.name)}</b><p class="cap">Target ${myLong(t.due)}${t.place ? ` · di ${esc(t.place)}` : ''}</p></div>${tstatus(t)}</div>`
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap;gap:4px 12px"><p class="num" style="font-weight:700;font-size:30px;line-height:36px;letter-spacing:-.02em">${rp(t.saved)}</p><span class="cap num">dari ${rp(t.price)} · ${Math.round(P.p * 100)}%</span></div>`
    + `<div style="position:relative;height:12px;border-radius:999px;background:var(--fill)"><i style="position:absolute;inset:0 auto 0 0;width:${Math.max(2, Math.min(100, P.p * 100)).toFixed(1)}%;border-radius:999px;background:${t.color}"></i>${t.saved ? `<i style="position:absolute;left:${(P.frac * 100).toFixed(1)}%;top:-3px;bottom:-3px;width:2px;border-radius:1px;background:var(--ink);opacity:.55"></i>` : ''}</div>`
    + `<div class="st3">${stat('Sebulan', rb(P.per))}${stat('Kurang', rb(P.need))}</div></a>`
    + (rest ? `<div style="display:grid;gap:10px;border-top:1px solid var(--separator);padding-top:12px">${rest}</div>` : ''), cls);
}

// ---------- Kewajiban: ringkasan bulan ini, rasio cicilan, batas Gratis ----------
function kwHero(p, J) {
  const paid = txIn(p.start, p.next).filter((x) => x.bill), paidSum = paid.reduce((a, x) => a + x.a, 0), nPaid = new Set(paid.map((x) => x.bill)).size;
  const mo = paidSum + J.locked;
  return card(`<div class="between" style="align-items:flex-start;gap:10px;flex-wrap:wrap"><div><p class="sub">${isVar() ? 'Bulan ini' : `Periode ${p.name}`}</p><p style="line-height:36px"><b class="num" style="font-size:30px;letter-spacing:-.03em">${rb(mo)}</b> <span style="font-size:16px;font-weight:600">kewajiban bulan ini</span></p></div>${badge(`${nPaid} udah dibayar`, 'ok', 'circle-check')}</div>`
    + `${pbar(mo ? paidSum / mo : 0, 'var(--positive)')}<p class="cap">Sisa <b style="color:var(--ink)">${rp(J.locked)}</b> ${isVar() ? 'sampai akhir bulan' : `sampai gajian ${dm(p.next)}`}, udah dipisahin dari jatah harianmu.</p>`
    + `<div style="display:flex;gap:2px">${kstrip(p)}</div>` + bebasRow());
}
function rasioCard() {
  const c = cicilanJalan(); if (!c.length) return '';
  const inc = isVar() ? avgIncome() : (S.user.income || avgIncome()); if (!inc) return '';
  const per = c.reduce((a, x) => a + x.b.amt, 0), cols = ['#257de0', '#6a4ce2', '#0F8BA0', '#D9447E', '#f47230'];
  const bar = `<div style="display:flex;height:14px;border-radius:999px;overflow:hidden;background:var(--fill);gap:2px">${c.map((x, i) => `<i title="${esc(x.b.name)}: ${rp(x.b.amt)}" style="width:${(x.b.amt / inc * 100).toFixed(2)}%;background:${cols[i % 5]}"></i>`).join('')}</div>`;
  const rows = c.map((x, i) => `<div class="row" style="gap:10px"><span class="dot" style="--c:${cols[i % 5]};width:10px;height:10px"></span><span style="flex:1;min-width:0;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.b.name)}</span><span class="cap num" style="white-space:nowrap">${rb(x.b.amt)} · ${pct1(x.b.amt / inc)}</span></div>`).join('');
  let rem = per;
  const steps = [['Sekarang', per / inc]].concat(c.map((x) => { rem -= x.b.amt; return [`Abis ${my(x.end)}`, rem / inc]; }));
  const stepH = `<div class="p6-steps">${steps.map(([l, v], i) => `${i ? ic('arrow-right', 14, 2.2, ' style="color:var(--ink-3);flex:none"') : ''}<div><span class="cap">${l}</span><b class="num">${pct1(v)}</b></div>`).join('')}</div>`;
  return card(ct(`Rasio cicilan dibanding ${isVar() ? 'pemasukan' : 'gaji'}`)
    + `<div><p class="num" style="font-weight:700;font-size:30px;line-height:36px;letter-spacing:-.02em">${pct1(per / inc)}</p><p class="cap">${rb(per)} sebulan buat cicilan, dari ${isVar() ? 'rata-rata pemasukan' : 'gaji'} ${rb(inc)}.</p></div>`
    + bar + `<div style="display:grid;gap:8px">${rows}</div>` + stepH
    + `<p class="cap">Cuma gambaran porsinya. Kos, tagihan, sama langganan nggak ikut diitung di sini.</p>`);
}
// baris kecil pas kewajiban aktif udah sampai batas Gratis
function kwLimitNote() {
  if (isPro() || countOf('kewajiban') < LIMIT.kewajiban) return '';
  const n = countOf('kewajiban'), over = n > LIMIT.kewajiban;
  return `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('lock', 14, 2.2, ' style="flex:none;margin-top:2px"')}<span>${n} kewajiban aktif. Paket gratis bisa ngatur ${LIMIT.kewajiban}${over ? ', sisanya baca-saja tapi tetap dikunci dari jatahmu' : ''}. <a class="brand" href="#pro" style="font-weight:600">Liat Pro</a></span></p>`;
}
function kwLocked(b) {
  return `<div style="display:grid;gap:12px;border-top:1px solid var(--separator);padding-top:14px"><p class="cap">Kewajiban ini kesimpen dan tetap dikunci dari jatahmu. Di paket gratis cuma ${LIMIT.kewajiban} kewajiban yang bisa diubah atau ditandain lunas.</p>`
    + proCard('Kewajiban tanpa batas', `${esc(b.name)} bisa diubah sama ditandain lunas lagi. Semua cicilan, tagihan, dan langganan kekunci dari jatahmu.`, { icon: 'calendar-clock' }) + '</div>';
}
function kwSimLink(b) {
  if (!b.total || b.done) return '';
  const plan = b.extra ? `<p class="cap row" style="gap:6px">${ic('bookmark', 14, 2)}Rencanamu: bayar lebih ${rb(b.extra)} sebulan, lunas ${myLong(b.extraEnd)}.</p>` : '';
  return `<a class="li" href="#lunas-${b.id}" style="padding:10px 12px;border-radius:14px;background:var(--surface-2);min-height:0">${itile('calculator', '#257de0', 36)}<div class="m"><b style="font-size:15px">Simulasi pelunasan</b><span>Kalau bayar lebih tiap bulan, lunas kapan?</span></div>${isPro() ? '' : proBadge()}${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>` + plan;
}
function kwLimitPage() {
  const act = S.bills.filter((b) => !b.done);
  return head('Tambah kewajiban', 'Yang rutin keluar tiap bulan', '', ['Kewajiban', '#kewajiban'])
    + `<div class="g12"><div class="c6">${proCard('Kewajiban tanpa batas', `Paket gratis bisa ngatur ${LIMIT.kewajiban} kewajiban aktif, sekarang udah ${act.length}. Pakai Pro, semua cicilan, tagihan, dan langganan kekunci dari jatahmu.`, { icon: 'calendar-clock' })}</div>`
    + card(`<div><h2 class="h3">Atau beresin yang lama</h2><p class="cap" style="margin-top:2px">Slotnya kebuka lagi kalau ada yang lunas atau kamu hapus.</p></div>${lst(act.slice(0, 6).map((b) => krow(b)).join(''))}`, 'c6') + '</div>';
}

// ---------- Simulasi pelunasan (Pro) ----------
function lunasCalc(b, X, rate) {
  const n = b.total, left = b.total - (b.paid || 0), r = (rate || 0) / 100;
  const P = b.amt / (1 / n + r), pp = P / n, I = P * r; // pokok awal, pokok sebulan, bunga sebulan (bunga flat dari pokok awal)
  const prem = pp * left, m2 = X > 0 ? Math.max(1, Math.ceil(prem / (pp + X) - 1e-6)) : left;
  return { n, left, P, pp, I, prem, X, m2, end0: addM(new Date(b.next), left - 1), end2: addM(new Date(b.next), m2 - 1), faster: left - m2, save: I * (left - m2), sisa: b.amt * left, maxX: Math.max(0, Math.ceil((prem - pp) / 50000) * 50000) };
}
const lnRate = (b) => (UI['ln.r'] != null && UI['ln.r'] !== '' ? parseFloat(String(UI['ln.r']).replace(',', '.')) || 0 : b.rate || 0);
PAGES.lunas = (id) => {
  const b = S.bills.find((x) => x.id === id);
  const back = ['Kewajiban', b ? '#kewajiban-' + b.id : '#kewajiban'];
  if (!b) return head('Simulasi pelunasan', '', '', back) + `<div class="g12"><div class="c6">${card('<p class="h3">Kewajibannya udah nggak ada</p><a class="brand" href="#kewajiban">Balik ke daftar</a>')}</div></div>`;
  if (!b.total || b.done) return head('Simulasi pelunasan', esc(b.name), '', back) + `<div class="g12"><div class="c6">${card(`${b.done ? illu('sukses-lunas', 220) : ''}<p class="h3">${b.done ? 'Udah lunas, mantap' : 'Simulasi ini buat cicilan'}</p><p class="cap">${b.done ? `${esc(b.name)} udah nggak ada sisanya.` : `${esc(b.name)} bukan cicilan, jadi nggak ada tenor yang bisa dipercepat.`}</p>`)}</div></div>`;
  const C0 = lunasCalc(b, 0, b.rate);
  const info = card(`<div class="row" style="gap:12px">${billLogo(b, 48)}<div style="flex:1;min-width:0"><p class="h3">${esc(b.name)}</p><p class="cap">${esc(b.note || '')} · ${rp(b.amt)} sebulan</p></div></div>`
    + `<div class="st3">${stat('Sisa tenor', `${C0.left} bulan`, `dari ${b.total} bulan`)}${stat('Sisa utang', rb(C0.sisa), 'Semua sisa cicilan')}${stat('Lunas normal', my(C0.end0))}</div>`
    + `<div style="display:grid;gap:8px">${pbar(b.paid / b.total, 'var(--positive)')}<span class="cap">${b.paid} dari ${b.total} kali udah dibayar</span></div>`);
  if (!isPro()) {
    const step = (i, c, t, s) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 34)}<div style="flex:1"><b style="font-size:15px">${t}</b><p class="cap">${s}</p></div></div>`;
    const prev = lunasResult(b, lunasCalc(b, Math.min(200000, C0.maxX), b.rate), true);
    return head('Simulasi pelunasan', `${esc(b.name)} · lunas normal ${myLong(C0.end0)}`, '', back)
      + `<div class="g12"><div class="c7" style="display:grid;gap:20px">` + card(`<div>${badge('Pro', 'pro')}<h2 class="h3" style="margin-top:8px">Kalau bayar lebih tiap bulan, lunasnya kapan?</h2></div>`
        + step('sliders-horizontal', '#257de0', 'Geser berapa lebih yang sanggup kamu bayar', 'Misal Rp200rb sebulan di atas cicilan biasanya, atau lunasin sekalian.')
        + step('calendar-check', '#1a7a3a', 'Liat lunasnya maju berapa bulan', 'Plus kira-kira hemat bunga berapa, dihitung dari bunga cicilanmu sendiri.')
        + step('wallet', '#D9447E', 'Liat efeknya ke jatah harian', 'Biar bayar lebih nggak bikin jajan harian jadi seret.')
        + `<div class="p6-peek" aria-hidden="true">${prev}</div>`) + '</div>'
      + `<div class="c5" style="display:grid;gap:20px">${proCard('Simulasi pelunasan', `Hitung kapan ${esc(b.name)} bisa lunas lebih cepet, dan efeknya ke jatahmu.`, { icon: 'calculator' })}${info}</div></div>`;
  }
  const rate = lnRate(b), noRate = !rate;
  if (UI['ln.x'] == null) UI['ln.x'] = String(Math.min(200000, C0.maxX));
  const opts = [[100000, '+100rb'], [250000, '+250rb'], [500000, '+500rb']].filter(([v]) => v < C0.maxX).concat([[C0.maxX, 'Lunasin sekarang']]);
  const X = () => Math.min(C0.maxX, Math.max(0, +val('ln.x', 0) || 0));
  const chips = () => opts.map(([v, t]) => `<button type="button" class="pill${X() === v ? ' on' : ''}" data-act="lnPick" data-v="${v}" aria-pressed="${X() === v}">${t}</button>`).join('');
  const rateBox = noRate || UI['ln.re']
    ? `<div style="display:grid;gap:10px;padding:12px 14px;border-radius:16px;background:var(--warning-tint)"><b style="font-size:15px">${noRate ? 'Bunganya berapa persen sebulan?' : 'Ubah bunga'}</b><p class="cap" style="color:var(--ink-2)">Liat di rincian tagihan di aplikasi ${esc(b.name)}, biasanya ditulis bunga atau biaya layanan per bulan. Tanpa ini, hemat bunganya belum bisa dihitung.</p>`
      + `<div class="row" style="gap:8px;flex-wrap:wrap"><label class="inp" style="flex:1 1 140px;min-height:46px"><input class="fi" inputmode="decimal" data-in="ln.r" value="${esc(val('ln.r', b.rate ? String(b.rate).replace('.', ',') : ''))}" placeholder="misal 2,6" aria-label="Bunga per bulan dalam persen" style="font-size:17px;font-weight:600"><span style="color:var(--ink-3);font-weight:600">% sebulan</span></label>${btn('Simpan', 'p sm', { act: 'lnRate', data: { id: b.id } })}</div></div>`
    : `<p class="cap row" style="gap:6px">${ic('percent', 14, 2)}Bunga ${String(rate).replace('.', ',')}% sebulan dari pokok. <button type="button" class="brand" data-act="setr" data-k="ln.re" data-v="1" style="border:0;background:none;font:inherit;font-weight:600;cursor:pointer;padding:0">Ubah</button></p>`;
  const pick = card(`<div><h2 class="h3">Kalau bayar lebih tiap bulan</h2><p class="cap" style="margin-top:2px">Di atas cicilan biasanya ${rp(b.amt)}.</p></div>`
    + live('lnx', () => `<div class="between"><span class="sub">Bayar lebih</span><b class="num" style="font-size:22px">${X() >= C0.maxX ? 'Lunasin sekarang' : '+' + rp(X())}</b></div>`)
    + `<input type="range" class="p6-range" min="0" max="${C0.maxX}" step="50000" value="${X()}" data-in="ln.x" aria-label="Bayar lebih per bulan">`
    + `<div class="row" style="gap:6px;flex-wrap:wrap" data-live="lnc">${chips()}</div>` + rateBox);
  LIVE.lnc = chips;
  return head('Simulasi pelunasan', `${esc(b.name)} · lunas normal ${myLong(C0.end0)}`, '', back)
    + `<div class="g12"><div class="c7" style="display:grid;gap:20px">${live('lnr', () => lunasResult(b, lunasCalc(b, X(), lnRate(b))), 'div', ' style="display:grid;gap:20px"')}</div>`
    + `<div class="c5 p6-lside" style="display:grid;gap:20px">${pick}${info}</div></div>`;
};
function lunasResult(b, C, peek) {
  const J = jatah(), others = cicilanJalan().filter((x) => x.b.id !== b.id), lastOther = others.length ? others[others.length - 1].end : null;
  const bebas0 = lastOther && lastOther > C.end0 ? lastOther : C.end0, bebas2 = lastOther && lastOther > C.end2 ? lastOther : C.end2;
  const rate = peek ? b.rate : lnRate(b), all = C.m2 === 1 && C.X > 0;
  const bars = [['Normal', C.left, C.end0, 'rgba(255,255,255,.35)'], [C.X ? 'Bayar lebih' : 'Sama', C.m2, C.end2, '#fff']]
    .map(([l, m, e, c]) => `<div style="display:grid;gap:5px"><div class="between" style="font-size:13px"><span style="opacity:.85">${l}</span><b>${m} bulan · ${my(e)}</b></div><div style="height:10px;border-radius:999px;background:rgba(255,255,255,.14)"><i style="display:block;height:100%;width:${(m / C.left * 100).toFixed(1)}%;border-radius:999px;background:${c}"></i></div></div>`).join('');
  const heroL = `<section class="p6-lhero" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 220, 160)}${orn.coin('right:22px;top:20px', 54, -14, true)}`
    + `<p style="font-size:14px;font-weight:500;opacity:.85;position:relative">${C.faster > 0 ? `Lunas ${C.faster} bulan lebih cepet` : C.X ? 'Lunasnya masih di bulan yang sama' : 'Kalau bayar normal'}</p><p style="font-weight:800;font-size:40px;line-height:46px;letter-spacing:-.03em;position:relative">${myLong(C.end2)}</p>`
    + `<p style="font-size:14px;line-height:19px;color:var(--on-hero-2);position:relative;max-width:420px">${all ? `Bayar sekitar ${rb(C.prem + C.I)} bulan ini, abis itu ${esc(b.name)} beres.` : C.X ? `Tiap bulan bayar ${rb(b.amt + C.X)}, ${C.m2} kali lagi.` : `Tiap bulan ${rb(b.amt)}, ${C.left} kali lagi.`}</p>`
    + `<div style="display:grid;gap:10px;position:relative">${bars}</div></section>`;
  const hemat = rate ? `<b class="num in">${rb(C.save)}</b>` : '<b style="font-size:15px">Isi bunganya dulu</b>';
  const dJ = Math.round(C.X / Math.max(1, J.p.len) / 500) * 500;
  const eff = card(`<div class="st3">${stat('Kira-kira hemat bunga', hemat, rate ? `Bunga ${rb(C.I)} sebulan nggak kepake ${C.faster} kali` : 'Biar bisa dihitung')}${stat('Bebas cicilan', my(bebas2), bebas2 < bebas0 ? `Tadinya ${my(bebas0)}` : lastOther && lastOther >= C.end2 ? 'Nunggu cicilan lain' : 'Sama kayak sekarang')}</div>`
    + (C.X ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--surface-2);align-items:flex-start">${ic('wallet', 18, 2, ' style="color:var(--ink-2);flex:none"')}<p style="font-size:14px;line-height:19px;flex:1">${all ? `Butuh sekitar ${rb(C.prem + C.I)} sekaligus. Uang yang bisa dipakai sampai ${gjWord()} sekarang ${rb(J.free)}${C.prem + C.I > J.free ? ', jadi belum cukup kalau diambil dari situ' : ''}.` : `Selama ${C.m2} bulan, uang yang dikunci tiap bulan nambah ${rb(C.X)}. Jatah harianmu jadi sekitar ${rp(dJ)} lebih kecil sehari.`}</p></div>` : '')
    + `<p class="cap">Hitungan kasar pakai bunga flat dari pokok awal. Aturan pelunasan tiap aplikasi beda, kadang ada biaya pelunasan dipercepat. Cek dulu di ${esc(b.name)}.</p>`
    + (peek ? '' : `<div class="row" style="gap:10px;justify-content:flex-end;flex-wrap:wrap">${b.extra ? btn('Hapus rencana', 's', { act: 'lnSave', data: { id: b.id, x: 0 }, style: 'width:auto;padding:0 20px' }) : ''}${btn(C.X ? `Simpan rencana +${rb(C.X)}` : 'Simpan rencana', 'p', { act: 'lnSave', data: { id: b.id, x: C.X }, disabled: !C.X, style: 'width:auto;padding:0 20px' })}</div>`));
  return heroL + eff;
}
ACT.lnPick = (el) => { UI['ln.x'] = el.dataset.v; const r = document.querySelector('[data-in="ln.x"]'); if (r) r.value = el.dataset.v; refreshLive(); };
ACT.lnRate = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), v = parseFloat(String(val('ln.r', '')).replace(',', '.'));
  if (!(v > 0 && v < 20)) { toast('Isi bunganya dalam persen per bulan, misal 2,6', null, 'circle-alert'); return; }
  const old = b.rate; b.rate = v; save(); delete UI['ln.r']; UI['ln.re'] = ''; toast(`Bunga ${esc(b.name)} ${String(v).replace('.', ',')}% sebulan kesimpen`, () => { b.rate = old; }); return 'render';
};
ACT.lnSave = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), x = +el.dataset.x, old = [b.extra, b.extraEnd];
  if (x) { b.extra = x; b.extraEnd = iso(lunasCalc(b, x, b.rate).end2); } else { delete b.extra; delete b.extraEnd; }
  save(); toast(x ? `Rencana kesimpen. Pas bayar ${esc(b.name)}, tambahin ${rb(x)} di aplikasinya ya` : 'Rencananya dihapus', () => { b.extra = old[0]; b.extraEnd = old[1]; }, 'bookmark'); return 'render';
};

// ---------- Dompet, Target, Aset: batas paket Gratis ----------
function dompetLimit(sel) {
  const wb = sel && WBRANDS.find((x) => x[0] === sel);
  return (wb ? wcard({ id: 'pv', brand: wb[0], name: wb[1], type: wb[2], sub: 'Bisa ditambah pakai Pro', bal: 0 }, { h: 196 }) : '') + proCard('Dompet tanpa batas', `Paket gratis sampai ${LIMIT.dompet} dompet, sekarang udah ${countOf('dompet')}. Pakai Pro, rekening kedua, e-wallet lain, sama kartu buatanmu muat semua.`, { icon: 'wallet' })
    + `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('info', 16, 2, ' style="flex:none;margin-top:1px"')}<span>Atau hapus dompet yang udah nggak kepake di halaman detailnya. Transaksinya tetap ada.</span></p>`;
}
function dompetLockedList() {
  const lk = lockedIds('dompet'); if (!lk.size) return '';
  return `<div style="display:grid;gap:8px;padding:12px 14px;border-radius:16px;background:var(--surface-2)"><p class="row" style="gap:8px;font-size:14px;font-weight:600">${ic('lock', 15, 2.2)}Baca-saja di paket gratis</p>${lst(S.wallets.filter((w) => lk.has(w.id)).map((w) => lia(`#dompet-${w.id}`, wlogo(w.id, 32), esc(w.name), 'Saldonya tetap kehitung ke jatahmu', `<span class="v num">${rp(w.bal)}</span>`)).join(''))}</div>`;
}
function dompetLockedDetail(w) {
  return card(`<span style="justify-self:start">${lockNote()}</span><p class="cap">Saldo ${esc(w.name)} tetap kehitung ke jatahmu, tapi di paket gratis cuma ${LIMIT.dompet} dompet yang bisa diubah atau disesuaiin.</p>` + proCard('Dompet tanpa batas', `Sesuaiin saldo ${esc(w.name)} lagi, plus tambah dompet sebanyak yang kamu punya.`, { icon: 'wallet' }));
}
function targetLocked(t) {
  return `<div style="display:grid;gap:12px;border-top:1px solid var(--separator);padding-top:14px"><p class="cap">${esc(t.name)} kesimpen, progresnya tetap keliatan. Di paket gratis cuma ${LIMIT.target} target yang bisa disetor atau diambil.</p>`
    + proCard('Target tanpa batas', 'Nabung buat beberapa hal sekaligus, masing-masing kehitung sebulannya berapa.', { icon: 'target' }) + '</div>';
}
function targetLimitPage() {
  const t = S.targets.find((x) => !lockedIds('target').has(x.id));
  return head('Target baru', 'Isi dua langkah ini, sisanya kita yang ngitung.', '', ['Target', '#target'])
    + `<div class="g12"><div class="c6">${proCard('Target tanpa batas', `Paket gratis buat ${LIMIT.target} target, dan kamu udah punya${S.targets.length > 1 ? ` ${S.targets.length}` : ''}. Pakai Pro, dana darurat, liburan, sama barang impian bisa jalan bareng.`, { icon: 'target' })}</div>`
    + (t ? card(`<h2 class="h3">Sambil nunggu, lanjutin yang ini</h2><a href="#target-${t.id}" class="row" style="gap:12px">${itile(t.icon, t.color, 44)}<div style="flex:1;min-width:0"><b style="font-size:16px">${esc(t.name)}</b><p class="cap num">${rb(t.saved)} dari ${rb(t.price)} · ${rb(targetPlan(t).per)}/bln</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>${pbar(targetPlan(t).p, t.color)}<p class="cap">Kalau ${esc(t.name)} udah kesampaian atau kamu hapus, slotnya kebuka lagi.</p>`, 'c6') : '') + '</div>';
}
function musimLink() {
  if (typeof musimCard === 'function') return musimCard() || '';
  if (!PAGES.musim) return '';
  return `<a class="card" href="#musim" style="display:flex;align-items:center;gap:12px">${itile('calendar-heart', '#E8590C', 44)}<div style="flex:1;min-width:0"><b>Musim pengeluaran</b><p class="cap">Lebaran, liburan, tahun ajaran baru. Siapin dari jauh hari.</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`;
}
function asetLocked() {
  return head('Aset', 'Kekayaan bersih = yang kamu punya dikurangin utang', `<span class="badge pro">Pro</span>`)
    + `<div class="g12"><div class="c7">${proCard('Aset & kekayaan bersih', 'Tabungan, investasi, emas, sama barang berharga dikumpulin jadi satu angka. Utang cicilan otomatis ngurangin, jadi kebaca kekayaanmu beneran naik atau nggak.', { icon: 'landmark' })}</div>`
    + card(`<p class="sub">Yang kebuka di Pro</p>${lst(li(stile('chart-line', '#f47230', 32), 'Grafik 6 bulan', 'Kekayaan bersih naik turunnya') + li(stile('piggy-bank', '#257de0', 32), 'Tabungan sama investasi', 'Untung rugi dihitung dari modal') + li(stile('credit-card', '#c0352b', 32), 'Utang yang masih jalan', 'Ke-update tiap bayar cicilan'))}`, 'c5 wrap') + '</div>'
    + `<div class="p6-blur" aria-hidden="true" inert>${PAGES.aset(1)}</div>`;
}

// ---------- Budget: mode naik-turun buat pemasukan nggak tentu ----------
const ntOn = () => isPro() && isVar() && S.user.nt !== false;
function naikTurun(inc) {
  const bills = S.bills.filter((b) => !b.done).reduce((a, b) => a + b.amt, 0), keep = S.targets.reduce((a, t) => a + (t.reserved || 0), 0);
  let avail = Math.floor(Math.max(0, inc - bills - keep) / 1000) * 1000; const caps = {}, fill = {}, total = avail;
  for (const g of ['pokok', 'keluarga', 'gaya']) {
    const cats = Object.keys(S.budget).filter((c) => CAT[c][3] === g), need = cats.reduce((a, c) => a + S.budget[c], 0), give = Math.min(avail, need);
    fill[g] = { need, give }; cats.forEach((c) => { caps[c] = need ? Math.round(S.budget[c] * give / need / 1000) * 1000 : 0; }); avail -= give;
  }
  return { inc, bills, keep, total, caps, fill, extra: avail };
}
function ntGot() { const p = period(); return txIn(p.start, p.next).filter((x) => x.k === 'in' && !x.target && !x.adj).reduce((a, x) => a + x.a, 0); }
// kalau mode nyala, batas tiap kategori ngikutin uang yang udah masuk
function ntApply(bg) {
  if (!ntOn()) return bg;
  const N = naikTurun(Math.max(ntGot(), 0));
  for (const g in bg.g) { const x = bg.g[g]; x.cats = x.cats.map(([c, u]) => [c, u, N.caps[c] ?? 0]); x.cap = x.cats.reduce((a, k) => a + k[2], 0); }
  const all = Object.values(bg.g).flatMap((x) => x.cats);
  bg.over = all.filter(([, u, k]) => k && u > k).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
  bg.spare = all.filter(([, u, k]) => k - u > 0).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]));
  return bg;
}
function ntBars() {
  const u = S.user, M = [['Bulan sepi', u.low], ['Biasanya', u.income], ['Bulan rame', u.high]].filter((x) => x[1] > 0);
  if (M.length < 2) return '';
  const mx = Math.max(...M.map((x) => x[1]));
  return `<div class="pc-bars" role="img" aria-label="Pemasukan kamu: ${M.map(([t, v]) => `${t.toLowerCase()} ${rb(v)}`).join(', ')}. Budgetnya ikut naik-turun.">${M.map(([t, v]) => `<div><b class="num">${rb(v)}</b><span class="pc-bar"><i style="height:${Math.max(12, Math.round(v / mx * 100))}%"></i></span><span class="pc-lb">${t}</span></div>`).join('')}</div>`;
}
function ntCard() {
  if (!isVar()) return '';
  const low = S.user.low || 0, got = ntGot();
  if (!isPro()) {
    return `<div class="g12"><div class="c7 c-fill">${card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('chart-no-axes-combined', '#0F8BA0', 40)}<div style="flex:1"><div class="row" style="gap:8px"><h2 class="h3">Mode budget naik-turun</h2>${proBadge()}</div><p class="cap" style="margin-top:2px">Buat pemasukan yang nggak tentu tiap bulan.</p></div></div>`
      + lst(li(itile('banknote', '#2B8A3E', 32), 'Budget dari uang yang udah masuk', `Bukan dari tebakan. Bulan ini udah masuk ${rb(got)}.`) + li(itile('shield', '#0F8BA0', 32), 'Bulan sepi jadi patokan aman', low ? `Kebutuhan pokok diamanin dulu pakai patokan ${rb(low)}.` : 'Kebutuhan pokok diamanin duluan.') + li(itile('trending-up', '#257de0', 32), 'Ada bayaran masuk, budget ikut naik', 'Pokok dulu, terus keluarga, gaya hidup, baru cadangan.')), 'wrap nt-l')}</div>`
      + `<div class="c5 c-fill">${proCard('Budget naik-turun', 'Budget ngikutin uang yang beneran masuk.', { icon: 'chart-no-axes-combined', mid: ntBars() })}</div></div>`;
  }
  const N = naikTurun(got), B0 = naikTurun(low), on = ntOn();
  const seg = (N_) => { const tot = Math.max(N_.inc, 1), parts = [['Kewajiban', N_.bills + N_.keep, '#257de0'], ['Pokok', N_.fill.pokok.give, GROUP.pokok[1]], ['Keluarga', N_.fill.keluarga.give, GROUP.keluarga[1]], ['Gaya hidup', N_.fill.gaya.give, GROUP.gaya[1]], ['Cadangan', N_.extra, '#ee7fac']];
    return `<div style="display:flex;height:14px;border-radius:999px;overflow:hidden;gap:2px;background:var(--fill)">${parts.filter((p) => p[1] > 0).map(([n, v, c]) => `<i title="${n}: ${rp(v)}" style="flex:${v};background:${c}"></i>`).join('')}${N_.inc < N_.bills + N_.keep ? '' : ''}</div>`; };
  const opts = [[500000, '+500rb'], [1000000, '+1jt'], [2000000, '+2jt']];
  const add = () => +val('nt.x', 1000000) || 0;
  const what = () => {
    const A = naikTurun(got + add()), d = (g) => A.fill[g].give - N.fill[g].give;
    const lines = [['pokok', 'Kebutuhan pokok'], ['keluarga', 'Keluarga & sosial'], ['gaya', 'Gaya hidup']].filter(([g]) => d(g) > 0)
      .map(([g, n]) => `<div class="between" style="gap:8px"><span class="row" style="gap:8px;font-size:14px;flex:none;white-space:nowrap"><span class="dot" style="--c:${GROUP[g][1]}"></span>${n}</span><span class="cap num" style="text-align:right"><b class="in">+${rb(d(g))}</b> jadi ${rb(A.fill[g].give)}${A.fill[g].give >= A.fill[g].need ? ' (penuh)' : ''}</span></div>`);
    if (A.extra - N.extra > 0) lines.push(`<div class="between" style="gap:8px"><span class="row" style="gap:8px;font-size:14px"><span class="dot" style="--c:#ee7fac"></span>Cadangan bulan sepi</span><span class="cap num"><b class="in">+${rb(A.extra - N.extra)}</b></span></div>`);
    return `<div class="row" style="gap:6px;flex-wrap:wrap">${opts.map(([v, t]) => `<button type="button" class="pill${add() === v ? ' on' : ''}" data-act="ntPick" data-v="${v}" aria-pressed="${add() === v}">${t}</button>`).join('')}</div>`
      + `<div style="display:grid;gap:8px">${lines.join('') || '<p class="cap">Budgetmu udah penuh semua. Sisanya masuk cadangan.</p>'}</div>`;
  };
  LIVE.ntw = what;
  const grp = [['pokok', 'Pokok'], ['keluarga', 'Keluarga'], ['gaya', 'Gaya hidup']].map(([g, n]) => `<div class="row" style="gap:8px"><span class="dot" style="--c:${GROUP[g][1]};width:10px;height:10px"></span><span style="flex:1;font-size:14px">${n}</span><span class="cap num"><b style="color:var(--ink)">${rb(N.fill[g].give)}</b> dari ${rb(N.fill[g].need)}</span></div>`).join('');
  return `<div class="g12" style="align-items:stretch">` + card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('chart-no-axes-combined', '#0F8BA0', 40)}<div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><h2 class="h3">Mode budget naik-turun</h2>${badge(on ? 'Nyala' : 'Mati', on ? 'ok' : 'n')}</div><p class="cap" style="margin-top:2px">Budget bulan ini ngikutin uang yang udah masuk. Patokan amannya bulan sepi${low ? ` ${rb(low)}` : ''}.</p></div>${sw(on, 'ntToggle', 'Mode budget naik-turun')}</div>`
      + `<div class="st3">${stat('Udah masuk', rp(got), '', 'in')}${stat('Kewajiban & tabungan', rp(N.bills + N.keep))}${stat('Bisa dibudget', rp(N.total), low ? `Bulan sepi: ${rb(B0.total)}` : '')}</div>`
      + seg(N) + `<div style="display:grid;gap:8px">${grp}</div>`, 'c7')
    + card(`<div><h2 class="h3">Kalau masuk lagi</h2><p class="cap" style="margin-top:2px">Yang berubah kalau ada bayaran baru bulan ini.</p></div>` + `<div data-live="ntw" style="display:grid;gap:12px">${what()}</div>`
      + `<p class="cap">Urutannya: pokok dulu, terus keluarga, gaya hidup, sisanya ke cadangan bulan sepi.</p>`, 'c5') + '</div>';
}
ACT.ntPick = (el) => { UI['nt.x'] = el.dataset.v; refreshLive(); };
ACT.ntToggle = (el) => { S.user.nt = el.checked; save(); toast(el.checked ? 'Mode naik-turun nyala. Budget ngikutin uang yang udah masuk' : 'Mode naik-turun mati. Budget balik ke angka tetap', null, 'sliders-horizontal'); return 'render'; };

// ---------- Laporan: tren 12 bulan + unduh PDF (Pro) ----------
// periode yang mulai 25 Nov namanya periode Desember (sama kayak period().name)
const histM = (m) => (S.user.payday > 15 ? addM(new Date(m), 1) : new Date(m));
function trenSvg(W_ = 720, H_ = 250, fs = 11) {
  // DS: perubahan dari waktu ke waktu = garis. Dua garis (masuk, keluar), celahnya = sisa.
  const h = (S.hist || []).slice(-12); if (!h.length) return '';
  const n = h.length, L = 2, R = W_ < 420 ? 74 : 112, T_ = 14, Bm = 22, pw = W_ - L - R, ph = H_ - T_ - Bm;
  const all = h.flatMap((x) => [x.in, x.out]), step = 5e5, mn = Math.min(...all), mx = Math.max(...all);
  const lo = Math.max(0, Math.floor((mn - (mx - mn) * .15) / step) * step), hi = mx + (mx - lo) * .08;
  const X = (i) => L + i * pw / Math.max(1, n - 1), Y = (v) => T_ + ph - (v - lo) / (hi - lo) * ph;
  const pl = (k) => h.map((x, i) => `${f1(X(i))},${f1(Y(x[k]))}`).join(' ');
  const back = h.map((x, i) => `${f1(X(i))},${f1(Y(x.out))}`).reverse().join(' ');
  let s = `<line x1="${L}" x2="${f1(X(n - 1))}" y1="${f1(Y(lo))}" y2="${f1(Y(lo))}" ${G_BASE}/>`
    + (lo ? gt(L, Y(lo) - 5, rb(lo), { fs }) : '')
    + `<polygon points="${pl('in')} ${back}" style="fill:var(--chart-1);fill-opacity:.12"/>`
    + `<polyline points="${pl('out')}" fill="none" stroke="var(--chart-2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<polyline points="${pl('in')}" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  h.forEach((x, i) => { const d = histM(x.m);
    s += `<rect x="${f1(X(i) - pw / n / 2)}" y="${T_}" width="${f1(pw / n)}" height="${ph}" fill="transparent"><title>${myLong(d)}: masuk ${rp(x.in)}, keluar ${rp(x.out)}, sisa ${rp(x.in - x.out)}</title></rect>`;
    if (!(n > 8 && W_ < 420 && (n - 1 - i) % 2)) s += gt(X(i), H_ - 5, BLN[d.getMonth()], { a: i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle', fs }); });
  const z = h[n - 1], ends = [[Y(z.in), 'Masuk', z.in, 'var(--chart-1)'], [Y(z.out), 'Keluar', z.out, 'var(--chart-2)']].sort((a, b) => a[0] - b[0]);
  ends[1][0] = Math.max(ends[1][0], ends[0][0] + 15);
  [['in', 'var(--chart-1)'], ['out', 'var(--chart-2)']].forEach(([k, c]) => { s += `<circle cx="${f1(X(n - 1))}" cy="${f1(Y(z[k]))}" r="4" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`; });
  ends.forEach(([y, l, v]) => { s += `<text x="${f1(X(n - 1) + 9)}" y="${f1(y + 4)}" font-size="${fs}"><tspan fill="var(--ink-2)">${l} </tspan><tspan fill="var(--ink)" font-weight="600">${rb(v)}</tspan></text>`; });
  const minus = h.filter((x) => x.out > x.in).length;
  return gsvg(W_, H_, `Pemasukan dan pengeluaran 12 bulan terakhir. ${minus ? `${minus} bulan pengeluaran lebih gede.` : 'Tiap bulan pemasukan di atas pengeluaran.'} Bulan terakhir masuk ${rp(z.in)}, keluar ${rp(z.out)}.`, s);
}
function trenCard() {
  const h = (S.hist || []).slice(-12);
  if (!isPro()) {
    // DS ProLock: isinya diblur (bukan disembunyiin) + satu ajakan di atasnya
    return `<div class="g12" id="tren">` + card(ct('Tren 12 bulan') + `<div class="gb-lock"><div class="gb-lock__blur" aria-hidden="true"><div class="only-l fit">${trenSvg(1100, 220, 12)}</div><div class="only-s fit">${trenSvg(326, 200, 11)}</div></div>`
      + `<div class="gb-lock__over"><span class="badge pro">Pro</span><p><b>Liat pemasukan sama pengeluaranmu setahun ke belakang</b></p><p class="cap">Plus simpan laporannya jadi PDF, buat arsip atau ngajuin KPR.</p><a class="btn p sm" href="#pro" style="width:auto;padding:0 20px">${trialOver() ? 'Lanjut Pro' : 'Coba Pro 7 hari'}</a><span class="cap">${rb(PRICE.bulan)} sebulan, atau ${rb(PRICE.tahun)} setahun</span></div></div>`, 'c12') + '</div>';
  }
  if (!h.length) return '';
  const aIn = h.reduce((a, x) => a + x.in, 0) / h.length, aOut = h.reduce((a, x) => a + x.out, 0) / h.length;
  const best = h.slice().sort((a, b) => (b.in - b.out) - (a.in - a.out))[0], minus = h.filter((x) => x.out > x.in).length;
  const leg = keys([['var(--chart-1)', 'Pemasukan'], ['var(--chart-2)', 'Pengeluaran'], ['color-mix(in srgb, var(--chart-1) 22%, transparent)', 'Sisa']]);
  return `<div class="g12" id="tren">` + card(ct('Tren 12 bulan', `<span class="cap">${my(histM(h[0].m))} sampai ${my(histM(h[h.length - 1].m))}</span>`)
    + `<div class="st3">${stat('Rata-rata masuk', rb(aIn), 'sebulan', 'in')}${stat('Rata-rata keluar', rb(aOut), 'sebulan', 'out')}${stat('Paling longgar', BULAN[histM(best.m).getMonth()], `sisa ${rb(best.in - best.out)}`)}</div>`
    + `<div class="only-l fit">${trenSvg(1100, 260, 12)}</div><div class="only-s fit">${trenSvg(326, 210, 11)}</div>` + leg
    + `<p class="cap">${minus ? `${minus} bulan pengeluarannya lebih gede dari pemasukan.` : 'Tiap bulan pemasukannya masih di atas pengeluaran.'} Termasuk kewajiban sama tabungan.</p>`, 'c12') + '</div>';
}
function pdfBtn() { return `<button type="button" class="btn s sm" data-act="lapPdf">${ic('download', 16, 2)}Unduh PDF${isPro() ? '' : ' ' + proBadge()}</button>`; }
ACT.lapPdf = () => {
  if (!isPro()) { document.getElementById('tren')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  // PDF lewat dialog cetak browser (pilih "Simpan sebagai PDF"); menu sama tombol disembunyiin sama CSS cetak
  if (diClaude()) { toast('Cetak PDF jalan kalau websitenya dibuka langsung, bukan dari halaman Claude', null, 'circle-alert'); return; }
  const t = document.title; document.title = `Laporan Gaboncosplis ${period().name} ${today().getFullYear()}`;
  addEventListener('afterprint', () => { document.title = t; }, { once: true });
  window.print();
};

// ---------- Catat: "bayar spaylater", "lunasin kos" ----------
const PAY_W = /(^|\s)(bayar|bayarin|lunasin|lunasi|nyicil)(\s|$)/;
const BILL_AL = { shopee: 'spaylater paylater', kredivo: 'kredivo', pln: 'listrik pln token', kos: 'kos kost kosan', bpjs: 'bpjs', netflix: 'netflix', spotify: 'spotify', adobe: 'adobe', canva: 'canva', akulaku: 'akulaku', atome: 'atome', indodana: 'indodana', pdam: 'pdam', indihome: 'indihome', youtube: 'youtube', icloud: 'icloud' };
const BILL_SKIP = new Set(['cicilan', 'bayar', 'bulanan', 'iuran', 'tagihan', 'rumah', 'keluarga', 'premium', 'langganan', 'kesehatan']);
function billWords(b) {
  const n = b.name.toLowerCase();
  return { full: n, al: (BILL_AL[b.brand] || '').split(' ').filter(Boolean), words: n.split(/\s+/).filter((w) => w.length > 2 && !BILL_SKIP.has(w)) };
}
function findBill(src) {
  const s = ' ' + src.toLowerCase().replace(/\s+/g, ' ').trim() + ' '; if (!PAY_W.test(s)) return null;
  const hit = (w) => s.includes(' ' + w + ' ');
  let best = null;
  S.bills.filter((b) => !b.done).forEach((b) => { const k = billWords(b); const sc = hit(k.full) ? 3 : k.al.some(hit) ? 2 : k.words.some(hit) ? 1 : 0;
    if (sc && (!best || sc > best.sc || (sc === best.sc && b.next < best.b.next))) best = { b, sc, k }; });
  return best;
}
function ctBill(r, i) {
  if (CT.mode === 'in' || CT.mode === 'move' || r.k !== 'out') return r;
  const f = findBill(r.src); if (!f) return r;
  const b = f.b, o = CT.ov[i] || {};
  if (lockedIds('kewajiban').has(b.id)) return { ...r, lockedBill: b.name, a: r.a || b.amt, cat: o.cat || (CAT[b.kind] ? b.kind : r.cat) };
  let s = ' ' + r.src.toLowerCase() + ' '; [f.k.full, ...f.k.al, ...f.k.words].forEach((w) => { s = s.split(' ' + w + ' ').join(' '); });
  const said = walletAliases().some(([a]) => new RegExp('(^|\\s)' + a.replace(/[-]/g, '\\-') + '($|\\s)').test(s));
  return { ...r, bill: b.id, cat: o.cat || (CAT[b.kind] ? b.kind : 'tagihan'), n: 'Bayar kewajiban: ' + b.name, a: r.a || b.amt, w: o.w || (said ? r.w : W(b.w) ? b.w : r.w) };
}
function ctBillImpact(rows, J) {
  const out = [];
  rows.filter((r) => r.bill).forEach((r) => {
    const b = S.bills.find((x) => x.id === r.bill); if (!b) return;
    const lockedNow = new Date(b.next) < J.p.next, after = (b.total || 0) - (b.paid || 0) - 1;
    const tenor = b.total ? (after > 0 ? `Cicilan ${(b.paid || 0) + 1}/${b.total}, sisa ${after}` : `Cicilan terakhir, abis ini lunas`) : '';
    if (lockedNow) out.push([ic('lock', 15, 2), 'Udah dikunci, jatah nggak berubah']);
    else if (J.free - r.a < 0) out.push([ic('triangle-alert', 15, 2, ' style="color:var(--warning)"'), `Sampai ${gjWord()} kurang <b style="color:var(--ink)">${rb(r.a - J.free)}</b>`], [ic('calendar', 15, 2), `Jatuh tempo ${dm(b.next)}`]);
    else out.push([ic('calendar', 15, 2), `Jatuh tempo ${dm(b.next)}`], [ic('wallet', 15, 2), `Jatah harian jadi <b style="color:var(--ink)">${rb(Math.floor((J.free - r.a) / Math.max(1, J.p.left) / 500) * 500)}</b>`]);
    if (tenor) out.push([ic('calendar-check', 15, 2), tenor]);
    if (r.a !== b.amt && !b.vary) out.push([ic('info', 15, 2), `Biasanya ${rb(b.amt)}/bln`]);
  });
  rows.filter((r) => r.lockedBill).forEach((r) => out.push([ic('lock', 15, 2), `${esc(r.lockedBill)} baca-saja, kecatat pengeluaran biasa`]));
  return out;
}
