/* Gaboncosplis: Beranda, Transaksi, Dompet, Pindah, Kewajiban, Pengingat */
'use strict';

// ---------- hitungan bantu ----------
function budgetGroups() {
  const p = period(); const used = {};
  txIn(p.start, p.next).filter(isSpend).forEach((x) => { used[x.cat] = (used[x.cat] || 0) + x.a; });
  const g = {};
  for (const c in S.budget) { const k = CAT[c][3], cap = S.budget[c] + ((S.bawa || {})[c] || 0); (g[k] = g[k] || { cap: 0, used: 0, cats: [] }); g[k].cap += cap; g[k].used += used[c] || 0; g[k].cats.push([c, used[c] || 0, cap]); } // cap ikut sisa yang kebawa dari Tutup periode
  const over = Object.values(g).flatMap((x) => x.cats).filter(([, u, k]) => u > k).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
  const spare = Object.values(g).flatMap((x) => x.cats).filter(([, u, k]) => k - u > 0).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]));
  return { g, used, over, spare, p };
}
function overDays(series, J) {
  const over = series.filter((x) => x.v > J);
  const cnt = {}; over.forEach((x) => { const d = x.d.getDay(); cnt[d] = (cnt[d] || 0) + 1; });
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).filter(([, n]) => n >= 2).slice(0, 2).map(([d]) => HARI[d]);
  return { n: over.length, safe: series.length - over.length, top };
}
const billLogo = (b, s = 40) => B[b.brand] ? logo(b.brand, s) : itile(b.icon || 'receipt', '#6B7280', s);
const billPaidNow = (b, p = period()) => txIn(p.start, p.next).filter((x) => x.bill === b.id);
const billSub = (b) => b.total ? `ke-${(b.paid || 0) + 1} dari ${b.total}` : (b.note || '').toLowerCase();
function reminders() {
  const T = today(), out = [];
  S.bills.filter((b) => !b.done).forEach((b) => { const k = diffD(b.next, T); if (k >= 0 && k <= 3) out.push({ id: `b-${b.id}-${b.next.slice(0, 10)}`, lead: billLogo(b, 40), t: `${b.name} jatuh tempo ${inDays(b.next)}`, s: `${rp(b.amt)} · udah dikunci dari jatahmu`, href: `#kewajiban-${b.id}`, urgent: k <= 1 }); });
  const bg = budgetGroups(); bg.over.slice(0, 1).forEach(([c, u, k]) => out.push({ id: `o-${c}-${Math.round(u / 10000)}`, lead: tile(c, 40), t: `${CAT[c][0]} lewat ${rb(u - k)}`, s: 'Geser dari budget lain yang masih sisa?', href: '#budget' }));
  const J = jatah(); if (J.left < 0) out.push({ id: `j-${iso(T).slice(0, 10)}`, lead: itile('scale', 'var(--brand-text)', 40), t: `Hari ini lewat jatah ${rp(-J.left)}`, s: 'Besok jatahnya otomatis nyesuaiin, santai.', href: '#beranda' });
  const p = period(); if (p.left <= 3) out.push({ id: `g-${iso(p.next).slice(0, 10)}`, lead: itile('banknote', '#2B8A3E', 40), t: `${cap1(gjWord())} ${inDays(p.next)}`, s: isVar() ? 'Catat bayaran yang masuk, terus sisihin buat bulan sepi.' : 'Jangan lupa catat gajinya, terus sisihin buat target.', href: '#target' });
  return out;
}

// ---------- Beranda ----------
// kartu utama Beranda: angka aman jajan + meteran jatah hari ini + perjalanan hari ke gajian + 2 chip kaca
function heroCard(J, over, bigAmt) {
  const p = J.p, T = today(), lbl = over ? (p.left > 1 ? `Mulai besok, aman ${isFam() ? 'belanja' : 'jajan'} per hari` : `Sisa sampai ${gjWord()} besok`) : heroLabel();
  const st = over ? ['Lewat jatah', 'lw'] : J.pct <= .3 ? ['Mepet', 'mp'] : ['Aman', 'ok'];
  // meteran jatah hari ini: yang kepake di kiri (redup), sisanya terang
  const used = J.daily ? Math.min(1, J.spentToday / J.daily) : 0;
  const meter = over
    ? `<div class="jt-meter" role="img" aria-label="Kepake ${rp(J.spentToday)}, lewat ${rp(-J.left)} dari jatah ${rp(J.daily)}"><i class="jm-w" style="flex:1"></i></div>`
      + `<div class="jt-ml"><span>Kepake <b class="num">${rp(J.spentToday)}</b></span><span>jatah <b class="num">${rp(J.daily)}</b></span></div>`
    : `<div class="jt-meter" role="img" aria-label="Kepake ${rp(J.spentToday)} dari jatah ${rp(J.daily)}, sisa ${Math.round(J.pct * 100)} persen">${used > 0 ? `<i class="jm-u" style="flex:${used}"></i>` : ''}<i class="jm-s" style="flex:${Math.max(0, 1 - used)}"></i></div>`
      + `<div class="jt-ml"><span>Kepake <b class="num">${rp(J.spentToday)}</b></span><span><b class="num">${Math.round(J.pct * 100)}%</b> sisa dari <b class="num">${rp(J.daily)}</b></span></div>`;
  // perjalanan ke gajian: satu batang per hari di periode ini
  const days = []; for (let d = new Date(p.start); d < p.next; d = addD(d, 1)) { const t = +d === +T, past = d < T, v = past || t ? spentBy(d, addD(d, 1)) : 0; days.push({ d: new Date(d), t, past, lw: (past && v > J.daily) || (t && over) }); }
  const nA = days.filter((x) => x.past && !x.lw).length, nL = days.filter((x) => x.past && x.lw).length;
  const bars = days.map((x) => `<i class="${x.t ? 'jd-t' : x.past ? (x.lw ? 'jd-l' : 'jd-a') : 'jd-f'}${x.t && over ? ' jd-l' : ''}" title="${dm(x.d)}${x.t ? ' (hari ini)' : x.past ? (x.lw ? ': lewat jatah' : ': aman') : ''}"></i>`).join('');
  const trip = `<div class="jt-trip"><div class="jt-th"><span>${ic(isVar() ? 'calendar-days' : 'banknote', 15, 2.2)}Menuju ${gjWord()}</span><b>${p.left === 1 ? 'besok' : p.left + ' hari lagi'}</b></div>`
    + `<div class="jt-days" style="grid-template-columns:repeat(${days.length},minmax(0,1fr))" role="img" aria-label="Hari ke-${p.day} dari ${p.len}: ${nA} hari aman, ${nL} hari lewat jatah">${bars}</div>`
    + `<div class="jt-tf"><span>${dm(p.start)}</span><span>${nA} aman${nL ? ` · ${nL} lewat` : ''}</span><span>${dm(p.next)}</span></div></div>`;
  const chip = (i, l, v) => `<div class="jt-chip"><span class="jt-ci">${ic(i, 15, 2.2)}</span><span><small>${l}</small><b class="num">${v}</b></span></div>`;
  // gelombang + garis cahaya ditaruh di bagian bawah, jadi lewat di belakang panel kaca (kebiasin) dan nggak nabrak angka
  const lite = 'M-10 228 C 70 178 150 262 240 214 S 360 150 410 178';
  const wave = `<svg class="jt-wave" viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 196 C 90 160 170 246 262 200 S 372 140 400 152 L400 320 L0 320Z"/><path class="w2" d="M0 262 C 120 228 210 300 310 262 S 390 236 400 244 L400 320 L0 320Z"/>`
    + `<path d="${lite}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="10" vector-effect="non-scaling-stroke"/><path d="${lite}" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="M220 -10 C 280 40 330 30 410 6" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>`;
  return `<section class="hero c5 jt">${wave}${scn('jajan', { at: 'tr', st: st[1] === 'ok' ? 'ok' : st[1] === 'mp' ? 'mp' : 'lw', cls: 'only-l', css: `--n:${bigAmt.length}` })}${scn('jajan', { cls: 'only-s' })}`
    + `<div class="jt-h"><span class="jt-lb"><span class="jt-ci">${ic(isFam() ? 'shopping-basket' : 'wallet', 15, 2.2)}</span>${lbl}</span><span class="jt-hr"><span class="jt-st ${st[1]}"><i></i>${st[0]}</span><a href="#ngitung" class="jt-ib only-l" aria-label="Gimana ngitungnya?" title="Gimana ngitungnya?">${ic('info', 16, 2.2)}</a></span></div>`
    + `<div><p class="jt-big num" data-roll="jatah" style="--n:${bigAmt.length}">${bigAmt}</p><p class="jt-sb">${over ? `Hari ini lewat ${rb(-J.left)}. Nggak apa-apa, sisanya dibagi rata lagi sampai ${gjWord()}.` : heroSub(J, true)}</p></div>`
    + `<div class="jt-m">${meter}</div>${trip}`
    + `<div class="jt-chips">${chip('hand-coins', 'Bisa dipakai', rb(J.free))}${chip('lock', 'Dikunci', rb(J.locked))}</div>`
    + `<a href="#ngitung" class="jt-how only-s">${ic('info', 15, 2.2)}Gimana ngitungnya?</a></section>`;
}
PAGES.beranda = () => {
  const J = jatah(), p = J.p, T = new Date(), over = J.left < 0;
  const heroAmt = rp(Math.abs(J.left)).length > 11 ? rb(Math.abs(J.left)) : rp(Math.abs(J.left));
  const st = (l, v) => `<div style="min-width:0"><p style="font-size:13px;line-height:17px;color:var(--on-hero-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l}</p><b class="num" style="display:block;font-size:clamp(14px,4.2vw,17px);line-height:1.25;overflow-wrap:anywhere">${v}</b></div>`;
  // isi hero nyesuaiin profil (heroLabel, heroSub, gjWord ada di pages6.js), strukturnya tetap
  // lewat jatah: nggak ada merah yang marah (prinsip IA no. 6), hero langsung kasih jatah per hari sampai gajian (alur 3)
  const nextD = over ? Math.floor(Math.max(0, J.free - J.spentToday) / Math.max(1, p.left - 1) / 500) * 500 : 0;
  const bigAmt = over ? (rp(nextD).length > 11 ? rb(nextD) : rp(nextD)) : heroAmt;
  const hero = heroCard(J, over, bigAmt);
  const ser = dailySeries(20), od = overDays(ser, J.daily);
  const leg = keys([['linear-gradient(var(--dn-2),var(--dn-1));border-radius:50%', 'Aman'], ['linear-gradient(var(--lw-2),var(--critical));border-radius:50%', 'Lewat jatah'], ['dot', `Jatah harian ${rb(J.daily)}`]], 'flex-wrap:nowrap;justify-content:space-between;white-space:nowrap');
  // tiap kartu dibikin lewat fungsi (c = lebar kolom), urutannya diatur berandaLayout() di pages6.js
  const chart = (c) => card(ct('20 hari terakhir', more('Laporan lengkap', '#laporan')) + `<div class="only-l fit">${daybars(ser, J.daily, 600, 210, 11)}</div><div class="only-s fit">${daybars(ser, J.daily, 326, 214, 11)}</div>` + leg
    + `<p class="cap">${od.safe} hari aman, ${od.n} hari lewat.${od.top.length ? ` Lewatnya paling sering hari ${od.top.join(' sama ')}.` : ''}</p>`, c);
  const due = billsDue(p);
  const kwList = (n = 3) => (due.length ? lst(due.slice(0, n).map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 36), esc(b.name), diffD(b.next, today()) <= 1 ? `<span style="color:var(--warning);font-weight:600">${relDay(b.next)}</span>` : relDay(b.next), `<span class="v num">${rp(b.amt)}</span>`)).join(''))
      + `<div class="between" style="border-top:1px solid var(--separator);padding-top:12px;flex-wrap:wrap;gap:6px 12px"><span class="cap" style="min-width:0">Total sampai ${dm(addD(p.next, -1))}</span><span class="row" style="gap:8px;margin-left:auto;white-space:nowrap;flex:none"><b class="num">${rp(J.locked)}</b>${badge('Dikunci', 'ok', 'lock')}</span></div>`
    : `<div style="display:grid;justify-items:center;text-align:center;gap:6px;padding:6px 0 2px"><svg width="132" height="112" viewBox="0 0 132 112" aria-hidden="true"><circle cx="66" cy="60" r="48" fill="var(--brand-tint)"/><path d="M92 98q20-2 15-24" fill="none" style="stroke:var(--hero-hi)" stroke-width="7" stroke-linecap="round"/><ellipse cx="66" cy="93" rx="29" ry="17" style="fill:var(--hero-hi)"/><ellipse cx="66" cy="96" rx="14" ry="10" fill="#fff" opacity=".9"/><path d="M38 46L42 16L63 33Z" style="fill:var(--hero);stroke:var(--hero)" stroke-width="4" stroke-linejoin="round"/><path d="M94 46L90 16L69 33Z" style="fill:var(--hero);stroke:var(--hero)" stroke-width="4" stroke-linejoin="round"/><path d="M44 38L46 25L55 33Z" fill="#ee7fac"/><path d="M88 38L86 25L77 33Z" fill="#ee7fac"/><ellipse cx="66" cy="54" rx="31" ry="26" style="fill:var(--hero-hi)"/><path d="M58 30q8 6 16 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="66" cy="65" rx="14" ry="10" fill="#fff"/><path d="M49 53q5.5-7 11 0M72 53q5.5-7 11 0" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M62.5 60h7l-3.5 4z" fill="#ee7fac" stroke="#ee7fac" stroke-width="1.5" stroke-linejoin="round"/><path d="M59 66q3.5 4.5 7 0q3.5 4.5 7 0" fill="none" stroke="#1f1f24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="63" r="4.5" fill="#ee7fac" opacity=".75"/><circle cx="87" cy="63" r="4.5" fill="#ee7fac" opacity=".75"/><path d="M36 60l-12-3M36 65l-12 2M96 60l12-3M96 65l12 2" style="stroke:var(--hero-hi)" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><ellipse cx="54" cy="104" rx="7" ry="4.5" fill="#fff"/><ellipse cx="78" cy="104" rx="7" ry="4.5" fill="#fff"/><g transform="rotate(-12 102 84)"><circle cx="102" cy="84" r="12" fill="#f6ddd2" stroke="#d9a993" stroke-width="2"/><text x="102" y="88" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#7a4a37">Rp</text></g><path d="M112 14c.6 5 2.9 7.4 8 8-5.1.6-7.4 2.9-8 8-.6-5.1-2.9-7.4-8-8 5.1-.6 7.4-3 8-8z" fill="var(--brand)"/><path d="M20 34c.4 3.4 2 5 5.4 5.4-3.4.4-5 2-5.4 5.4-.4-3.4-2-5-5.4-5.4 3.4-.4 5-2 5.4-5.4z" fill="#f47230"/><circle cx="24" cy="84" r="3" fill="var(--brand)" opacity=".5"/></svg><b style="font-size:16px">Bebas tagihan sampai ${gjWord()}</b><p class="cap" style="max-width:240px">Nggak ada kewajiban lagi sebelum ${dm(p.next)}. Lega, jatahmu aman.</p></div>`);
  // nanggung ortu: kiriman ortu tetap keliatan walau udah dikirim
  const kirim = prof().pusing === 'ortu' ? S.bills.filter((b) => b.kind === 'kirim' && !b.done && !due.includes(b)) : [];
  const kw = (c) => card(scn('struk', { tone: 'terang', band: 1 }) + ct(isVar() ? 'Kewajiban bulan ini' : 'Kewajiban sebelum gajian', more('Semua', '#kewajiban')) + kwList()
    + (kirim.length ? `<p class="sec-t" style="padding:2px 0 0">Kiriman ortu</p>${lst(kirim.map((b) => krow(b)).join(''))}` : '') + bebasRow(), `${c} has-scn scn-band`);
  const nextB = S.bills.filter((b) => !b.done && b.next && !due.includes(b) && new Date(b.next) >= p.next).sort((a, b) => a.next.localeCompare(b.next)).slice(0, Math.max(0, 4 - due.length));
  const kwNext = nextB.length ? `<div class="only-l" style="display:grid;gap:4px"><p class="sec-t" style="padding:4px 0 0">Abis ${gjWord()}</p>${lst(nextB.map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 32), esc(b.name), relDay(b.next), `<span class="v num">${rp(b.amt)}</span>`)).join(''))}</div>` : '';
  const kwb = (c) => card(ct('Kewajiban dekat', more('Semua', '#kewajiban')) + `<div class="p6-kwb"><div style="display:grid;gap:12px;align-content:start;min-width:0">${kwList(4)}${kwNext}</div>${bebasPanel()}</div>`, c);
  const T0 = today(), todays = txIn(T0, addD(T0, 1)), yest = txIn(addD(T0, -1), T0);
  const sumT = todays.filter(isSpend).reduce((a, x) => a + x.a, 0);
  const hari = (c) => card(ct('Hari ini', sumT ? `<span class="cap num out" style="font-weight:600">-${rp(sumT)}</span>` : '')
    + (todays.length ? lst(todays.slice(0, 4).map((x) => txRow(x)).join('')) : `<button type="button" class="empty" data-act="catat">${ic('pencil-line', 18, 2)}Belum ada catatan hari ini. Ketik aja, misal <b>kopi 25rb gopay</b></button>`)
    + (yest.length ? '<p class="sec-t" style="padding:2px 0 0">Kemarin</p>' + lst(yest.slice(0, 2).map((x) => txRow(x)).join('')) : '')
    + more('Semua transaksi', '#transaksi'), c);
  const wlk = lockedIds('dompet');
  // judul + total di kiri, tombol pindahin saldo di pojok kanan atas
  const dom = (c) => card(scn('koin', { tone: 'terang', band: 1, d: 'i-dompet', dp: 'bl', dw: 50 }) + `<div class="ct" style="align-items:center;flex-wrap:wrap;gap:8px"><div style="display:grid;gap:2px;min-width:0"><h2>Dompet</h2><b class="num" style="font-size:20px;line-height:26px;font-weight:700">${rp(totalBal())}</b></div>`
    + `<a class="btn s sm" href="#pindah" style="flex:none;white-space:nowrap">${ic('arrow-left-right', 16, 2)}Pindahin saldo</a></div>`
    + lst(S.wallets.map((w) => lia(`#dompet-${w.id}`, wlogo(w.id, 36), esc(w.name), wlk.has(w.id) ? lockNote('Baca-saja') : esc(w.sub || WTYPE[w.type] || ''), `<span class="v num wv">${rp(w.bal)}</span>`)).join('')), `${c} has-scn scn-band`);
  const bg = budgetGroups();
  let bud = '';
  for (const g of ['pokok', 'gaya', 'keluarga']) {
    const x = bg.g[g]; if (!x) continue; const [name] = GROUP[g]; const left = x.cap - x.used;
    bud += `<div style="display:grid;gap:8px"><div class="between" style="flex-wrap:wrap;gap:2px 12px"><b style="font-size:15px;white-space:nowrap">${name}</b><span class="cap num" style="white-space:nowrap;margin-left:auto">${left >= 0 ? `<b style="color:var(--ink)">${rb(left)}</b> lagi dari ${rb(x.cap)}` : `<b class="lewat">lewat ${rb(-left)}</b> dari ${rb(x.cap)}`}</span></div>${pbar(x.used / x.cap, x.used / x.cap >= .9 ? 'mepet' : '')}</div>`;
  }
  const ov = bg.over[0], sp = bg.spare.find(([c]) => !ov || c !== ov[0]);
  const warn = ov && sp ? `<div class="row" style="gap:8px 10px;padding:10px 12px;border-radius:14px;background:var(--warning-tint);flex-wrap:wrap">${ic('triangle-alert', 18, 2, ' style="color:var(--warning);flex:none"')}<p style="font-size:14px;line-height:19px;flex:1 1 170px;min-width:0"><b>${CAT[ov[0]][0].split(' ')[0]} lewat ${rb(ov[1] - ov[2])}.</b> Ambil dari ${CAT[sp[0]][0].toLowerCase()}?</p><button type="button" class="btn s sm" style="background:var(--surface);margin-left:auto;flex:none" data-act="geserGo" data-from="${sp[0]}" data-to="${ov[0]}" data-a="${Math.ceil((ov[1] - ov[2]) / 5000) * 5000}">Geser</button></div>` : '';
  const budget = (c) => card(ct('Budget periode ini', more('Atur budget', '#budget')) + warn + bud, c);
  const tlk = lockedIds('target');
  const tg = S.targets.map((t) => { const P = targetPlan(t); return `<a href="#target-${t.id}" style="display:grid;gap:8px"><div class="row" style="gap:4px 10px;flex-wrap:wrap">${itile(t.icon, t.color, 28)}<b style="flex:1 1 150px;min-width:0;font-size:15px">${esc(t.name)}${tlk.has(t.id) ? ' ' + ic('lock', 13, 2.4, ' style="color:var(--ink-3);vertical-align:-1px" aria-label="Baca-saja"') : ''}</b><span class="cap num" style="margin-left:auto"><b style="color:var(--ink)">${rb(t.saved)}</b> dari ${rb(t.price)} · ${my(t.due)}</span></div>${pbar(P.p, t.color, t.saved ? P.frac : null)}</a>`; }).join('');
  const target = (c) => card(scn('sasaran', { tone: 'terang', band: 1, d: 'i-piala', dp: 'bl', dw: 50 }) + ct('Target', more('Semua target', '#target')) + (tg || `<p class="cap">Belum ada target. <a class="brand" href="#target-baru" style="font-weight:600">Bikin satu</a></p>`)
    + `<p class="cap row" style="gap:6px">${ic('info', 14, 2)}Garis kecil = posisi seharusnya hari ini.</p>`, `${c} has-scn scn-band`);
  const wkD = Array.from({ length: 7 }, (_, i) => addD(T0, i - 6));
  const wkC = wkD.map((d) => spentBy(d, addD(d, 1))), wkP = wkD.map((d) => spentBy(addD(d, -7), addD(d, -6)));
  const sC = wkC.reduce((a, v) => a + v, 0), sP = wkP.reduce((a, v) => a + v, 0), dW = sC - sP;
  const week = (c) => card(ct('7 hari terakhir', sP ? badge(`${dW > 0 ? 'Naik' : 'Turun'} ${rb(Math.abs(dW))}`, dW > 0 ? 'w' : 'ok', dW > 0 ? 'trending-up' : 'trending-down') : '')
    + `<div><p class="num" style="font-weight:700;font-size:28px;line-height:32px;letter-spacing:-.02em">${rp(sC)}</p><p class="cap">Minggu lalu di hari yang sama ${rp(sP)}</p></div>`
    + (c === 'c5' ? `<div class="fit only-l">${weekBars(wkC, wkP, wkD.map((d) => HR[d.getDay()]), J.daily, 420, 170)}</div><div class="fit only-s">${weekBars(wkC, wkP, wkD.map((d) => HR[d.getDay()]), J.daily)}</div>` : `<div class="fit">${weekBars(wkC, wkP, wkD.map((d) => HR[d.getDay()]), J.daily)}</div>`)
    + keys([['linear-gradient(var(--dn-2),var(--dn-1))', 'Minggu ini'], ['color-mix(in srgb,var(--chart-muted) 55%,transparent)', 'Minggu lalu']]), `${c} wk-c`);
  const csB = {}; txIn(p.start, p.next).filter(isSpend).forEach((x) => { csB[x.cat] = (csB[x.cat] || 0) + x.a; });
  const topB = Object.entries(csB).sort((a, b) => b[1] - a[1]).slice(0, 8), totCs = Object.values(csB).reduce((a, v) => a + v, 0);
  const cats = (c) => card(ct('Paling banyak kepake', more('Laporan', '#laporan'))
    + (topB.length ? `<div class="p6-fl" style="display:grid;gap:14px;align-content:space-between">${topB.map(([c, v], i) => { const h = hbar(tile(c, 32), esc(CAT[c][0]), v, topB[0][1], CAT[c][2], `${rb(v)} · ${Math.round(v / totCs * 100)}%`); return i < 5 ? h : `<div class="only-l">${h}</div>`; }).join('')}</div>` : '<p class="cap">Belum ada pengeluaran periode ini.</p>')
    + `<p class="cap">Periode ${p.name}, di luar kewajiban.</p>`, `${c} p6-fillc`, 'grid-template-rows:auto 1fr auto');
  const allP = txIn(p.start, p.next), incP = allP.filter(isIncome).reduce((a, x) => a + x.a, 0), outP = allP.filter((x) => x.k === 'out').reduce((a, x) => a + x.a, 0);
  const mx = Math.max(incP, outP, J.reserved, 1), avgD = Math.round(totCs / Math.max(1, p.day)), projD = avgD * p.len;
  const kewP = allP.filter((x) => x.k === 'out' && x.bill).reduce((a, x) => a + x.a, 0), sisaP = incP - outP - J.reserved;
  const flow = (c) => card(ct('Periode ini', `<span class="cap">Hari ke-${p.day} dari ${p.len}</span>`)
    + `<div style="display:grid;gap:12px;align-content:space-between">${[['trending-up', 'Masuk', incP], ['lock', 'Kewajiban', kewP], ['shopping-bag', 'Jajan & kebutuhan', totCs], ['piggy-bank', 'Disisihin', J.reserved], ['wallet', sisaP < 0 ? 'Minus' : 'Sisa', Math.abs(sisaP)]].map(([i, t, v]) => hbar(itile(i, 'var(--brand-mark)', 32), t, v, Math.max(incP, 1), '', rb(v))).join('')}</div>`
    + `<div class="fl-st">${[['Jajan per hari', `<b class="num${avgD > J.daily ? ' warn' : ''}">${rb(avgD)}</b>`], ['Perkiraan total', `<b class="num">${rb(projD)}</b>`], ['Udah kepake', `<b class="num${outP > incP ? ' warn' : ''}">${incP ? Math.round(outP / incP * 100) : 0}%</b>`], ['Dicatat', `<b class="num">${allP.length} kali</b>`]].map(([t, v]) => `<div><span class="cap">${t}</span>${v}</div>`).join('')}</div>`, `${c} fl-c`);
  return head(`Hai, ${esc(S.user.name)}`, `${HARI[T.getDay()]}, ${dm(T)} · ${gjLeft(p)}`, btn('Catat', 'p sm', { icon: 'plus', is: 16, act: 'catat' }))
    + (typeof tutupInvite === 'function' ? tutupInvite() : '') // fase 1b (pages7.js): ajakan Tutup periode + baris kartu baru abis baris pertama
    + berandaLayout({ hero, chart, kw, kwb, hari, dom, week, cats, flow, budget, target, extra: typeof berandaExtra === 'function' ? berandaExtra() : '' });
};
ACT.geserGo = (el) => { go('budget'); setTimeout(() => { UI['g.from'] = el.dataset.from; UI['g.to'] = el.dataset.to; UI['g.a'] = el.dataset.a; rerender(); document.getElementById('geser')?.scrollIntoView({ block: 'start' }); }, 0); };

// ---------- Gimana ngitungnya ----------
PAGES.ngitung = () => {
  const J = jatah(), p = J.p;
  const row = (i, c, t, s, v, cls = '') => `<div class="li" style="padding:10px 0;min-height:0">${itile(i, c, 36)}<div class="m"><b style="font-size:15px;font-weight:600;white-space:normal">${t}</b>${s ? `<span style="white-space:normal">${s}</span>` : ''}</div><span class="v num ${cls}">${v}</span></div>`;
  const days = Array.from({ length: p.left }, (_, k) => `<i title="${dm(addD(today(), k))}" style="flex:1;height:${k === 0 ? 34 : 26}px;border-radius:5px;background:${k === 0 ? 'var(--brand-bar,var(--brand-mark))' : 'color-mix(in srgb,var(--brand-mark) 22%,var(--surface))'}"></i>`).join('');
  const steps = card(lst(row('wallet', '#0B8A80', 'Uangmu di semua dompet', `${S.wallets.length} dompet`, rp(J.total))
    + row('rotate-ccw', '#6B7280', 'Ditambah yang kepake hari ini', 'Biar jatah hari ini nggak berubah tiap kamu jajan', '+' + rp(J.spentToday))
    + row('lock', '#257de0', `Dikurangin kewajiban ${gjUntil()}`, `${billsDue(p).length} tagihan sampai ${dm(addD(p.next, -1))}`, '-' + rp(J.locked), 'out')
    + row('piggy-bank', '#D9447E', 'Dikurangin yang disisihin buat target', 'Udah kamu pisahin bulan ini', '-' + rp(J.reserved), 'out')
    + (J.fun > 0 ? row('party-popper', '#0F766E', 'Dikurangin uang bebas dari uang nyasar', 'Udah kamu pisahin, nggak ganggu jatah harian', '-' + rp(J.fun), 'out') : ''))
    + `<div class="between" style="border-top:2px solid var(--ink);padding-top:12px"><b>Bisa dipakai sampai ${gjWord()}</b><b class="num" style="font-size:20px">${rp(J.free)}</b></div>`, 'c7');
  const per = card(`<p class="sub">Dibagi ${p.left} hari sampai ${gjWord()} (hari ini ikut diitung)</p><div style="display:flex;gap:4px;align-items:flex-end">${days}</div>`
    + `<div class="between"><span class="cap">${dm(today())}</span><span class="cap">${dm(addD(p.next, -1))}</span></div>`
    + `<div class="between" style="border-top:1px solid var(--separator);padding-top:12px"><b>Jatah per hari</b><b class="num" style="font-size:20px">${rp(J.daily)}</b></div>`
    + `<div class="between"><span>Udah kepake hari ini</span><b class="num out">-${rp(J.spentToday)}</b></div>`
    + `<div class="between" style="padding:12px 14px;border-radius:14px;background:var(--brand-tint)"><b>Aman jajan hari ini</b><b class="num brand" style="font-size:22px">${rp(J.left)}</b></div>`
    + `<p class="cap">Hari ini hemat, besok jatahnya naik dikit. Boros, besok turun dikit.</p>`, 'c5');
  return head('Gimana jatahmu dihitung', 'Rumusnya simpel, angkanya ngikutin catatanmu', '', ['Beranda', '#beranda']) + `<div class="g12">${steps}${per}</div>`;
};

// ---------- Transaksi ----------
function txFilter() {
  const p = period(addD(today(), -31 * +val('t.per', 0)));
  const q = val('t.q').toLowerCase().trim(), c = val('t.cat'), w = val('t.w'), k = val('t.k'), tg = val('t.tag');
  // filter #tag: semua tanggal (acara ditentuin tag-nya), termasuk baris rincian
  return { p, list: (tg ? S.tx : txIn(p.start, p.next)).filter((x) => (!tg || tagOf(x.tag) === tg || (Array.isArray(x.split) && x.split.some((l) => tagOf(l.tag) === tg))) && (!c || x.cat === c) && (!w || x.w === w || x.to === w) && (!k || x.k === k)
    && (!q || x.n.toLowerCase().includes(q) || String(x.a).includes(q.replace(/\D/g, '') || '¤') || (CAT[x.cat]?.[0] || '').toLowerCase().includes(q))) };
}
function txTable() {
  const { list } = txFilter(); const n = +val('t.n', 30);
  if (!list.length) { const cari = ['t.q', 't.cat', 't.w', 't.k', 't.tag'].some((k) => val(k)) || +val('t.per', 0);
    return `<div class="card kosong">${illu(cari ? 'kosong-pencarian' : 'kosong-transaksi', 200)}<p class="h3">${cari ? 'Nggak ketemu' : 'Belum ada catatan'}</p><p class="cap">${cari ? 'Coba kata lain, atau ganti filternya.' : 'Catat jajan pertamamu di periode ini.'}</p>${cari ? '' : btn('Catat', 'p sm', { icon: 'plus', is: 16, act: 'catat' })}</div>`; }
  const trs = list.slice(0, n).map((x) => { const w = W(x.w), t = W(x.to);
    return `<tr data-act="open" data-href="#transaksi-${x.id}" tabindex="0"><td class="hide-s"><b style="font-weight:600">${dm(x.t)}</b><br><span class="cap">${hm(x.t)}</span></td><td><div class="cell">${txLead(x, 28)}<span class="p8-nm"><a href="#transaksi-${x.id}" style="font-weight:600">${esc(x.n)}</a><span class="cap only-s">${dm(x.t)} · ${hm(x.t)}</span>${typeof txChips === 'function' ? txChips(x) : ''}</span></div></td>`
      + `<td class="hide-s"><span class="row" style="gap:8px"><span class="dot" style="--c:${CAT[x.cat]?.[2] || '#999'}"></span>${esc(CAT[x.cat]?.[0] || '')}</span></td>`
      + `<td class="hide-s"><div class="cell">${!x.w && x.by ? ic('hand-coins', 20, 2, ' style="color:var(--ink-2)"') : wlogo(x.w, 24, 7)}${esc(w ? w.name : x.by && !x.w ? 'Dibayarin ' + x.by : '?')}${x.k === 'move' ? ' ke ' + esc(t ? t.name : x.by || '?') : ''}</div></td><td class="r"><b class="num ${amtCls(x)}">${amtTxt(x)}</b></td></tr>`; }).join('');
  return `<div style="overflow-x:auto;border-radius:20px"><table class="tbl tx-tbl"><thead><tr><th scope="col" class="hide-s" style="width:13%">Tanggal</th><th scope="col" style="width:31%">Catatan</th><th scope="col" class="hide-s" style="width:22%">Kategori</th><th scope="col" class="hide-s" style="width:18%">Dompet</th><th scope="col" class="r" style="width:16%">Jumlah</th></tr></thead><tbody>${trs}</tbody></table></div>`
    + `<div class="between"><span class="cap">Nampilin ${Math.min(n, list.length)} dari ${list.length} transaksi</span>${list.length > n ? `<button type="button" class="btn s sm" data-act="setr" data-k="t.n" data-v="${n + 30}">Muat lagi</button>` : ''}</div>`;
}
function txStats() {
  const { p, list } = txFilter.call(null);
  const all = txIn(p.start, p.next);
  const inn = all.filter((x) => x.k === 'in').reduce((a, x) => a + x.a, 0), out = all.filter((x) => x.k === 'out').reduce((a, x) => a + x.a, 0);
  const bills = all.filter((x) => x.k === 'out' && x.bill).reduce((a, x) => a + x.a, 0);
  const days = Math.max(1, Math.min(p.len, diffD(today(), p.start) + 1));
  const avg = Math.round(all.filter(isSpend).reduce((a, x) => a + x.a, 0) / days / 500) * 500, J = jatah();
  return card(stat('Uang masuk', rp(inn), all.find((x) => x.cat === 'gaji') ? `Gaji ${dm(all.find((x) => x.cat === 'gaji').t)}` : 'Belum ada gaji kecatat', 'in'), 'c4 kpi-s')
    + card(stat('Uang keluar', rp(out), `Termasuk kewajiban ${rp(bills)}`, 'out'), 'c4 kpi-s')
    + card(stat('Rata-rata jajan sehari', rp(avg), avg <= J.daily ? `Jatahmu ${rp(J.daily)}. Masih di bawah.` : `Jatahmu ${rp(J.daily)}. Agak di atas.`), 'c4 kpi-s');
}
PAGES.transaksi = () => {
  const p = period(), pp = period(addD(p.start, -1));
  const wsel = (k, opts, cur, l) => `<label class="pill fpill">${esc((opts.find(([v]) => String(v) === String(cur)) || opts[0])[1])}${ic('chevron-down', 14, 2.2)}${selectBox(k, opts, cur, l, 'setr')}</label>`;
  const filters = `<div class="row tx-f" style="gap:8px;flex-wrap:wrap"><label class="srch" style="flex:1 1 240px;max-width:380px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--separator)">${ic('search', 17, 2)}<input class="fi" data-in="t.q" value="${esc(val('t.q'))}" placeholder="Cari catatan atau nominal" aria-label="Cari transaksi" style="font-size:15px"></label>`
    + wsel('t.per', [['0', `Periode ${p.name}`], ['1', `Periode ${pp.name}`]], val('t.per', '0'), 'Periode')
    + wsel('t.cat', [['', 'Semua kategori'], ...[...OUT_CATS, ...IN_CATS, 'move'].map((c) => [c, CAT[c][0]])], val('t.cat'), 'Kategori')
    + wsel('t.w', [['', 'Semua dompet'], ...S.wallets.map((w) => [w.id, w.name])], val('t.w'), 'Dompet')
    + wsel('t.k', [['', 'Keluar & masuk'], ['out', 'Uang keluar'], ['in', 'Uang masuk'], ['move', 'Pindah saldo']], val('t.k'), 'Jenis') + '</div>';
  const P = txFilter().p;
  return head('Transaksi', `Periode ${P.name} · ${dm(P.start)} sampai ${dm(addD(P.next, -1))}`, btn('Salin ke Excel', 's sm', { icon: 'clipboard-copy', is: 16, act: 'export' }) + btn('Catat', 'p sm', { icon: 'plus', is: 16, act: 'catat' }))
    + (typeof txTabs === 'function' ? txTabs('semua') : '') // tab Semua | Rutin + filter #tag (pages8.js)
    + `<div class="g12">${txStats()}</div>` + filters + (typeof txTagChips === 'function' ? txTagChips() : '') + live('txt', txTable, 'div', ' style="display:grid;gap:14px"');
};
ACT.open = (el, e) => { if (e.target.closest('a')) return; location.hash = el.dataset.href; };
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.act === 'open') location.hash = e.target.dataset.href; });
ACT.export = async () => {
  const rows = [['Tanggal', 'Jam', 'Jenis', 'Kategori', 'Catatan', 'Dompet', 'Ke dompet', 'Nominal']].concat(S.tx.map((x) => [new Date(x.t).toLocaleDateString('id-ID'), hm(x.t), { out: 'Keluar', in: 'Masuk', move: 'Pindah' }[x.k], CAT[x.cat]?.[0] || '', x.n, W(x.w)?.name || '', W(x.to)?.name || '', x.a]));
  const tsv = rows.map((r) => r.map((v) => String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
  try { await navigator.clipboard.writeText(tsv); toast(`${S.tx.length} transaksi kesalin. Tinggal tempel di Excel atau Google Sheets`, null, 'clipboard-check'); }
  catch (e) { toast('Browser nggak ngizinin nyalin otomatis. Coba buka langsung di browser', null, 'circle-alert'); }
};

// ---------- detail transaksi ----------
PAGES.txdetail = (id) => {
  const x = S.tx.find((t) => t.id === id);
  if (!x) return head('Transaksinya udah nggak ada', '', '', ['Transaksi', '#transaksi']);
  const big = `<p class="num ${amtCls(x)}" style="font-weight:700;font-size:40px;line-height:46px;letter-spacing:-.03em">${amtTxt(x)}</p>`;
  const bill = x.bill && S.bills.find((b) => b.id === x.bill);
  if (UI['e.a'] == null) UI['e.a'] = String(x.a); // diisi sebelum moneyIn dirender, biar nominalnya nggak kebaca 0
  const edit = x.bill ? `<p class="cap row" style="gap:8px">${ic('info', 16, 2)}Ini bayar kewajiban. Salah? Hapus aja, statusnya balik jadi belum dibayar.</p>`
    : `<div class="g2" style="gap:14px">${fld('Catatan', textIn('e.n', 'Catatan', 'Catatan', { def: x.n }))}${fld('Nominal', moneyIn('e.a', '0', false, 'Nominal'))}`
      + (x.k === 'move' ? fld('Dari', `<label class="inp fsel-w">${selectBox('e.w', S.wallets.map((w) => [w.id, w.name]), val('e.w', x.w), 'Dari dompet')}</label>`) + fld('Ke', `<label class="inp fsel-w">${selectBox('e.to', S.wallets.map((w) => [w.id, w.name]), val('e.to', x.to), 'Ke dompet')}</label>`)
        : fld('Kategori', `<label class="inp fsel-w">${selectBox('e.cat', catOpts(x.k), val('e.cat', x.cat), 'Kategori')}</label>`) + fld('Dompet', !x.w && x.by ? `<span class="inp" style="color:var(--ink-2)">${ic('hand-coins', 18, 2)}Dibayarin ${esc(x.by)}</span>` : `<label class="inp fsel-w">${selectBox('e.w', S.wallets.map((w) => [w.id, w.name]), val('e.w', x.w), 'Dompet')}</label>`))
      + `</div>${btn('Simpan perubahan', 'p', { act: 'txSave', data: { id } })}`;
  return head(esc(x.n), `${relDay(x.t)}, ${hm(x.t)}`, '', ['Transaksi', '#transaksi'])
    + `<div class="g12">` + card(`<div class="row" style="gap:14px">${txLead(x, 56)}<div style="flex:1"><p class="h3">${esc(CAT[x.cat]?.[0] || '')}</p><p class="cap">${txSub(x, true)}</p></div></div>${big}`
      + (typeof txExtra === 'function' ? txExtra(x) : '') // rincian pecahan, patungan, dibayarin, cicilan, rutin (pages8.js)
      + (bill ? `<a class="li" href="#kewajiban-${bill.id}" style="padding:0">${billLogo(bill, 36)}<div class="m"><b>${esc(bill.name)}</b><span>Liat kewajibannya</span></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>` : '')
      + `<div style="border-top:1px solid var(--separator);padding-top:14px">${btn('Hapus transaksi', 's', { icon: 'trash-2', is: 18, act: 'txDel', data: { id }, style: 'color:var(--critical)' })}</div>`, 'c5 c-end')
    + card(`<h2 class="h3">Ubah</h2>${edit}`, 'c7') + '</div>';
};
ACT.txSave = (el) => {
  const x = S.tx.find((t) => t.id === el.dataset.id); if (!x) return;
  const a = numIn(val('e.a', x.a)); if (!a) { toast('Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  applyTx(x, -1);
  x.n = val('e.n', x.n).trim() || x.n; x.a = a; x.w = val('e.w', x.w);
  if (x.k === 'move') x.to = val('e.to', x.to); else x.cat = val('e.cat', x.cat);
  applyTx(x, 1); save(); toast('Perubahan kesimpen'); go('transaksi');
};
ACT.txDel = (el) => {
  const x = S.tx.find((t) => t.id === el.dataset.id); if (!x) return; const copy = JSON.parse(JSON.stringify(x));
  const b = x.bill && S.bills.find((b) => b.id === x.bill), bcopy = b && JSON.parse(JSON.stringify(b));
  removeTx(x.id); save(); go('transaksi');
  toast(`${esc(x.n)} dihapus`, () => { S.tx.push(copy); S.tx.sort((a, b) => b.t.localeCompare(a.t)); applyTx(copy, 1); if (bcopy) Object.assign(b, bcopy); });
};

// ---------- Dompet ----------
const wpct = (w) => { const t = typeof p9DompetTotal === 'function' ? p9DompetTotal() : totalBal(); return t && !isCardW(w) ? Math.round(w.bal / t * 100) + '% dari total' : ''; }; // kartu kredit nggak ikut total
function wadd(h, href) {
  return `<a href="${href}" style="min-height:${h}px;padding:24px 20px;border-radius:22px;display:grid;place-items:center;align-content:center;gap:10px;color:var(--ink-2);background:var(--surface);box-shadow:inset 0 0 0 2px var(--separator);border:0">`
    + `<span style="width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--fill);color:var(--ink)">${ic('plus', 22, 2.4)}</span><b style="font-size:15px;color:var(--ink)">Tambah dompet</b><span class="cap row" style="gap:6px">${canAdd('dompet') ? 'Bank, e-wallet, kartu, atau bikin sendiri' : `Paket gratis sampai ${LIMIT.dompet} dompet ${proBadge()}`}</span></a>`;
}
PAGES.dompet = () => {
  const ws = S.wallets.filter((w) => !isCardW(w)), kb = cards().reduce((a, w) => a + Math.max(0, -w.bal), 0); // kartu kredit & paylater punya bagian sendiri (pages9.js)
  const stack = ws.map((w, i) => wcard(w, { h: 196, href: `#dompet-${w.id}`, pct: wpct(w), overlap: i ? 66 : 0, front: i === ws.length - 1 })).join('');
  const grid = `<div><div class="wstack">${stack}</div><div style="margin-top:14px;display:grid;gap:14px">${wadd(110, '#dompet-tambah')}${dompetLockedList()}</div></div>`;
  return head('Dompet', 'Saldo dihitung dari catatanmu', btn('Tambah dompet', 'p sm p9-half', { icon: 'plus', is: 16, href: '#dompet-tambah' }) + (typeof p9AddKartu === 'function' ? p9AddKartu('s sm p9-half') : ''))
    + `<div class="g12">` + card(`<div class="between" style="align-items:flex-end;flex-wrap:wrap"><div><p class="sub">Total di dompet</p><p class="num" style="font-weight:700;font-size:40px;line-height:44px;letter-spacing:-.03em">${rp(ws.reduce((a, w) => a + w.bal, 0))}</p>${kb ? `<p class="cap">Belum dipotong tagihan kartu ${rb(kb)}. Jatahmu udah ngitung itu.</p>` : ''}</div>`
      + `<p class="cap" style="max-width:260px">Beda sama di aplikasi bank? Klik dompetnya, terus sesuaiin saldonya.</p></div>` + grid, 'c7')
    + card(pindahForm(), 'c5 c-end p9-pd', '', 'section') + (typeof p9KartuDompet === 'function' ? p9KartuDompet() : '') + '</div>';
};
// form pindah saldo, dipakai di Dompet sama halaman Pindah
function pside(lbl, key, cur, other) {
  const w = W(cur);
  return `<label style="position:relative;display:grid;gap:8px;padding:12px 14px;border-radius:16px;background:var(--surface-2);cursor:pointer"><span class="lbl" style="margin:0">${lbl}</span>`
    + `<span class="row" style="gap:12px">${wlogo(cur, 40)}<span style="flex:1;display:grid"><b style="font-size:17px">${esc(w ? w.name : 'Pilih')}</b><span style="font-size:15px;font-weight:500">Saldo ${rp(w ? w.bal : 0)}</span></span>${ic('chevron-down', 20, 2, ' style="color:var(--ink-3)"')}</span>`
    + `<select class="cover" data-act="setr" data-k="${key}" aria-label="${lbl} dompet">${S.wallets.filter((x) => x.id !== other).map((x) => `<option value="${x.id}"${x.id === cur ? ' selected' : ''}>${esc(x.name)} · ${rp(x.bal)}</option>`).join('')}</select></label>`;
}
function pindahVals() {
  const from = val('pd.from', (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id);
  const to = val('pd.to', (S.wallets.find((w) => w.id !== from && w.type === 'ewallet') || S.wallets.find((w) => w.id !== from) || {}).id);
  return { from, to, a: numIn(val('pd.a', '')), fee: +val('pd.fee', 0) };
}
function pindahLive() {
  const { from, to, a, fee } = pindahVals(); const f = W(from), t = W(to);
  if (!f || !t) return '';
  const after = (w, nb) => `<div class="row" style="gap:6px 10px;flex-wrap:wrap"><span class="row" style="gap:10px;flex:1 1 120px;min-width:0">${wlogo(w.id, 28)}<b style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(w.name)}</b></span><span class="row" style="gap:6px;margin-left:auto;white-space:nowrap;flex:none"><span class="cap num">${rp(w.bal)}</span>${ic('arrow-right', 14, 2.2, ' style="color:var(--ink-3)"')}<b class="num">${rp(nb)}</b></span></div>`;
  const kurang = a + fee > f.bal;
  return `<div style="display:grid;gap:10px;padding:12px 14px;border-radius:16px;background:var(--surface-2)"><p style="font-weight:600;font-size:15px">Setelah dipindah</p>${after(f, f.bal - a - fee)}${after(t, t.bal + a)}</div>`
    + (kurang ? `<p class="row cap out" style="gap:8px;font-weight:600">${ic('circle-alert', 16, 2)}Saldo ${esc(f.name)} nggak cukup. Kalau saldonya beda, sesuaiin dulu di dompetnya.</p>`
      : `<p class="row cap" style="gap:8px;align-items:flex-start">${ic('info', 16, 2)}<span>${fee ? `Jatah harianmu tetap. Admin ${rp(fee)} kecatat keluar.` : 'Jatah harianmu tetap, uangnya cuma pindah.'}</span></p>`)
    + btn(a ? `Pindahin ${rp(a)}` : 'Pindahin', ROUTE.name === 'pindah' ? 'p' : 's', { act: 'pindah', disabled: !a || kurang }); // di Dompet jadi tombol kedua, tombol utama tetap Tambah dompet
}
function pindahForm() {
  const { from, to, fee } = pindahVals();
  const amts = [[100000, '100rb'], [200000, '200rb'], [500000, '500rb'], [Math.max(0, (W(from)?.bal || 0) - fee), 'Semua']];
  return `<div>${ct('Pindahin saldo')}<p class="cap" style="margin-top:2px">Top up e-wallet, tarik tunai, atau antar rekening.</p></div>`
    + `<div style="position:relative;display:grid;gap:8px">${pside('Dari', 'pd.from', from, to)}${pside('Ke', 'pd.to', to, from)}<button type="button" class="swap" aria-label="Tukar dompet asal dan tujuan" data-act="pdSwap">${ic('arrow-down-up', 18, 2.2)}</button></div>`
    + fld('Berapa?', moneyIn('pd.a', '0', true, 'Nominal pindah') + `<div style="display:flex;flex-wrap:wrap;gap:6px">${amts.map(([v, t]) => `<button type="button" class="pill${+val('pd.a') === v ? ' on' : ''}" data-act="pick" data-k="pd.a" data-v="${v}" data-money="1">${t}</button>`).join('')}</div>`)
    + fld('Ada biaya admin?', `<div style="display:flex;flex-wrap:wrap;gap:6px">${[[0, 'Nggak ada'], [1000, 'Rp1.000'], [2500, 'Rp2.500'], [6500, 'Rp6.500']].map(([v, t]) => `<button type="button" class="pill${+val('pd.fee', 0) === v ? ' on' : ''}" data-act="pick" data-k="pd.fee" data-v="${v}">${t}</button>`).join('')}</div>`)
    + live('pd', pindahLive, 'div', ' style="display:grid;gap:14px"');
}
ACT.pdSwap = () => { const { from, to } = pindahVals(); UI['pd.from'] = to; UI['pd.to'] = from; return 'render'; };
ACT.pindah = () => {
  const { from, to, a, fee } = pindahVals(); if (!a) return;
  const f = W(from), t = W(to);
  const x = addTx({ k: 'move', a, cat: 'move', w: from, to, n: f.type === 'bank' && t.type === 'tunai' ? 'Tarik tunai' : 'Top up ' + t.name, fee: 0 });
  const y = fee ? addTx({ k: 'out', a: fee, cat: 'tagihan', w: from, n: 'Biaya admin' }) : null;
  save(); UI['pd.a'] = '';
  toast(`${rp(a)} pindah dari ${esc(f.name)} ke ${esc(t.name)}`, () => { removeTx(x.id); if (y) removeTx(y.id); });
  return 'render';
};
PAGES.pindah = () => head('Pindahin saldo', 'Top up, tarik tunai, atau antar rekening', '', ['Dompet', '#dompet']) + `<div class="g12"><div class="c6">${card(pindahForm())}</div></div>`;

// ---------- detail dompet ----------
PAGES.dompetDetail = (id) => {
  const w = W(id); if (!w) return head('Dompetnya udah nggak ada', '', '', ['Dompet', '#dompet']);
  if (isCardW(w) && typeof p9KartuDetail === 'function') return p9KartuDetail(w); // kartu kredit & paylater (pages9.js)
  const txs = S.tx.filter((x) => x.w === id || x.to === id).slice(0, 12);
  const nb = numIn(val('dw.bal', '')), diff = UI['dw.bal'] ? nb - w.bal : 0;
  const adj = live('dw', () => { const nb = numIn(val('dw.bal', '')), diff = UI['dw.bal'] ? nb - w.bal : 0;
    return (diff ? `<p class="cap">Selisih <b class="num ${diff > 0 ? 'in' : 'out'}">${diff > 0 ? '+' : '-'}${rp(Math.abs(diff))}</b> bakal dicatat sebagai penyesuaian, biar jatahmu tetep jujur.</p>` : `<p class="cap">Samain sama saldo di aplikasi ${esc(w.name)}. Selisihnya dicatat otomatis.</p>`)
      + btn('Simpan saldo', 'p', { act: 'wAdjust', data: { id }, disabled: !UI['dw.bal'] || !diff }); }, 'div', ' style="display:grid;gap:12px"');
  void nb; void diff;
  return head(esc(w.name), esc(w.sub || WTYPE[w.type] || ''), '', ['Dompet', '#dompet'])
    + `<div class="g12"><div class="c5" style="display:grid;gap:20px">${wcard(w, { h: 214, pct: wpct(w) })}`
    + (lockedIds('dompet').has(id) ? dompetLockedDetail(w) + '</div>' : card(`<h2 class="h3">Sesuaiin saldo</h2>${fld('Saldo sekarang', moneyIn('dw.bal', nf.format(w.bal), true, 'Saldo sekarang'))}${adj}`)
    + card(`<h2 class="h3">Pengaturan</h2>${fld('Nama', textIn('dw.name', w.name, 'Nama dompet', { def: w.name, max: 18 }))}${fld('Keterangan', textIn('dw.sub', 'misal: Gaji masuk ke sini', 'Keterangan', { def: w.sub || '', max: 30 }))}`
      + `<div class="grid2" style="gap:8px">${btn('Simpan', 's', { act: 'wSave', data: { id } })}${btn('Hapus dompet', 's', { act: 'wDel', data: { id }, style: 'color:var(--critical)' })}</div>`) + '</div>')
    + `<div class="c7">${card(ct('Transaksi terakhir', more('Semua', '#transaksi')) + (txs.length ? lst(txs.map((x) => txRow(x, true)).join('')) : '<p class="cap">Belum ada transaksi di dompet ini.</p>')
      + `<a class="btn s sm" href="#pindah" style="justify-self:end">${ic('arrow-left-right', 16, 2)}Pindahin saldo</a>`)}</div></div>`;
};
ACT.wAdjust = (el) => {
  const w = W(el.dataset.id), nb = numIn(val('dw.bal')); const diff = nb - w.bal; if (!diff) return;
  const x = addTx({ k: diff > 0 ? 'in' : 'out', a: Math.abs(diff), cat: diff > 0 ? 'usaha' : 'tagihan', w: w.id, n: 'Penyesuaian saldo', adj: true });
  if (diff < 0) x.cat = 'pribadi';
  save(); UI['dw.bal'] = ''; toast(`Saldo ${esc(w.name)} jadi ${rp(nb)}`, () => removeTx(x.id)); return 'render';
};
ACT.wSave = (el) => { const w = W(el.dataset.id); w.name = (val('dw.name', w.name).trim() || w.name); w.sub = val('dw.sub', w.sub || '').trim(); if (w.custom) w.init = w.name.slice(0, 2).toUpperCase(); save(); toast('Dompet kesimpen'); return 'render'; };
ACT.wDel = (el) => {
  const i = S.wallets.findIndex((w) => w.id === el.dataset.id); if (i < 0) return;
  if (S.wallets.length === 1) { toast('Minimal harus ada satu dompet', null, 'circle-alert'); return; }
  const [w] = S.wallets.splice(i, 1); save(); go('dompet'); toast(`${esc(w.name)} dihapus. Transaksinya tetep ada`, () => S.wallets.splice(i, 0, w));
};

// ---------- tambah dompet ----------
PAGES.dompetTambah = () => {
  const f = val('wt.f', ''), sel = val('wt.sel', '');
  const grid = () => {
    const q = val('wt.q').toLowerCase().trim(), f = val('wt.f', '');
    const list = WBRANDS.filter(([k, n, t]) => (!q || n.toLowerCase().includes(q) || k.includes(q)) && (!f || t === f || (f === 'kartu' && (t === 'kartu' || t === 'tunai'))));
    if (!list.length) return `<div class="card flat" style="background:var(--surface-2);text-align:center;display:grid;gap:8px;padding:20px"><b>"${esc(q)}" belum ada di daftar</b><p class="cap">Santai, bikin kartunya sendiri aja. Namanya, warnanya, bebas.</p><a class="btn p sm" href="#dompet-baru" style="justify-self:center">Bikin kartu sendiri</a></div>`;
    return `<div class="logo-grid">${list.map(([k, n]) => { const has = S.wallets.some((w) => w.brand === k && !w.custom), on = val('wt.sel') === k;
      return `<button type="button" class="lgpick${on ? ' on' : ''}" data-act="wtSel" data-k="${k}" aria-pressed="${on}"><span style="position:relative">${logo(k, 52, 16)}${has ? `<span class="tick">${ic('check', 11, 3.2)}</span>` : ''}</span><span class="tiny" style="color:var(--ink);font-weight:600">${n}</span></button>`; }).join('')}</div>`;
  };
  const right = () => {
    if (!canAdd('dompet')) return dompetLimit(val('wt.sel')); // batas paket Gratis, ada di pages6.js
    const sel = val('wt.sel'); if (!sel) return `<div style="display:grid;gap:10px;justify-items:center;text-align:center;padding:28px 10px">${itile('hand-pointer', '#6B7280', 48)}<b>Pilih dompetnya dulu</b><p class="cap" style="max-width:260px">Yang udah dicentang bisa ditambah lagi, misal dua rekening BCA.</p></div>`;
    const [k, n, t] = WBRANDS.find((b) => b[0] === sel);
    const pv = { id: 'pv', brand: k, name: n, type: t, sub: val('wt.sub', ''), bal: numIn(val('wt.bal', '')) };
    return wcard(pv, { h: 196 }) + fld('Saldonya sekarang berapa?', moneyIn('wt.bal', '0', true, 'Saldo awal')) + fld('Keterangan (boleh kosong)', textIn('wt.sub', 'misal: Buat tabungan', 'Keterangan', { max: 30 }))
      + btn(`Tambah ${n}`, 'p', { act: 'wtAdd' });
  };
  void f; void sel;
  return head('Tambah dompet', 'Bank, e-wallet, kartu, atau tunai', '', ['Dompet', '#dompet'])
    + `<div class="g12"><div class="c7" style="display:grid;gap:20px">` + card(`<label class="srch" style="background:var(--surface-2)">${ic('search', 17, 2)}<input class="fi" data-in="wt.q" value="${esc(val('wt.q'))}" placeholder="Cari bank atau e-wallet" aria-label="Cari dompet" style="font-size:16px"></label>`
      + `<div style="display:flex;gap:6px;flex-wrap:wrap">${[['', 'Semua'], ['bank', 'Bank'], ['ewallet', 'E-wallet'], ['kartu', 'Kartu & tunai']].map(([v, t]) => pill(t, val('wt.f', '') === v, 'setr', { k: 'wt.f', v })).join('')}</div>`
      + `<p class="lbl" style="margin:4px 0 0">Paling banyak dipakai</p>` + live('wtg', grid)
      + `<p class="cap">Nggak ada di daftar? <a class="brand" href="#dompet-baru" style="font-weight:600">Bikin kartu sendiri</a>, namanya bebas dan saldonya tetap kehitung ke jatahmu.</p>`)
    + `<a class="card" href="#dompet-baru" style="display:flex;align-items:center;gap:14px">${ccardMini()}<div style="flex:1"><b style="font-size:16px">Bank kamu nggak ada di sini?</b><p class="cap">Bikin kartu sendiri, warnanya bebas.</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a></div>`
    + `<div class="c5">${card(live('wtr', right, 'div', ' style="display:grid;gap:14px"'))}</div></div>`;
};
const ccardMini = () => `<span aria-hidden="true" style="width:64px;height:42px;border-radius:9px;flex:none;position:relative;overflow:hidden;background:linear-gradient(135deg,var(--hero-2),var(--hero));box-shadow:0 4px 10px rgba(var(--hero-rgb),.3)"><svg viewBox="0 0 358 214" preserveAspectRatio="xMaxYMid slice" style="position:absolute;inset:0;width:100%;height:100%">${MOTIF.umum()}</svg><span style="position:absolute;left:7px;top:6px;color:var(--on-hero);font-weight:800;font-size:12px">AB</span></span>`;
ACT.wtSel = (el) => { UI['wt.sel'] = el.dataset.k; refreshLive(); };
ACT.wtAdd = () => {
  if (!canAdd('dompet')) return 'render';
  const sel = val('wt.sel'); const [k, n, t] = WBRANDS.find((b) => b[0] === sel);
  let id = k, i = 2; while (W(id)) id = k + i++;
  const name = W(k) ? `${n} ${i - 1}` : n;
  S.wallets.push({ id, brand: k, name, type: t, sub: val('wt.sub', '').trim(), bal: numIn(val('wt.bal', '')) });
  save(); go('dompet'); toast(`${esc(name)} ditambah`, () => { S.wallets = S.wallets.filter((w) => w.id !== id); });
};

// ---------- bikin kartu sendiri ----------
PAGES.dompetBaru = () => {
  if (!canAdd('dompet')) return head('Bikin kartu sendiri', 'Buat bank, koperasi, atau dompet yang belum ada di daftar', '', ['Tambah dompet', '#dompet-tambah']) + `<div class="g12"><div class="c6" style="display:grid;gap:14px">${dompetLimit()}</div></div>`;
  const pv = () => { const sw = SWATCH[+val('wb.c', 2)]; const nm = val('wb.n', '').trim() || 'Nama dompet';
    return wcard({ id: 'pv', custom: true, c1: sw[0], c2: sw[1], init: (nm.match(/\b\w/g) || ['?']).slice(0, 2).join('').toUpperCase(), name: nm, type: val('wb.t', 'bank'), sub: WTYPE[val('wb.t', 'bank')], bal: numIn(val('wb.bal', '')) }, { h: 214 }); };
  return head('Bikin kartu sendiri', 'Buat bank, koperasi, atau dompet yang belum ada di daftar', '', ['Tambah dompet', '#dompet-tambah'])
    + `<div class="g12"><div class="c5">${live('wbp', pv)}<p class="cap" style="margin-top:10px;text-align:center">Kartu buatanmu pakai inisial sama warna pilihanmu.</p></div>`
    + `<div class="c7">${card(fld('Namanya', textIn('wb.n', 'misal: Bank Jago, Koperasi Kantor', 'Nama dompet', { f: true, max: 18 }))
      + fld('Jenisnya', `<div style="display:flex;gap:6px;flex-wrap:wrap">${[['bank', 'Rekening bank'], ['ewallet', 'E-wallet'], ['kartu', 'Kartu'], ['tunai', 'Tunai'], ['lain', 'Lainnya']].map(([v, t]) => `<button type="button" class="pill${val('wb.t', 'bank') === v ? ' on' : ''}" data-act="pick" data-k="wb.t" data-v="${v}">${t}</button>`).join('')}</div>`)
      + fld('Warna', `<div style="display:flex;gap:10px;flex-wrap:wrap">${SWATCH.map(([a, b], i) => `<button type="button" class="swt${+val('wb.c', 2) === i ? ' on' : ''}" data-act="pick" data-k="wb.c" data-v="${i}" aria-label="Warna ${i + 1}" aria-pressed="${+val('wb.c', 2) === i}" style="background:linear-gradient(135deg,${a},${b})"></button>`).join('')}</div>`)
      + fld('Saldonya sekarang', moneyIn('wb.bal', '0', true, 'Saldo awal'))
      + btn('Simpan kartu', 'p', { act: 'wbSave' }))}</div></div>`;
};
ACT.wbSave = () => {
  if (!canAdd('dompet')) return 'render';
  const n = val('wb.n', '').trim(); if (!n) { toast('Namanya diisi dulu ya', null, 'circle-alert'); document.querySelector('[data-in="wb.n"]')?.focus(); return; }
  const sw = SWATCH[+val('wb.c', 2)], id = 'c' + uid();
  S.wallets.push({ id, brand: 'custom', custom: true, c1: sw[0], c2: sw[1], init: (n.match(/\b\w/g) || ['?']).slice(0, 2).join('').toUpperCase(), name: n, type: val('wb.t', 'bank'), sub: '', bal: numIn(val('wb.bal', '')) });
  W_ALIAS['custom'] = ''; save(); go('dompet'); toast(`Kartu ${esc(n)} jadi`, () => { S.wallets = S.wallets.filter((w) => w.id !== id); });
};

// ---------- Kewajiban ----------
function kstrip(p) {
  // 14 hari: beberapa hari ke belakang (kewajiban yang udah dibayar) sampai lewat gajian, jadi stripnya penuh
  const T = today(), nF = Math.min(13, p.left + 3), nP = 13 - nF;
  return Array.from({ length: 14 }, (_, k) => {
    const d = addD(T, k - nP), past = d < T && !sameD(d, T), now = sameD(d, T), pay = sameD(d, p.next);
    const b = !past && S.bills.find((x) => !x.done && sameD(x.next, d));
    const pt = past && txIn(d, addD(d, 1)).find((x) => x.bill), pb = pt && S.bills.find((x) => x.id === pt.bill);
    const mark = b ? billLogo(b, 22) : pb ? `<span style="position:relative;display:grid">${billLogo(pb, 22)}<i style="position:absolute;right:-4px;bottom:-4px;width:12px;height:12px;border-radius:50%;display:grid;place-items:center;background:var(--positive);color:#fff;box-shadow:0 0 0 2px var(--surface)">${ic('check', 8, 3.4)}</i></span>`
      : pay ? `<span style="width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:var(--positive-tint);color:var(--positive)">${ic('banknote', 14, 2.2)}</span>`
      : `<i style="width:5px;height:5px;border-radius:50%;background:${past ? 'color-mix(in srgb,var(--ink) 22%,transparent)' : 'transparent'};box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink) ${past ? 0 : 25}%,transparent)"></i>`;
    const dc = now ? 'background:var(--ink);color:var(--bg)' : pay ? 'background:var(--positive);color:#fff' : past ? 'color:var(--ink-3)' : '';
    return `<div style="display:grid;justify-items:center;gap:4px;flex:1;min-width:0;padding:6px 0;border-radius:12px;${now ? 'background:color-mix(in srgb,var(--ink) 6%,transparent)' : ''}"><span style="font-size:12px;color:var(--ink-3)">${now ? 'Ini' : pay ? 'Gaji' : HR[d.getDay()]}</span>`
      + `<span style="width:100%;max-width:26px;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:600;${dc}">${d.getDate()}</span>`
      + `<span style="height:22px;display:grid;place-items:center">${mark}</span></div>`;
  }).join('');
}
function krow(b, sel) {
  const k = diffD(b.next, today()), warn = k <= 1;
  const pd = billPaidNow(b).length;
  const ns = billSub(b), note = ns && (b.total || ns.length <= 20) ? ' · ' + esc(ns) : ''; // catatan panjang cukup di detail, biar barisnya maks 2
  const sub = pd ? `<span class="row" style="display:inline-flex;gap:4px;color:var(--positive);font-weight:600">${ic('circle-check', 14, 2.4)}Udah dibayar${pd > 1 ? ` ${pd}x` : ''}</span> · berikutnya ${dm(b.next)}`
    : `${warn ? `<span style="color:var(--warning);font-weight:600">${relDay(b.next)}</span>` : relDay(b.next)}${note}`;
  const lk = lockedIds('kewajiban').has(b.id) ? lockNote('Baca-saja') + ' ' : '';
  const st = sel ? ' style="background:var(--brand-tint);border-radius:14px;padding-left:10px;padding-right:10px;margin:0 -10px;width:auto"' : '';
  return `<a class="li" href="#kewajiban-${b.id}"${st}${sel ? ' aria-current="true"' : ''}>${billLogo(b)}<div class="m"><b>${esc(b.name)}</b><span>${lk}${sub}</span></div><span class="v num">${b.vary ? '±' : ''}${rp(b.amt)}</span></a>`;
}
PAGES.kewajiban = (id) => {
  const p = period(), due = billsDue(p), later = billsLater(p);
  const b = S.bills.find((x) => x.id === id) || (id ? null : due[0] || later[0]);
  const paid = txIn(p.start, p.next).filter((x) => x.bill), paidSum = paid.reduce((a, x) => a + x.a, 0), J = jatah();
  const list = kwHero(p, J)
    + card(`<p class="sec-t" style="padding:0">${isVar() ? 'Sampai akhir bulan' : 'Sebelum gajian'}</p>` + (due.length ? lst(due.map((x) => krow(x, b && x.id === b.id)).join('')) : '<p class="cap">Udah beres semua. Mantap.</p>')
      + (later.length ? `<p class="sec-t" style="padding:4px 0 0">${isVar() ? 'Bulan depan' : 'Abis gajian'}</p>` + lst(later.map((x) => krow(x, b && x.id === b.id)).join('')) : '')
      + `<details class="lunas"><summary class="row" style="gap:12px;border-top:1px solid var(--separator);padding-top:12px">${itile('circle-check', '#1a7a3a', 40)}<div style="flex:1"><b>Udah lunas bulan ini</b><p class="cap">${paid.length} kewajiban · ${rp(paidSum)}</p></div>${ic('chevron-down', 18, 2, ' style="color:var(--ink-3)"')}</summary>${lst(paid.map((x) => txRow(x, true)).join(''))}</details>`, 'wrap');
  const detail = b ? kdetail(b) : card(`<p class="h3">Kewajibannya udah nggak ada</p><a class="brand" href="#kewajiban">Balik ke daftar</a>`);
  const phoneDetail = !!id, rasio = rasioCard();
  return head('Kewajiban', 'Cicilan, tagihan, langganan. Dikunci duluan biar jatahmu aman.', btn('Rencana lunas', 's sm p9-half', { icon: 'flag', is: 16, href: '#lunas' }) + btn('Tambah kewajiban', (b && !b.done ? 's' : 'p') + ' sm p9-half', { icon: 'plus', is: 16, href: '#kewajiban-tambah' }), phoneDetail ? ['Kewajiban', '#kewajiban', 1] : null)
    + `<div class="g12"><div class="c5${phoneDetail ? ' hide-s' : ''}" style="display:grid;gap:20px">${list}${kwLimitNote()}${rasio ? `<div class="only-s">${rasio}</div>` : ''}</div><div class="c7${phoneDetail ? '' : ' hide-s'}" style="display:grid;gap:20px">${detail}${rasio ? `<div class="hide-s">${rasio}</div>` : ''}</div></div>`;
};
function kdetail(b) {
  if (b.stmt && typeof p9StmtDetail === 'function') return p9StmtDetail(b);
  const lk = lockedIds('kewajiban').has(b.id); // lewat batas Gratis: baca-saja
  if (UI['k.edit'] && !lk) return kedit(b);
  const k = diffD(b.next, today());
  const dots = b.total ? `<div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;max-width:520px">${Array.from({ length: b.total }, (_, i) => i < b.paid ? `<span class="kd" style="background:var(--positive);color:#fff">${ic('check', 12, 3)}</span>` : i === b.paid ? `<span class="kd" style="box-shadow:inset 0 0 0 2.5px var(--warning);color:var(--warning);font-weight:700">${i + 1}</span>` : `<span class="kd" style="background:var(--fill);color:var(--ink-3)">${i + 1}</span>`).join('')}</div>` : '';
  const end = b.total ? addM(new Date(b.next), b.total - b.paid - 1) : null;
  const big = (n) => n >= 1e8 ? rb(n) : rp(n);
  const stats = b.total ? `<div class="st3">${stat('Udah dibayar', big(b.amt * b.paid))}${stat('Sisa', big(b.amt * (b.total - b.paid)))}${stat('Lunas', myLong(end))}</div>`
    + `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--positive-tint)">${ic('flag', 18, 2, ' style="color:var(--positive)"')}<span style="font-size:14px;line-height:19px"><b>Lunas ${myLong(end)}.</b> Abis itu, ${rb(b.amt)} ini balik ke jatahmu.</span></div>`
    : `<div class="st3">${stat(b.vary ? 'Kira-kira sebulan' : 'Sebulan', big(b.amt))}${stat('Setahun', rb(b.amt * 12))}${stat('Tiap tanggal', new Date(b.next).getDate())}</div>`;
  const hist = S.tx.filter((x) => x.bill === b.id).slice(0, 6);
  const pn = billPaidNow(b);
  const paidBox = pn.length ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--positive-tint);align-items:flex-start">${ic('circle-check', 18, 2.2, ' style="color:var(--positive);flex:none"')}<span style="font-size:14px;line-height:19px"><b>Udah dibayar bulan ini${pn.length > 1 ? `, ${pn.length} kali` : ''}.</b> Terakhir ${dm(pn[0].t)}. ${b.done ? '' : `Berikutnya ${dm(b.next)}.`}${pn.length > 1 ? ' Salah pencet? Buka pembayarannya di Riwayat, terus hapus.' : ''}</span></div>` : '';
  const wid = val('k.w', b.w && W(b.w) ? b.w : S.wallets[0].id), w = W(wid);
  if (b.vary && UI['k.a'] == null) UI['k.a'] = String(b.amt);
  const paysel = `<label class="row" style="position:relative;gap:12px;padding:10px 12px;border-radius:14px;background:var(--surface-2);cursor:pointer"><span class="cap">Bayar pakai</span><span class="row" style="gap:8px;flex:1">${wlogo(wid, 28)}<b>${esc(w.name)}</b><span class="cap num">saldo ${rp(w.bal)}</span></span>${ic('chevron-down', 18, 2, ' style="color:var(--ink-3)"')}<select class="cover" data-act="setr" data-k="k.w" aria-label="Bayar pakai dompet">${S.wallets.map((x) => `<option value="${x.id}"${x.id === wid ? ' selected' : ''}>${esc(x.name)} · ${rp(x.bal)}</option>`).join('')}</select></label>`;
  return card(`<div class="row" style="gap:14px">${billLogo(b, 56)}<div style="flex:1"><p class="h2">${esc(b.name)}</p><p class="sub">${esc(b.note || '')}${b.total ? ` · ${b.total} bulan` : ''}</p></div>${lk ? lockNote('Baca-saja') : btn('Ubah', 's sm', { icon: 'pencil', is: 15, act: 'setr', data: { k: 'k.edit', v: '1' } })}</div>`
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap"><p class="num" style="font-weight:700;font-size:34px;line-height:42px;letter-spacing:-.03em">${b.vary ? '±' : ''}${rp(b.amt)}<span class="sub" style="font-weight:500">/bulan${b.vary ? ', kira-kira' : ''}</span></p>`
    + (b.done ? badge('Lunas', 'ok', 'check') : badge(`Jatuh tempo ${k === 0 ? 'hari ini, ' : k === 1 ? 'besok, ' : k > 1 && k < 7 ? HARI[new Date(b.next).getDay()] + ', ' : ''}${dm(b.next)}`, k <= 1 ? 'w' : 'n', 'clock')) + '</div>'
    + paidBox + dots + stats + kwSimLink(b)
    + (hist.length ? `<p class="sec-t" style="padding:4px 0 0">Riwayat</p>${lst(hist.map((x) => lia(`#transaksi-${x.id}`, itile('circle-check', '#1a7a3a', 36), esc(cap1(x.n.replace(b.name, '').replace(/[()]/g, '').trim()) || 'Dibayar'), `${dm(x.t)} · dari ${esc(W(x.w)?.name || '?')}`, `<span class="v num">${rp(x.a)}</span>`)).join(''))}` : '')
    + (b.done ? '' : lk ? kwLocked(b) : `<div style="display:grid;gap:10px;border-top:1px solid var(--separator);padding-top:14px">${paysel}${b.vary ? fld('Tagihan bulan ini berapa?', moneyIn('k.a', '0', false, 'Nominal bulan ini')) : ''}<p class="row cap" style="gap:8px">${ic('info', 16, 2)}Gaboncosplis nggak narik uangmu. Bayar dulu di aplikasinya, terus tandain di sini.</p>${pn.length ? btn(`Bayar yang ${dm(b.next)} lebih awal`, 's', { act: 'payBill', data: { id: b.id } }) : btn(b.vary ? 'Tandain udah dibayar' : `Tandain udah dibayar ${rp(b.amt)}`, 'p', { act: 'payBill', data: { id: b.id } })}</div>`));
}
function kedit(b) {
  if (UI['ke.a'] == null) { UI['ke.v'] = b.vary ? '1' : '0'; UI['ke.a'] = String(b.amt); UI['ke.n'] = b.name; UI['ke.d'] = b.next.slice(0, 10); }
  return card(`<div class="row" style="gap:14px">${billLogo(b, 48)}<p class="h2" style="flex:1">Ubah ${esc(b.name)}</p></div>`
    + fld('Nama', textIn('ke.n', 'Nama', 'Nama kewajiban', { def: b.name, max: 24 })) + fld(val('ke.v') === '1' ? 'Kira-kira per bulan' : 'Nominal per bulan', moneyIn('ke.a', '0', true, 'Nominal') + `<div style="display:flex;gap:6px;flex-wrap:wrap">${pill('Tetap tiap bulan', val('ke.v') !== '1', 'setr', { k: 'ke.v', v: '0' })}${pill('Nggak tentu', val('ke.v') === '1', 'setr', { k: 'ke.v', v: '1' })}</div>`)
    + fld('Jatuh tempo berikutnya', `<label class="inp"><input class="fi" type="date" data-in="ke.d" value="${esc(val('ke.d'))}" aria-label="Tanggal jatuh tempo"></label>`)
    + `<div class="grid2" style="gap:8px">${btn('Batal', 's', { act: 'setr', data: { k: 'k.edit', v: '' } })}${btn('Simpan', 'p', { act: 'billSave', data: { id: b.id } })}</div>`
    + btn('Hapus kewajiban ini', 'g', { act: 'billDel', data: { id: b.id }, style: 'color:var(--critical)' }));
}
ACT.billSave = (el) => { const b = S.bills.find((x) => x.id === el.dataset.id); if (lockedIds('kewajiban').has(b.id)) return; b.name = val('ke.n').trim() || b.name; b.amt = numIn(val('ke.a')) || b.amt; b.vary = val('ke.v') === '1'; const d = new Date(val('ke.d') + 'T00:00'); if (!isNaN(d)) b.next = iso(d); save(); UI = {}; toast('Kewajiban kesimpen'); return 'render'; };
ACT.billDel = (el) => { const i = S.bills.findIndex((x) => x.id === el.dataset.id); const [b] = S.bills.splice(i, 1); save(); UI = {}; go('kewajiban'); toast(`${esc(b.name)} dihapus`, () => S.bills.splice(i, 0, b)); };
ACT.payBill = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), before = JSON.parse(JSON.stringify(b));
  if (lockedIds('kewajiban').has(b.id)) { toast(`${esc(b.name)} baca-saja di paket gratis`, null, 'lock'); return; }
  const wid = val('k.w', b.w && W(b.w) ? b.w : S.wallets[0].id);
  const { x } = payBill(b.id, wid, b.vary ? numIn(val('k.a')) : 0);
  delete UI['k.a'];
  toast(`${esc(b.name)} ${rp(x.a)} ditandain lunas`, () => { applyTx(x, -1); S.tx = S.tx.filter((t) => t !== x); Object.assign(b, before); delete b.done; if (before.done) b.done = true; });
  return 'render';
};

// ---------- tambah kewajiban ----------
const KTYPES = [['paylater', 'credit-card', 'Paylater', 'cicilan'], ['cicilan', 'calendar-range', 'Cicilan', 'cicilan'], ['langganan', 'tv', 'Langganan', 'langganan'], ['tinggal', 'house', 'Sewa & kos', 'tinggal'],
  ['tagihan', 'receipt', 'Tagihan', 'tagihan'], ['asuransi', 'shield-check', 'Asuransi', 'asuransi'], ['kirim', 'hand-heart', 'Kirim keluarga', 'kirim'], ['lain', 'ellipsis', 'Lainnya', 'tagihan']];
const KPOP = { paylater: [['shopee', 'SPayLater'], ['kredivo', 'Kredivo'], ['gopay', 'GoPayLater'], ['akulaku', 'Akulaku'], ['atome', 'Atome'], ['indodana', 'Indodana'], ['traveloka', 'Traveloka PayLater']],
  langganan: [['netflix', 'Netflix'], ['spotify', 'Spotify'], ['youtube', 'YouTube Premium'], ['disney', 'Disney+ Hotstar'], ['vidio', 'Vidio'], ['prime', 'Prime Video'], ['icloud', 'iCloud+'], ['google', 'Google One'], ['canva', 'Canva Pro']],
  tagihan: [['pln', 'Listrik PLN'], ['pdam', 'PDAM'], ['indihome', 'IndiHome']], asuransi: [['bpjs', 'BPJS Kesehatan']], tinggal: [['kos', 'Kos']] };
PAGES.kewajibanTambah = () => {
  if (!canAdd('kewajiban')) return kwLimitPage(); // batas paket Gratis, ada di pages6.js
  const t = val('kt.t', 'langganan'), ty = KTYPES.find((x) => x[0] === t), cic = t === 'paylater' || t === 'cicilan';
  const tiles = `<div class="grid4" style="gap:8px">${KTYPES.map(([k, i, n]) => `<button type="button" class="kc kt${t === k ? ' on' : ''}" data-act="ktType" data-v="${k}" aria-pressed="${t === k}" style="flex-direction:column;gap:6px;min-height:84px;justify-content:center;background:var(--surface-2);text-align:center">${itile(i, t === k ? '#257de0' : '#6B7280', 36)}<b style="font-size:13px">${n}</b></button>`).join('')}</div>`;
  const pop = KPOP[t] ? fld('Yang sering', `<div style="display:flex;gap:14px;flex-wrap:wrap">${KPOP[t].map(([k, n]) => `<button type="button" class="lgpick${val('kt.b') === k ? ' on' : ''}" data-act="ktBrand" data-b="${k}" data-n="${esc(n)}" style="width:auto">${logo(k, 48, 14)}<span class="tiny" style="color:var(--ink);font-weight:600">${n}</span></button>`).join('')}</div><p class="cap">Nggak ada? Tulis aja namanya di kolom Namanya.</p>`) : '';
  const day = val('kt.d', String(new Date().getDate()));
  const vary = val('kt.v', t === 'tagihan' ? '1' : '') === '1';
  const preview = () => { const a = numIn(val('kt.a')), n = val('kt.n', '').trim(); if (!a || !n) return '<p class="cap">Isi nama sama nominalnya, nanti langsung kehitung ke jatahmu.</p>';
    const p = period(), nx = nextDay(+val('kt.d', new Date().getDate())), before = nx < p.next;
    return `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--brand-tint)">${ic('lock', 18, 2, ' style="color:var(--brand-text)"')}<p style="font-size:14px;line-height:19px;flex:1">${before ? `Jatuh tempo ${dm(nx)}, sebelum gajian. Jatah harianmu jadi sekitar <b>${rb(Math.floor((jatah().free - a) / p.left / 500) * 500)}</b>.` : `Jatuh tempo ${dm(nx)}, abis gajian. Jatahmu sekarang nggak berubah.`}</p></div>`; };
  return head('Tambah kewajiban', 'Yang rutin keluar tiap bulan', '', ['Kewajiban', '#kewajiban'])
    + `<div class="g12">` + card(`<h2 class="h3">Jenisnya apa?</h2>${tiles}${pop}`, 'c6')
    + card(fld('Namanya', textIn('kt.n', ty ? 'misal: ' + (KPOP[t]?.[0]?.[1] || ty[2]) : 'Nama', 'Nama kewajiban', { max: 24 }))
      + fld(vary ? 'Kira-kira berapa sebulan?' : 'Berapa sebulan?', moneyIn('kt.a', '0', true, 'Nominal per bulan')
        + `<div style="display:flex;gap:6px;flex-wrap:wrap">${pill('Tetap tiap bulan', !vary, 'setr', { k: 'kt.v', v: '0' })}${pill('Nggak tentu', vary, 'setr', { k: 'kt.v', v: '1' })}</div>`
        + (vary ? '<p class="cap">Isi perkiraan yang agak lebih. Pas bayar, nominal aslinya bisa diisi.</p>' : ''))
      + `<div class="g2" style="gap:14px">${fld('Tiap tanggal', `<label class="inp fsel-w">${selectBox('kt.d', Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)]), day, 'Tanggal jatuh tempo')}</label>`)}`
      + fld('Bayar dari', `<label class="inp fsel-w">${selectBox('kt.w', S.wallets.map((w) => [w.id, w.name]), val('kt.w', S.wallets[0].id), 'Bayar dari dompet')}</label>`) + '</div>'
      + (cic ? `<div class="g2" style="gap:14px">${fld('Total berapa bulan?', textIn('kt.tot', '12', 'Total bulan', { def: '12', max: 3 }))}${fld('Udah dibayar berapa kali?', textIn('kt.paid', '0', 'Udah dibayar', { def: '0', max: 3 }))}</div>` : '')
      + live('ktp', preview) + btn('Simpan kewajiban', 'p', { act: 'ktSave' }), 'c6 c-end') + '</div>';
};
function nextDay(d) { const T = today(); let x = payOn(T.getFullYear(), T.getMonth(), d); if (x < T) x = payOn(T.getFullYear(), T.getMonth() + 1, d); return x; }
ACT.ktType = (el) => { UI['kt.t'] = el.dataset.v; UI['kt.b'] = ''; delete UI['kt.v']; return 'render'; };
ACT.ktBrand = (el) => { UI['kt.b'] = el.dataset.b; UI['kt.n'] = el.dataset.n; return 'render'; };
ACT.ktSave = () => {
  const t = val('kt.t', 'langganan'), ty = KTYPES.find((x) => x[0] === t), n = val('kt.n', '').trim(), a = numIn(val('kt.a'));
  if (!n || !a) { toast(!n ? 'Namanya diisi dulu ya' : 'Nominalnya diisi dulu ya', null, 'circle-alert'); return; }
  if (!canAdd('kewajiban')) return 'render';
  const cic = t === 'paylater' || t === 'cicilan', id = 'k' + uid();
  const b = { id, brand: val('kt.b') || ({ tinggal: 'kos' }[t]) || 'custom', icon: ty[1], name: n, note: ty[2], kind: ty[3], amt: a, next: iso(nextDay(+val('kt.d', new Date().getDate()))), w: val('kt.w', S.wallets[0].id) };
  if (cic) { b.total = Math.max(1, parseInt(val('kt.tot', '12'), 10) || 12); b.paid = Math.min(b.total - 1, Math.max(0, parseInt(val('kt.paid', '0'), 10) || 0)); }
  if (val('kt.v', t === 'tagihan' ? '1' : '') === '1') b.vary = true;
  S.bills.push(b); save(); go('kewajiban-' + id); toast(`${esc(n)} ditambah dan dikunci`, () => { S.bills = S.bills.filter((x) => x.id !== id); });
};

// ---------- Pengingat ----------
PAGES.pengingat = () => {
  const rs = reminders(); const fresh = rs.filter((r) => !S.read.includes(r.id));
  setTimeout(() => { if (fresh.length) { S.read = [...new Set([...S.read, ...fresh.map((r) => r.id)])].slice(-80); save(); } }, 0);
  return head('Pengingat', fresh.length ? `${fresh.length} baru` : 'Udah kebaca semua', '', ['Beranda', '#beranda'])
    + `<div class="g12"><div class="c7">${card(rs.length ? lst(rs.map((r) => `<a class="li" href="${r.href}">${r.lead}<div class="m"><b style="white-space:normal">${esc(r.t)}</b><span style="white-space:normal">${esc(r.s)}</span></div>${fresh.includes(r) ? '<span class="dot" style="--c:var(--critical)"></span>' : ''}${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`).join(''))
      : `<p class="cap">Belum ada yang perlu diingetin. Santai dulu.</p>`)}</div>`
    + `<div class="c5">${card(`<h2 class="h3">Kapan diingetin</h2>${lst(li(stile('calendar-clock', '#C2255C', 32), 'Kewajiban', 'H-3 sama H-1 sebelum jatuh tempo', sw(true, 'noop', 'Pengingat kewajiban')) + li(stile('chart-pie', '#E8590C', 32), 'Budget kelewat', 'Pas ada kategori yang lewat', sw(true, 'noop', 'Pengingat budget')) + li(stile('pencil-line', '#257de0', 32), 'Nyatet tiap malem', 'Jam 21.00 kalau hari itu belum nyatet', sw(false, 'noop', 'Pengingat nyatet')))}`)}</div></div>`;
};
ACT.noop = () => {};
