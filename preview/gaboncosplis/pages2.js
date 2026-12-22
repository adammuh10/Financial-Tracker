/* Gaboncosplis prototype: Target, Budget, Laporan, Aset, Cek dulu, Mulai, Menu, Akun, Pro */
'use strict';

// ---------- Target ----------
function tstatus(t) {
  const P = targetPlan(t);
  if (t.saved >= t.price) return badge('Kesampaian', 'ok', 'party-popper');
  if (!t.saved) return badge('Baru mulai', 'ok');
  return P.ahead >= 0 ? badge(P.ahead > 50000 ? `${rb(P.ahead)} di depan` : 'Sesuai rencana', 'ok') : badge(`Kurang ${rb(-P.ahead)}`, 'w');
}
function tcard(t, sel) {
  const P = targetPlan(t);
  return `<a class="card" href="#target-${t.id}" style="display:grid;gap:10px${sel ? ';box-shadow:inset 0 0 0 2px var(--ink)' : ''}"${sel ? ' aria-current="true"' : ''}><div class="row" style="gap:12px">${itile(t.icon, t.color, 44)}<div style="flex:1;min-width:0"><b style="font-size:17px">${esc(t.name)}</b><p class="cap">${my(t.due)} · ${rb(P.per)}/bln</p></div>${lockedIds('target').has(t.id) ? lockNote('Baca-saja') : tstatus(t)}</div>`
    + `<div class="between"><b class="num" style="font-size:20px">${rp(t.saved)}</b><span class="cap num">dari ${rb(t.price)}</span></div>${pbar(Math.max(P.p, .02), t.color, t.saved ? P.frac : null)}</a>`;
}
function tchart(t, W_ = 700, H_ = 250, fs = 11) {
  const st = new Date(t.start), du = new Date(t.due), T = today();
  const nM = Math.max(1, (du.getFullYear() - st.getFullYear()) * 12 + du.getMonth() - st.getMonth());
  const nowM = Math.min(nM, Math.max(0, (T.getFullYear() - st.getFullYear()) * 12 + T.getMonth() - st.getMonth()));
  const deps = t.deps || [], base = Math.max(0, t.saved - deps.reduce((a, d) => a + (d.wd ? -d.a : d.a), 0));
  const act = Array.from({ length: nowM + 1 }, (_, i) => { const end = addM(st, i + 1); return i === nowM ? t.saved : base + deps.filter((d) => new Date(d.t) < end).reduce((a, d) => a + (d.wd ? -d.a : d.a), 0); });
  const max = Math.max(t.price, ...act) * 1.1, unit = max >= 2e6 ? 1e6 : 1e3, Lp = 44, Tp = 18, Bp = 26;
  const pw = W_ - Lp - 14, ph = H_ - Tp - Bp, X = (i) => Lp + i * pw / nM, Y = (v) => Tp + ph - v / max * ph;
  const step = [1, 2, 5, 10, 20, 50, 100].map((k) => k * unit).find((k) => max / k <= 4) || unit * 200;
  let s = '';
  for (let v = 0; v <= max; v += step) s += `<line x1="${Lp}" x2="${W_ - 14}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--separator)"/><text x="${Lp - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="var(--ink-3)">${v / unit}${unit === 1e6 ? 'jt' : 'rb'}</text>`;
  [[0, 'start'], [Math.round(nM / 2), 'middle'], [nM, 'end']].forEach(([i, a]) => { s += `<text x="${X(i).toFixed(1)}" y="${H_ - 6}" text-anchor="${a}" font-size="${fs}" fill="var(--ink-3)">${my(addM(st, i))}</text>`; });
  const pts = act.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' '), c = t.color;
  s += `<line x1="${X(nowM).toFixed(1)}" x2="${X(nowM).toFixed(1)}" y1="${Tp}" y2="${Y(0).toFixed(1)}" stroke="var(--ink-3)" stroke-dasharray="2 4"/>`
    + `<polygon points="${X(0).toFixed(1)},${Y(0).toFixed(1)} ${pts} ${X(nowM).toFixed(1)},${Y(0).toFixed(1)}" fill="${c}" opacity=".14"/>`
    + `<line x1="${X(0).toFixed(1)}" y1="${Y(base).toFixed(1)}" x2="${X(nM).toFixed(1)}" y2="${Y(t.price).toFixed(1)}" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="6 4"/>`
    + `<text x="${X(nM).toFixed(1)}" y="${(Y(t.price) - 10).toFixed(1)}" text-anchor="end" font-size="${fs + 1}" font-weight="600" fill="var(--ink-2)">Rencana ${rb(t.price)}</text>`
    + `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<circle cx="${X(nowM).toFixed(1)}" cy="${Y(t.saved).toFixed(1)}" r="5.5" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`
    + `<text x="${(X(nowM) + (nowM > nM * .6 ? -10 : 10)).toFixed(1)}" y="${(Y(t.saved) - 12).toFixed(1)}" text-anchor="${nowM > nM * .6 ? 'end' : 'start'}" font-size="${fs + 2}" font-weight="700" fill="var(--ink)">${rb(t.saved)} hari ini</text>`;
  return `<svg width="${W_}" height="${H_}" viewBox="0 0 ${W_} ${H_}" role="img" aria-label="${esc(t.name)}: ${rp(t.saved)} sekarang, rencana ${rp(t.price)} di ${myLong(t.due)}">${s}</svg>`;
}
PAGES.target = (id) => {
  const ts = S.targets, t = ts.find((x) => x.id === id) || (id ? null : ts[0]);
  const p = period(), thisM = ts.flatMap((x) => (x.deps || []).filter((d) => new Date(d.t) >= p.start && !d.wd)).reduce((a, d) => a + d.a, 0) + ts.reduce((a, x) => a + (x.reserved || 0), 0);
  const plan = ts.reduce((a, x) => a + (x.saved < x.price ? targetPlan(x).per : 0), 0);
  // kartu ringkasan pakai biru gamagerplis biar nggak nyatu sama latar wallpaper yang kebiruan
  const pct = Math.min(100, Math.max(0, plan ? thisM / plan * 100 : 0)).toFixed(1);
  const list = `<div class="card flat" style="display:grid;gap:10px;background:${BLUE_CARD};color:var(--on-brand);box-shadow:inset 1.5px 1.5px 0 -.5px rgba(255,255,255,.55),inset 0 0 0 1px rgba(255,255,255,.14),0 18px 40px -18px rgba(var(--hero-rgb),.55)"><div class="row" style="gap:10px"><span style="width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none;${GLASS}">${ic('piggy-bank', 18, 2)}</span><p style="font-size:14px;font-weight:600;color:rgba(var(--on-rgb),.9)">Bulan ini udah kesisihin</p></div><p class="num"><b style="font-size:26px;line-height:30px">${rp(thisM)}</b> <span style="font-size:13px;color:rgba(var(--on-rgb),.8)">dari rencana ${rp(plan)}</span></p><div style="position:relative;height:8px;border-radius:999px;background:rgba(255,255,255,.22)"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;border-radius:999px;background:linear-gradient(90deg,#eac6b8,#fff)"></i></div><p style="font-size:13px;color:rgba(var(--on-rgb),.82)">Sisanya disisihin pas gajian tanggal ${S.user.payday}.</p></div>`
    + ts.map((x) => tcard(x, t && x.id === t.id)).join('') + `<a class="card" href="#target-baru" style="display:flex;align-items:center;gap:12px;box-shadow:inset 0 0 0 2px var(--separator);background:none">${itile('plus', '#6B7280', 44)}<b style="flex:1">Bikin target baru</b>${canAdd('target') ? '' : proBadge()}${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`
    + `<p class="cap row" style="gap:6px">${ic('info', 14, 2)}Garis kecil = posisi yang harusnya udah kamu capai.</p>` + musimLink();
  const sub = `${ts.length} target · ${rb(ts.reduce((a, x) => a + x.saved, 0))} udah kekumpul`;
  const det = t ? tdetail(t) : card(`<div style="display:grid;gap:10px;justify-items:center;text-align:center;padding:30px">${itile('target', '#D9447E', 56)}<p class="h3">${id ? 'Targetnya udah nggak ada' : 'Belum ada target'}</p><p class="cap">Mau nabung buat apa? Kita itungin sebulan perlu berapa.</p>${btn('Bikin target', 'p sm', { href: '#target-baru' })}</div>`);
  return head('Target', sub, btn('Bikin target', 'p sm', { icon: 'plus', is: 16, href: '#target-baru' }), id ? ['Target', '#target', 1] : null)
    + `<div class="g12"><div class="c4${id ? ' hide-s' : ''}" style="display:grid;gap:14px">${list}</div><div class="c8${id ? '' : ' hide-s'}">${det}</div></div>`;
};
function tdetail(t) {
  const P = targetPlan(t), done = t.saved >= t.price, lk = lockedIds('target').has(t.id); // lk: lewat batas Gratis, baca-saja
  const deps = (t.deps || []).slice(0, 4);
  const mode = val('ts.m', '');
  const form = lk ? targetLocked(t) : mode ? tsForm(t, mode) : `<div class="row" style="gap:10px;justify-content:flex-end;border-top:1px solid var(--separator);padding-top:14px">${btn('Ambil', 's', { style: 'width:auto;padding:0 22px', act: 'setr', data: { k: 'ts.m', v: 'ambil' } })}${btn('Setor ke target', 'p', { style: 'width:auto;padding:0 22px', act: 'setr', data: { k: 'ts.m', v: 'setor' } })}</div>`;
  return card(`<div class="row" style="gap:14px">${itile(t.icon, t.color, 56)}<div style="flex:1"><p class="h2">${esc(t.name)}</p><p class="sub">Target ${myLong(t.due)}${t.place ? ` · disimpen di ${esc(t.place)}` : ''}</p></div>${lk ? lockNote('Baca-saja') : `<button type="button" class="x" data-act="tDel" data-id="${t.id}" aria-label="Hapus target" style="width:40px;height:40px;border-radius:12px;color:var(--ink)">${ic('trash-2', 18)}</button>`}</div>`
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap"><div><p class="num" style="font-weight:700;font-size:36px;line-height:42px;letter-spacing:-.03em">${rp(t.saved)}</p><p class="cap num">dari ${rp(t.price)} · ${Math.round(P.p * 100)}%</p></div>${done ? badge('Udah kesampaian', 'ok', 'party-popper') : P.ahead >= 0 ? badge(t.saved ? `${rb(Math.max(0, P.ahead))} di depan rencana` : 'Baru mulai', 'ok', 'trending-up') : badge(`${rb(-P.ahead)} di belakang rencana`, 'w', 'trending-down')}</div>`
    + `<div class="only-l fit">${tchart(t)}</div><div class="only-s fit">${tchart(t, 340, 200, 10)}</div>`
    + `<div class="st3" style="border-top:1px solid var(--separator);padding-top:14px">${stat('Sebulan', done ? '-' : rb(P.per))}${stat('Kurang', rb(P.need))}${stat('Kesampaian', my(t.due))}</div>`
    + (deps.length ? `<p class="sec-t" style="padding:4px 0 0">Setoran terakhir</p>${lst(deps.map((d) => li(wlogo(d.w, 36), dm(d.t), d.wd ? 'Diambil' : d.note || 'Setoran', `<span class="v num ${d.wd ? 'out' : ''}">${d.wd ? '-' : ''}${rp(d.a)}</span>`)).join(''))}` : '')
    + form);
}
function tsForm(t, mode) {
  const P = targetPlan(t), setor = mode === 'setor';
  const wid = val('ts.w', S.wallets.find((w) => w.type === 'bank')?.id || S.wallets[0].id), w = W(wid);
  const opts = setor ? [[P.per, rb(P.per)], [100000, '100rb'], [200000, '200rb'], [500000, '500rb']] : [[100000, '100rb'], [500000, '500rb'], [t.saved, 'Semua']];
  const lv = () => { const a = numIn(val('ts.a')); const J = jatah(); if (!a) return btn(setor ? 'Setor' : 'Ambil', 'p', { disabled: true });
    const bad = setor ? a > w.bal : a > t.saved;
    return (setor ? `<p class="cap">Jatah harianmu jadi sekitar <b style="color:var(--ink)">${rb(Math.max(0, Math.floor((J.free - a) / J.p.left / 500) * 500))}</b> sampai gajian.</p>` : `<p class="cap">Uangnya balik ke ${esc(w.name)}, jatahmu naik dikit.</p>`)
      + (bad ? `<p class="cap out" style="font-weight:600">${setor ? `Saldo ${esc(w.name)} nggak cukup` : 'Lebih gede dari yang udah kekumpul'}</p>` : '')
      + btn(`${setor ? 'Setor' : 'Ambil'} ${rp(a)}`, 'p', { act: 'tsGo', data: { id: t.id, m: mode }, disabled: bad }); };
  return `<div style="display:grid;gap:12px;border-top:1px solid var(--separator);padding-top:14px"><div class="between"><b>${setor ? `Setor ke ${esc(t.name)}` : `Ambil dari ${esc(t.name)}`}</b><button type="button" class="x" data-act="setr" data-k="ts.m" data-v="" aria-label="Tutup">${ic('x', 16, 2.2)}</button></div>`
    + fld(setor ? 'Dari dompet' : 'Masuk ke dompet', `<label class="inp fsel-w">${selectBox('ts.w', walletOpts(), wid, 'Dompet', 'setr')}</label>`)
    + fld('Berapa?', moneyIn('ts.a', '0', true, 'Nominal') + `<div style="display:flex;flex-wrap:wrap;gap:6px">${opts.map(([v, l]) => `<button type="button" class="pill" data-act="pick" data-k="ts.a" data-v="${v}" data-money="1">${l}</button>`).join('')}</div>`)
    + live('ts', lv, 'div', ' style="display:grid;gap:10px"') + '</div>';
}
ACT.tsGo = (el) => {
  if (lockedIds('target').has(el.dataset.id)) return 'render';
  const t = S.targets.find((x) => x.id === el.dataset.id), a = numIn(val('ts.a')), wid = val('ts.w', S.wallets.find((w) => w.type === 'bank')?.id || S.wallets[0].id), setor = el.dataset.m === 'setor';
  const x = addTx(setor ? { k: 'out', a, cat: 'save', w: wid, n: 'Setor ke ' + t.name, target: t.id } : { k: 'in', a, cat: 'save', w: wid, n: 'Ambil dari ' + t.name, target: t.id, wd: true });
  t.saved += setor ? a : -a; t.deps = t.deps || []; t.deps.unshift({ t: x.t, a, w: wid, tx: x.id, wd: !setor }); save();
  UI['ts.m'] = ''; UI['ts.a'] = '';
  toast(setor ? `${rp(a)} masuk ke ${esc(t.name)}` : `${rp(a)} diambil dari ${esc(t.name)}`, () => removeTx(x.id)); return 'render';
};
ACT.tDel = (el) => { if (lockedIds('target').has(el.dataset.id)) return; const i = S.targets.findIndex((x) => x.id === el.dataset.id); const [t] = S.targets.splice(i, 1); save(); go('target'); toast(`Target ${esc(t.name)} dihapus`, () => S.targets.splice(i, 0, t)); };

// ---------- Target baru ----------
function durOpt(m, need, J) {
  const per = Math.ceil(need / m / 1000) * 1000, r = per / Math.max(1, J.daily * 30), nj = J.daily - per / 30;
  return { m, per, r, when: addM(today(), m), eff: nj < 0 ? 'Belum muat sama jatahmu sekarang' : `Jatah harian jadi ${rb(Math.floor(nj / 500) * 500)}` };
}
function durOpts(price, have) {
  const J = jatah(), need = Math.max(0, price - have); let best = false;
  return [12, 24, 36, 48].map((m) => { const o = durOpt(m, need, J);
    let b; if (o.r > 1) b = badge('Berat', 'bad'); else if (o.r > .5) b = badge('Ketat', 'w'); else if (!best) { best = true; b = badge('Paling pas', 'ok'); } else b = badge('Santai', 'n');
    return { ...o, y: String(m), b, best: b.includes('Paling pas') }; });
}
function durCustom(price, have) {
  const m = +val('tb.m', 0); if (!m) return null;
  const o = durOpt(m, Math.max(0, price - have), jatah());
  return { ...o, y: 'c', b: o.r > 1 ? badge('Berat', 'bad') : o.r > .5 ? badge('Ketat', 'w') : badge('Santai', 'n') };
}
function durPick(price, have) {
  const os = durOpts(price, have), sel = val('tb.y', (os.find((o) => o.best) || os[os.length - 1]).y);
  const c = durCustom(price, have);
  return { os, c, sel: sel === 'c' && !c ? os[0].y : sel, o: sel === 'c' && c ? c : (os.find((x) => x.y === sel) || os[os.length - 1]) };
}
ACT.tbM = (el) => { UI['tb.m'] = el.value; UI['tb.y'] = el.value ? 'c' : ''; return 'render'; };
PAGES.targetBaru = () => {
  if (!canAdd('target')) return targetLimitPage(); // batas paket Gratis, ada di pages6.js
  const ic_ = val('tb.i', '1'), [icn, col, nm] = TGT_ICONS[+ic_];
  const sug = `<div class="grid2" style="gap:8px">${TGT_ICONS.map(([i, c, n], k) => `<button type="button" class="kc${+ic_ === k ? ' on' : ''}" data-act="tbIcon" data-v="${k}" aria-pressed="${+ic_ === k}" style="min-height:52px;padding:8px 10px;background:var(--bg)">${itile(i, c, 32)}<b>${n}</b></button>`).join('')}</div>`;
  const num = (n) => `<span style="width:26px;height:26px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-size:13px;font-weight:700;flex:none">${n}</span>`;
  const right = () => {
    const price = numIn(val('tb.p')), have = numIn(val('tb.h')), name = val('tb.n', '').trim() || TGT_ICONS[+val('tb.i', '1')][2];
    if (!price) return `<div style="display:grid;gap:8px;justify-items:center;text-align:center;padding:30px 10px">${itile('calculator', '#6B7280', 48)}<b>Isi harganya dulu</b><p class="cap">Nanti kita kasih pilihan durasi, plus efeknya ke jatah harianmu.</p></div>`;
    const { os, c: co, sel, o } = durPick(price, have);
    const [i2, c2] = TGT_ICONS[+val('tb.i', '1')];
    const cic = S.bills.filter((b) => b.total && !b.done).map((b) => ({ b, end: addM(new Date(b.next), b.total - b.paid - 1) })).sort((a, b) => a.end - b.end)[0];
    let tip = '';
    if (cic && o) { const left = Math.max(0, price - have), monthsTo = Math.max(1, (cic.end.getFullYear() - today().getFullYear()) * 12 + cic.end.getMonth() - today().getMonth());
      const saved = Math.min(left, o.per * monthsTo), rest = left - saved, mm = Math.ceil(rest / (o.per + cic.b.amt)), done = addM(today(), monthsTo + mm), faster = o.m - (monthsTo + mm);
      if (faster > 0) tip = `<div class="card flat" style="display:flex;gap:10px;padding:12px 14px;background:var(--brand-tint);color:var(--ink);align-items:center">${ic('lightbulb', 20, 2, ' style="color:var(--warning)"')}<p style="font-size:14px;line-height:19px;flex:1">${esc(cic.b.name)} lunas ${myLong(cic.end)}. Kalau ${rb(cic.b.amt)}-nya dialihin ke sini, kebeli <b>${myLong(done)}</b>, ${faster} bulan lebih cepet.</p>${sw(val('tb.al', true) !== false, 'set', 'Alihin otomatis', { k: 'tb.al' })}</div>`; }
    return `<div class="row" style="gap:12px;padding:10px 12px;border-radius:14px;background:var(--bg)">${itile(i2, c2, 40)}<div style="flex:1"><b>${esc(name)}</b><p class="cap num">${rp(price)} · mulai dari ${rp(have)}</p></div></div>`
      + os.map((x) => `<button type="button" class="card flat dur${String(x.y) === sel ? ' on' : ''}" data-act="setr" data-k="tb.y" data-v="${x.y}" aria-pressed="${String(x.y) === sel}"><span class="radio${String(x.y) === sel ? ' on' : ''}"></span><div style="flex:1;display:grid;gap:2px;text-align:left"><div class="row" style="gap:8px"><b style="font-size:17px">${x.m / 12} tahun</b><span class="cap">${my(x.when)}</span></div><span style="font-size:14px;color:var(--ink-2)">${x.eff}</span></div><div style="display:grid;justify-items:end;gap:4px"><b class="num" style="font-size:16px">${rb(x.per)}<span class="cap">/bln</span></b>${x.b}</div></button>`).join('')
      + (() => { const on = sel === 'c' && co, cm = on ? co.m : '';
        return `<div class="card flat dur${on ? ' on' : ''}" style="cursor:default"><span class="radio${on ? ' on' : ''}"></span><div style="flex:1;display:grid;gap:4px;text-align:left"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:17px">Atur sendiri</b><label class="pill fpill">${on ? `${cm} bulan` : 'Pilih bulan'}${ic('chevron-down', 14, 2.2)}${selectBox('tb.m', [['', 'Pilih bulan'], ...Array.from({ length: 60 }, (_, i) => [String(i + 1), `${i + 1} bulan`])], cm, 'Berapa bulan', 'tbM')}</label>${on ? `<span class="cap">${my(co.when)}</span>` : ''}</div><span style="font-size:14px;color:var(--ink-2)">${on ? co.eff : 'Mau lebih cepet atau beda? Pilih sendiri, 1 sampai 60 bulan.'}</span></div>${on ? `<div style="display:grid;justify-items:end;gap:4px"><b class="num" style="font-size:16px">${rb(co.per)}<span class="cap">/bln</span></b>${co.b}</div>` : ''}</div>`; })()
      + tip + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: '#target', style: 'width:auto;padding:0 22px' })}${btn('Bikin target', 'p', { act: 'tbSave', style: 'width:auto;padding:0 22px' })}</div>`;
  };
  void icn; void col;
  return head('Target baru', 'Isi dua langkah ini, sisanya kita yang ngitung.', '', ['Target', '#target'])
    + `<div class="g12">` + card(`<div class="row" style="gap:10px">${num(1)}<h2 class="h3">Mau nabung buat apa?</h2></div>${sug}`
      + fld('Kasih nama', textIn('tb.n', 'misal: ' + nm, 'Nama target', { f: true, max: 24 })) + fld('Harganya kira-kira', moneyIn('tb.p', '0', false, 'Harga')) + fld('Udah ada tabungan buat ini?', moneyIn('tb.h', '0', false, 'Tabungan awal')), 'c5')
    + card(`<div class="row" style="gap:10px">${num(2)}<h2 class="h3">Mau kesampaian kapan?</h2></div>` + live('tbr', right, 'div', ' style="display:grid;gap:12px"'), 'c7') + '</div>';
};
ACT.tbIcon = (el) => { UI['tb.i'] = el.dataset.v; return 'render'; };
ACT.tbSave = () => {
  const price = numIn(val('tb.p')), have = numIn(val('tb.h')), [i, c, n] = TGT_ICONS[+val('tb.i', '1')];
  if (!price) { toast('Harganya diisi dulu ya', null, 'circle-alert'); return; }
  if (!canAdd('target')) return 'render';
  const { o } = durPick(price, have);
  const t = { id: 't' + uid(), name: val('tb.n', '').trim() || n, icon: i, color: c, price, saved: have, start: iso(today()), due: iso(addM(today(), o.m)), monthly: o.per, reserved: 0, place: '', deps: [] };
  S.targets.push(t); save(); go('target-' + t.id); toast(`Target ${esc(t.name)} jadi. ${rb(o.per)} sebulan`, () => { S.targets = S.targets.filter((x) => x !== t); });
};

// ---------- Budget ----------
PAGES.budget = () => {
  const bg = ntApply(budgetGroups()), p = bg.p, day = Math.min(p.len, diffD(today(), p.start) + 1);
  const tot = Object.values(bg.g).reduce((a, x) => a + x.cap, 0), used = Object.values(bg.g).reduce((a, x) => a + x.used, 0);
  const ov = bg.over[0], sp = bg.spare.find(([c]) => (!ov || c !== ov[0]) && c !== 'anak') || bg.spare.find(([c]) => !ov || c !== ov[0]);
  const warn = ov ? `<div class="row" style="gap:12px;padding:14px 18px;border-radius:18px;background:var(--warning-tint);flex-wrap:wrap">${ic('triangle-alert', 20, 2, ' style="color:var(--warning)"')}<p style="font-size:15px;line-height:21px;flex:1"><b>${esc(CAT[ov[0]][0])} udah lewat ${rb(ov[1] - ov[2])}.</b>${sp ? ` Mau ambil dari ${esc(CAT[sp[0]][0].toLowerCase())} yang masih sisa ${rb(sp[2] - sp[1])}?` : ''}</p>${sp ? `<button type="button" class="btn s sm" style="background:var(--surface)" data-act="geserFill" data-from="${sp[0]}" data-to="${ov[0]}" data-a="${Math.ceil((ov[1] - ov[2]) / 5000) * 5000}">Geser</button>` : ''}</div>` : '';
  const worst = Object.values(bg.g).flatMap((x) => x.cats).filter((c) => c[2]).sort((a, b) => b[1] / b[2] - a[1] / a[2])[0];
  const stc = (r) => r > 1 ? 'var(--critical)' : r >= .8 ? 'var(--warning)' : 'var(--positive)';
  const gcard = (g) => { const x = bg.g[g]; if (!x) return ''; const [name, col] = GROUP[g];
    return `<div class="card" style="display:grid;gap:12px"><div class="row" style="gap:8px"><span class="dot" style="--c:${col};width:10px;height:10px"></span><b style="flex:1;min-width:0;font-size:17px;overflow-wrap:anywhere">${name}</b><span class="num" style="font-weight:600;white-space:nowrap">${!x.cap ? '<span class="cap">nunggu uang masuk</span>' : x.cap - x.used >= 0 ? `${rb(x.cap - x.used)} <span class="cap">lagi</span>` : `<span class="out">lewat ${rb(x.used - x.cap)}</span>`}</span></div>${x.cap ? pbar(x.used / x.cap, stc(x.used / x.cap)) : pbar(0, 'var(--ink-3)')}`
      + `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">` + (g === 'keluarga' && isFam() ? x.cats.slice().sort((a, b) => (b[0] === 'anak') - (a[0] === 'anak')) : x.cats).map(([c, u, k]) => { const wait = !k, over = !wait && u > k;
        return `<div style="min-width:0;display:grid;gap:8px;align-content:start;padding:12px 14px;border-radius:14px;background:var(--bg)"><div class="row" style="gap:10px;min-width:0">${tile(c, 28)}<span style="flex:1;min-width:0;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(CAT[c][0])}</span></div><div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap"><b class="num${over ? ' out' : ''}" style="font-size:20px;line-height:24px;letter-spacing:-.01em;white-space:nowrap">${wait ? 'Nunggu' : over ? rb(u - k) : rb(k - u)}</b><span class="cap">${wait ? 'uang masuk' : over ? 'lewat budget' : 'sisa'}</span></div><div style="position:relative;height:6px;border-radius:999px;background:var(--fill)"><i style="position:absolute;left:0;top:0;bottom:0;width:${wait ? 0 : Math.min(100, u / k * 100).toFixed(1)}%;border-radius:999px;background:${wait ? 'var(--ink-3)' : stc(u / k)}"></i></div><span class="cap num" style="overflow-wrap:anywhere">Kepake ${rb(u)}${wait ? '' : ` dari ${rb(k)}`}</span></div>`; }).join('')
      + (g === 'keluarga' && isFam() && (prof().anak || 0) > 0 && !S.budget.anak ? `<button type="button" data-act="setr" data-k="b.edit" data-v="1" style="min-width:0;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;border:0;font:inherit;text-align:left;cursor:pointer;background:none;box-shadow:inset 0 0 0 1.5px var(--separator)">${tile('anak', 28)}<span style="flex:1;min-width:0"><b style="font-size:14px;display:block">Anak &amp; sekolah</b><span class="cap">Belum ada budget. Atur</span></span></button>` : '') + '</div></div>'; };
  const billSum = S.bills.filter((b) => !b.done).reduce((a, b) => a + b.amt, 0);
  const tagihan = `<a class="card" href="#kewajiban" style="display:flex;align-items:center;gap:12px">${itile('lock', '#257de0', 40)}<div style="flex:1"><b>Tagihan &amp; cicilan</b><p class="cap">${rb(billSum)} sebulan, udah dikunci di Kewajiban. Nggak perlu dibudget.</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`;
  const edit = UI['b.edit'];
  const body = edit ? card(`<div class="between"><h2 class="h3">Atur budget per kategori</h2><span class="cap">Kosongin kalau nggak mau dibudget</span></div>`
    + ['pokok', 'gaya', 'keluarga'].map((g) => `<p class="sec-t" style="padding:4px 0 0">${GROUP[g][0]}</p>` + OUT_CATS.filter((c) => CAT[c][3] === g).map((c) => { if (UI['b.' + c] == null) UI['b.' + c] = String(S.budget[c] || ''); return `<div class="row" style="gap:10px">${tile(c, 32)}<b style="flex:1;font-size:15px;font-weight:500">${esc(CAT[c][0])}</b><div style="width:170px">${moneyIn('b.' + c, '0', false, 'Budget ' + CAT[c][0])}</div></div>`; }).join('')).join('')
    + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { act: 'setr', data: { k: 'b.edit', v: '' }, style: 'width:auto;padding:0 22px' })}${btn('Simpan budget', 'p', { act: 'bSave', style: 'width:auto;padding:0 22px' })}</div>`, 'c8')
    : `<div class="c8" style="display:grid;gap:20px;align-content:start;min-width:0">${gcard('pokok')}${gcard('gaya')}${gcard('keluarga')}${tagihan}</div>`;
  return head('Budget', `Periode ${p.name} · hari ke-${day} dari ${p.len}`, btn('Atur budget', 's sm', { icon: 'sliders-horizontal', is: 16, act: 'setr', data: { k: 'b.edit', v: '1' } }))
    + warn + ntCard() + '<div class="g12">'
    + card(`<div class="st3">${stat('Total budget', rp(tot))}${stat('Udah kepake', rp(used))}${stat(`Sisa ${p.left} hari`, rp(Math.max(0, tot - used)), '', tot - used < 0 ? 'out' : '')}</div>${pbar(used / tot, used > tot ? 'var(--critical)' : used / tot > day / p.len + .05 ? 'var(--warning)' : 'var(--positive)', day / p.len)}<div class="row cap" style="gap:14px;flex-wrap:wrap"><span class="row" style="gap:6px">${sq('var(--positive)')}Aman</span><span class="row" style="gap:6px">${sq('var(--warning)')}Hampir habis / agak ngebut</span><span class="row" style="gap:6px">${sq('var(--critical)')}Lewat</span></div>`
      + `<p class="cap">Udah kepake ${Math.round(used / tot * 100)}%, periodenya baru jalan ${Math.round(day / p.len * 100)}% (garis kecil). ${used / tot > day / p.len + .05 ? 'Agak ngebut, tapi masih bisa dikejar.' : 'Masih santai, mantap.'}</p>`, 'c8', 'align-self:stretch')
    + (worst ? card(`<p class="sub">Paling boros</p><div class="row" style="gap:12px">${tile(worst[0], 44)}<div style="flex:1"><b style="font-size:17px">${esc(CAT[worst[0]][0])}</b><p class="cap">${rb(worst[1])} dari ${rb(worst[2])}</p></div></div><p class="cap">${Math.round(worst[1] / worst[2] * 100)}% budgetnya udah kepake.</p>`, 'c4', 'align-self:stretch') : '')
    + body + card(geserForm(), 'c4', '', 'section') + '</div>';
};
function geserForm() {
  const cats = Object.keys(S.budget), from = val('g.from', cats.find((c) => c === 'pribadi') || cats[0]), to = val('g.to', cats.find((c) => c !== from && c === 'jajan') || cats.find((c) => c !== from));
  const side = (lbl, k, c, other) => `<label style="position:relative;display:grid;gap:8px;padding:12px 14px;border-radius:16px;background:var(--bg);cursor:pointer"><span class="lbl" style="margin:0">${lbl}</span><div class="row" style="gap:12px">${tile(c, 40)}<b style="flex:1;font-size:16px">${esc(CAT[c][0])}</b>${ic('chevron-down', 20, 2, ' style="color:var(--ink-3)"')}</div>`
    + `<div class="row cap num" data-live="gs-${k}" style="gap:6px"></div><select class="cover" data-act="setr" data-k="${k}" aria-label="${lbl}">${cats.filter((x) => x !== other).map((x) => `<option value="${x}"${x === c ? ' selected' : ''}>${esc(CAT[x][0])}</option>`).join('')}</select></label>`;
  LIVE['gs-g.from'] = () => { const a = numIn(val('g.a')); return `Budget ${rb(S.budget[from])} ${ic('arrow-right', 14, 2.2)} <b style="color:var(--ink)">${rb(S.budget[from] - a)}</b>`; };
  LIVE['gs-g.to'] = () => { const a = numIn(val('g.a')); return `Budget ${rb(S.budget[to])} ${ic('arrow-right', 14, 2.2)} <b style="color:var(--ink)">${rb(S.budget[to] + a)}</b>`; };
  setTimeout(refreshLive, 0);
  return `<div id="geser">${ct('Geser budget')}<p class="cap" style="margin-top:2px">Total budget nggak berubah, cuma dipindah.</p></div>`
    + `<div style="display:grid;gap:8px;position:relative">${side('Ambil dari', 'g.from', from, to)}${side('Kasih ke', 'g.to', to, from)}<span class="swap" style="pointer-events:none">${ic('arrow-down', 18, 2.2)}</span></div>`
    + fld('Berapa?', moneyIn('g.a', '0', true, 'Nominal geser') + `<div style="display:flex;gap:6px;flex-wrap:wrap">${[[25000, '25rb'], [50000, '50rb'], [100000, '100rb'], [S.budget[from], 'Semua']].map(([v, t]) => `<button type="button" class="pill${+val('g.a') === v ? ' on' : ''}" data-act="pick" data-k="g.a" data-v="${v}" data-money="1">${t}</button>`).join('')}</div>`)
    + live('gb', () => { const a = numIn(val('g.a')); return a > S.budget[from] ? `<p class="cap out" style="font-weight:600">Budget ${esc(CAT[from][0].toLowerCase())} cuma ${rb(S.budget[from])}</p>` + btn('Geser', 'p', { disabled: true }) : btn(a ? `Geser ${rp(a)}` : 'Geser', 'p', { act: 'geser', disabled: !a }); }, 'div', ' style="display:grid;gap:8px"');
}
ACT.geserFill = (el) => { UI['g.from'] = el.dataset.from; UI['g.to'] = el.dataset.to; UI['g.a'] = el.dataset.a; rerender(); document.getElementById('geser')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
ACT.geser = () => {
  const cats = Object.keys(S.budget), from = val('g.from', cats.find((c) => c === 'pribadi') || cats[0]), to = val('g.to', cats.find((c) => c !== from && c === 'jajan') || cats.find((c) => c !== from)), a = numIn(val('g.a'));
  S.budget[from] -= a; S.budget[to] += a; save(); UI['g.a'] = '';
  toast(`${rb(a)} digeser dari ${esc(CAT[from][0].toLowerCase())} ke ${esc(CAT[to][0].toLowerCase())}`, () => { S.budget[from] += a; S.budget[to] -= a; }); return 'render';
};
ACT.bSave = () => {
  const before = { ...S.budget };
  OUT_CATS.forEach((c) => { if (UI['b.' + c] == null) return; const v = numIn(UI['b.' + c]); if (v) S.budget[c] = v; else delete S.budget[c]; });
  save(); UI = {}; toast('Budget kesimpen', () => { S.budget = before; }); return 'render';
};

// ---------- Laporan ----------
function packBubbles(items, W_, H_) {
  const max = Math.max(...items.map((x) => x.v)), k = Math.min(W_, H_) * .24 / Math.sqrt(max), placed = [];
  items.forEach((it) => {
    const r = Math.max(14, Math.sqrt(it.v) * k);
    if (!placed.length) { placed.push({ ...it, x: W_ / 2, y: H_ / 2, r }); return; }
    let best = null;
    for (const p of placed) for (let a = 0; a < 360; a += 10) {
      const x = p.x + (p.r + r + 3) * Math.cos(a * Math.PI / 180), y = p.y + (p.r + r + 3) * Math.sin(a * Math.PI / 180);
      if (x - r < 2 || x + r > W_ - 2 || y - r < 2 || y + r > H_ - 2) continue;
      if (placed.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 2)) continue;
      const d = Math.hypot(x - W_ / 2, y - H_ / 2); if (!best || d < best.d) best = { x, y, d };
    }
    if (best) placed.push({ ...it, x: best.x, y: best.y, r });
  });
  return placed;
}
const SHORT = { makan: 'Makan', jajan: 'Jajan', belanja: 'Belanja', pribadi: 'Pribadi', kirim: 'Keluarga', transport: 'Transport', rawat: 'Rawat diri', hobi: 'Hobi', sehat: 'Sehat', pulsa: 'Pulsa', hadiah: 'Kondangan', anak: 'Anak', tagihan: 'Tagihan', langganan: 'Langganan' };
function bubbles(cs, W_ = 330, H_ = 270) {
  const items = Object.entries(cs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([c, v]) => ({ c, v }));
  if (!items.length) return '<p class="cap" style="text-align:center;padding:40px 0">Belum ada pengeluaran di periode ini.</p>';
  const pl = packBubbles(items, W_, H_);
  const s = pl.map((b) => { const g = CAT[b.c][3], col = VIZ[g] || '#999', light = g === 'pokok' || g === 'gaya';
    const big = b.r > 34; return `<g><title>${esc(CAT[b.c][0])}: ${rp(b.v)}</title><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" fill="${col}"/>`
      + (b.r > 22 ? `<text x="${b.x.toFixed(1)}" y="${(b.y + (big ? -2 : 4)).toFixed(1)}" text-anchor="middle" font-size="${big ? 13 : 11}" font-weight="700" fill="${light ? '#111113' : '#fff'}">${SHORT[b.c] || CAT[b.c][0].split(' ')[0]}</text>` : '')
      + (big ? `<text x="${b.x.toFixed(1)}" y="${(b.y + 14).toFixed(1)}" text-anchor="middle" font-size="12" fill="${light ? '#111113' : '#fff'}" opacity=".85">${rb(b.v)}</text>` : '') + '</g>'; }).join('');
  return `<svg width="${W_}" height="${H_}" viewBox="0 0 ${W_} ${H_}" role="img" aria-label="Pengeluaran per kategori, ukuran lingkaran sebanding nominal" style="display:block;margin:0 auto;max-width:100%;height:auto">${s}</svg>`;
}
function sankey(flows, inc, SW = 620, SH = 440, fs = 14) {
  flows = flows.filter((f) => f[2] > 0);
  const top = 30, gap = 8, total = flows.reduce((a, f) => a + f[2], 0) || 1, sc = (SH - top - 8 - gap * (flows.length - 1)) / total;
  const x0 = 8, nw = 14, x1 = SW - (SW > 400 ? 210 : 150);
  let sy = top, ty = top, paths = '', nodes = ''; const labels = [];
  flows.forEach(([g, n, v]) => { const h = v * sc, col = VIZ[g], mx = (x0 + nw + x1) / 2;
    paths += `<path d="M${x0 + nw},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ty.toFixed(1)} ${x1},${ty.toFixed(1)} L${x1},${(ty + h).toFixed(1)} C${mx.toFixed(1)},${(ty + h).toFixed(1)} ${mx.toFixed(1)},${(sy + h).toFixed(1)} ${x0 + nw},${(sy + h).toFixed(1)} Z" fill="${col}" opacity=".32"/>`;
    nodes += `<rect x="${x1}" y="${ty.toFixed(1)}" width="${nw}" height="${Math.max(h, 3).toFixed(1)}" rx="3" fill="${col}"/>`;
    labels.push([ty + h / 2, n, v]); sy += h; ty += h + gap; });
  const lh = fs * 2.6;
  for (let i = 1; i < labels.length; i++) labels[i][0] = Math.max(labels[i][0], labels[i - 1][0] + lh);
  if (labels.length) labels[labels.length - 1][0] = Math.min(labels[labels.length - 1][0], SH - 14);
  for (let i = labels.length - 2; i >= 0; i--) labels[i][0] = Math.min(labels[i][0], labels[i + 1][0] - lh);
  const lab = labels.map(([y, n, v]) => `<text x="${x1 + nw + 10}" y="${(y - 3).toFixed(1)}" font-size="${fs}" font-weight="600" fill="var(--ink)">${esc(n)}</text><text x="${x1 + nw + 10}" y="${(y + fs).toFixed(1)}" font-size="${fs - 1}" fill="var(--ink-2)">${rb(v)} · ${Math.round(v / total * 100)}%</text>`).join('');
  return `<svg width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Alur uang ${rb(inc)} ke ${flows.length} pos"><text x="${x0}" y="18" font-size="${fs}" font-weight="700" fill="var(--ink)">Masuk ${rb(inc)}</text><rect x="${x0}" y="${top}" width="${nw}" height="${(total * sc).toFixed(1)}" rx="3" fill="var(--ink)"/>${paths}${nodes}${lab}</svg>`;
}
PAGES.laporan = () => {
  const back = +val('l.per', 0), P = back ? period(addD(period().start, -1)) : period();
  const J = jatah(), T = today(), end = back ? P.next : addD(T, 1);
  const days = []; for (let d = new Date(P.start); d < end; d = addD(d, 1)) days.push({ d: new Date(d), v: spentBy(d, addD(d, 1)) });
  const lewat = days.filter((x) => x.v > J.daily), aman = days.length - lewat.length;
  const off = (P.start.getDay() + 6) % 7, cells = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => `<span style="font-size:11px;font-weight:600;color:var(--ink-3);text-align:center">${d}</span>`).join('')
    + '<span></span>'.repeat(off) + Array.from({ length: P.len }, (_, k) => { const d = addD(P.start, k), x = days[k];
      const base = 'height:36px;border-radius:10px;display:grid;place-items:center;font-size:13px;font-weight:600;position:relative;font-variant-numeric:tabular-nums;';
      if (!x) return `<span style="${base}box-shadow:inset 0 0 0 1px var(--separator);color:var(--ink-3)">${d.getDate()}</span>`;
      const over = x.v > J.daily, now = sameD(d, T);
      return `<span title="${dm(d)}: ${rp(x.v)}" style="${base}background:var(--${over ? 'critical' : 'positive'}-tint);color:var(--${over ? 'critical' : 'positive'})${now ? ';box-shadow:inset 0 0 0 2px var(--ink)' : ''}">${d.getDate()}${over ? `<span style="position:absolute;bottom:2px;line-height:0">${ic('arrow-up', 10, 3)}</span>` : ''}</span>`; }).join('');
  const legend = `<div class="row cap" style="gap:14px;justify-content:center;flex-wrap:wrap"><span class="row" style="gap:5px"><i style="width:12px;height:12px;border-radius:4px;background:var(--positive-tint);box-shadow:inset 0 0 0 1px var(--positive)"></i>Aman</span><span class="row" style="gap:5px"><i style="width:12px;height:12px;border-radius:4px;background:var(--critical-tint);box-shadow:inset 0 0 0 1px var(--critical)"></i>Lewat jatah</span><span class="row" style="gap:5px"><i style="width:12px;height:12px;border-radius:4px;box-shadow:inset 0 0 0 1px var(--separator)"></i>Belum</span></div>`;
  const od = overDays(days, J.daily);
  const cal = card(`<div><p class="sub">Jatah harianmu aman</p><p style="font-weight:700;font-size:30px;line-height:36px;letter-spacing:-.02em">${aman} dari ${days.length} hari</p></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">${cells}</div>${legend}`
    + (od.top.length ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--fill)">${ic('lightbulb', 18, 2, ' style="color:var(--warning)"')}<p style="font-size:14px;line-height:19px;flex:1">Lewatnya paling sering hari ${od.top.join(' sama ')}. Coba siapin jatah lebih buat hari itu.</p></div>` : ''), 'c5');
  const cs = {}; txIn(P.start, P.next).filter(isSpend).forEach((x) => { cs[x.cat] = (cs[x.cat] || 0) + x.a; });
  const PP = period(addD(P.start, -1)), csp = {}; txIn(PP.start, addD(PP.start, days.length)).filter(isSpend).forEach((x) => { csp[x.cat] = (csp[x.cat] || 0) + x.a; });
  const tot = Object.values(cs).reduce((a, v) => a + v, 0);
  const topcat = Object.entries(cs).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c, v]) => { const d = csp[c] != null ? Math.round((v - csp[c]) / 1000) : null;
    return li(tile(c, 36), esc(CAT[c][0]), `${Math.round(v / tot * 100)}% dari total`, `<span class="v num" style="font-size:15px">${rp(v)}${d == null ? '<small>baru</small>' : d > 0 ? `<small>${ic('arrow-up', 11, 2.6)} Rp${d}rb</small>` : d < 0 ? `<small>${ic('arrow-down', 11, 2.6)} Rp${-d}rb</small>` : '<small>sama</small>'}</span>`); }).join('');
  const gleg = [['pokok', 'Pokok'], ['gaya', 'Gaya hidup'], ['keluarga', 'Keluarga']].map(([g, n]) => `<span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:50%;background:${VIZ[g]}"></i>${n}</span>`).join('');
  const bub = card(ct('Ke mana uangmu') + `<div class="g2" style="align-items:center"><div style="display:grid;gap:10px">${bubbles(cs)}<div class="row cap" style="gap:14px;justify-content:center">${gleg}</div></div>${lst(topcat)}</div>`
    + '<p class="cap">Di luar kewajiban kayak kos sama cicilan. Arahin kursor ke lingkaran buat liat nominalnya.</p>', 'c7');
  const all = txIn(P.start, P.next), inc = all.filter((x) => x.k === 'in' && !x.target).reduce((a, x) => a + x.a, 0) || S.user.income;
  const grp = (g) => all.filter((x) => isSpend(x) && CAT[x.cat][3] === g).reduce((a, x) => a + x.a, 0);
  const bills = all.filter((x) => x.k === 'out' && x.bill).reduce((a, x) => a + x.a, 0) + grp('tagihan');
  const saved = all.filter((x) => x.target && !x.wd).reduce((a, x) => a + x.a, 0) + S.targets.reduce((a, t) => a + (back ? 0 : t.reserved || 0), 0);
  const used = grp('pokok') + bills + grp('gaya') + grp('keluarga') + saved;
  const flows = [['pokok', 'Kebutuhan pokok', grp('pokok')], ['tagihan', 'Tagihan & cicilan', bills], ['gaya', 'Gaya hidup', grp('gaya')], ['sisa', back ? 'Sisa' : 'Sisa, belum kepake', Math.max(0, inc - used)], ['tabung', 'Ditabung', saved], ['keluarga', 'Keluarga & sosial', grp('keluarga')]];
  const sisa = Math.max(0, inc - used), tg = S.targets.find((t) => t.saved < t.price);
  const alur = card(ct('Alur uang dari gaji') + `<div class="only-l fit">${sankey(flows, inc)}</div><div class="only-s fit">${sankey(flows, inc, 340, 380, 12)}</div>`
    + (sisa && tg && !back ? `<div class="row" style="gap:12px;padding:12px 14px;border-radius:16px;background:var(--bg);flex-wrap:wrap">${itile(tg.icon, tg.color, 40)}<p style="flex:1;font-size:14px;line-height:19px">Sisa ${rb(sisa)}. Mau sebagian dipindah ke ${esc(tg.name)}?</p><a class="btn s sm" style="background:var(--surface)" href="#target-${tg.id}">Pindahin</a></div>` : ''), 'c7');
  const dots = days.map((x) => `<i style="width:14px;height:14px;border-radius:50%;background:${x.v > J.daily ? 'var(--critical)' : '#1a7a3a'}"></i>`).join('') + Array.from({ length: P.len - days.length }, () => '<i style="width:14px;height:14px;border-radius:50%;background:rgba(17,17,19,.14)"></i>').join('');
  const hemat = Object.entries(cs).filter(([c]) => csp[c]).map(([c, v]) => [c, (csp[c] - v) / csp[c]]).sort((a, b) => b[1] - a[1])[0];
  let streak = 0, bestS = 0; days.forEach((x) => { streak = x.v > J.daily ? 0 : streak + 1; bestS = Math.max(bestS, streak); });
  const dd = S.targets[0], hide = val('l.hide', true) !== false;
  const rcard = `<div id="rapor" style="border-radius:28px;padding:22px 20px;background:linear-gradient(160deg,#eac6b8 0%,#faf6ed 55%,#f2e3d6 100%);color:#111113;display:grid;gap:16px;box-shadow:var(--shadow-card)">`
    + `<div class="between"><b style="font-size:13px;letter-spacing:.08em">RAPOR ${P.name.toUpperCase()}</b><span style="font-size:12px;font-weight:600;opacity:.7">gaboncosplis</span></div>`
    + `<div><p style="font-size:16px;font-weight:600">${esc(S.user.name)} aman jajan</p><p style="font-weight:800;font-size:64px;line-height:64px;letter-spacing:-.04em">${aman}<span style="font-size:28px;opacity:.6">/${days.length} hari</span></p></div>`
    + `<div style="display:grid;grid-template-columns:repeat(10,14px);gap:7px">${dots}</div><div style="display:grid;gap:10px">`
    + (hemat && hemat[1] > 0 ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.6)">${tile(hemat[0], 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>Paling hemat: ${esc(CAT[hemat[0]][0].toLowerCase())}</b><br>Turun ${Math.round(hemat[1] * 100)}% dari ${PP.name}${hide ? '' : `, sekarang ${rb(cs[hemat[0]])}`}</p></div>` : '')
    + `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.6)">${itile('flame', '#E8590C', 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>${bestS} hari aman berturut-turut</b><br>Rekor terpanjang periode ini</p></div>`
    + (dd ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.6)">${itile(dd.icon, dd.color, 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>${esc(dd.name)} ${Math.round(dd.saved / dd.price * 100)}%</b><br>${hide ? (targetPlan(dd).ahead >= 0 ? 'Lebih cepet dari rencana' : 'Masih dikejar') : `${rb(dd.saved)} dari ${rb(dd.price)}`}</p></div>` : '') + '</div></div>';
  const rapor = card(ct('Rapor bulan ini', '<span class="cap">Siap dibagiin</span>') + rcard
    + `<div class="row" style="gap:12px">${sw(hide, 'raporHide', 'Sembunyiin nominal')}<span style="flex:1"><b style="font-size:15px">Sembunyiin nominal</b><br><span class="cap">Yang keliatan cuma hari sama persen</span></span></div>`
    + `<div class="grid2" style="gap:8px">${btn('Simpan gambar', 's', { icon: 'download', act: 'raporSave' })}${btn('Salin teksnya', 'p', { icon: 'clipboard-copy', act: 'raporShare' })}</div>`, 'c5');
  const prevDays = Array.from({ length: PP.len }, (_, k) => ({ d: addD(PP.start, k), v: spentBy(addD(PP.start, k), addD(PP.start, k + 1)) }));
  let acc = 0; const cum = days.map((x) => (acc += x.v)); acc = 0; const cumP = prevDays.map((x) => (acc += x.v));
  const spendT = cum[cum.length - 1] || 0, prevSame = cumP[Math.min(days.length, cumP.length) - 1] || 0, dlt = spendT - prevSame;
  const avg = Math.round(spendT / Math.max(1, days.length)), proj = back ? spendT : avg * P.len, totB = Object.values(S.budget).reduce((a, v) => a + v, 0);
  const kpi = card(`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:18px">${stat('Uang masuk', rp(inc), 'Gaji, freelance, dan lainnya', 'in')}`
    + `${stat('Jajan & kebutuhan', rp(spendT), prevSame ? `${dlt > 0 ? 'Naik' : 'Turun'} ${rb(Math.abs(dlt))} dari ${PP.name} di hari yang sama` : 'Di luar kewajiban', 'out')}`
    + `${stat('Rata-rata sehari', rp(avg), `Jatah sekarang ${rp(J.daily)}`, avg > J.daily ? 'out' : '')}`
    + `${stat(back ? 'Total periode' : 'Perkiraan sampai gajian', rb(proj), totB ? `Budget ${rb(totB)}, ${proj > totB ? 'bisa lewat ' + rb(proj - totB) : 'sisa sekitar ' + rb(totB - proj)}` : '')}</div>`, '', 'grid-column:1/-1');
  const cumC = card(ct('Pengeluaran numpuk', `<span class="cap">Dibanding ${PP.name}</span>`) + `<div class="only-l fit">${cumLine(cum, cumP.map((x) => x), P.len, totB, 620, 250, 12)}</div><div class="only-s fit">${cumLine(cum, cumP, P.len, totB, 340, 200, 10)}</div>`
    + `<div class="row cap" style="gap:14px;flex-wrap:wrap"><span class="row" style="gap:6px">${sq('var(--brand-mark)')}Periode ${P.name}</span><span class="row" style="gap:6px">${sq('var(--ink-3)')}Periode ${PP.name}</span><span class="row" style="gap:6px"><i style="width:16px;border-top:2px dashed var(--ink-3);display:inline-block"></i>Laju budget</span></div>`
    + `<p class="cap">${spendT > totB * days.length / P.len ? 'Garis biru di atas laju budget, artinya lagi agak ngebut.' : 'Garis biru di bawah laju budget, masih aman.'}</p>`, 'c8');
  const dw = [0, 0, 0, 0, 0, 0, 0], dn = [0, 0, 0, 0, 0, 0, 0];
  [...days, ...prevDays].forEach((x) => { const i = (x.d.getDay() + 6) % 7; dw[i] += x.v; dn[i]++; });
  const dav = dw.map((v, i) => dn[i] ? Math.round(v / dn[i]) : 0), hi = dav.indexOf(Math.max(...dav)), lo = dav.indexOf(Math.min(...dav));
  const DN = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const dowC = card(ct('Rata-rata per hari') + `<div class="fit">${dowBars(dav, J.daily)}</div>`
    + `<p class="cap">Paling boros hari ${DN[hi]} (${rb(dav[hi])}), paling hemat ${DN[lo]} (${rb(dav[lo])}). Garis putus-putus = jatah harian.</p>`, 'c4');
  const wsp = {}; txIn(P.start, P.next).filter(isSpend).forEach((x) => { wsp[x.w] = (wsp[x.w] || 0) + x.a; });
  const wl = Object.entries(wsp).sort((a, b) => b[1] - a[1]);
  const wsC = card(ct('Kepake dari dompet mana') + (wl.length ? `<div style="display:grid;gap:14px">${wl.map(([id, v]) => hbar(wlogo(id, 32), esc(W(id)?.name || 'Dompet dihapus'), v, wl[0][1], 'var(--brand-mark)', `${rb(v)} · ${Math.round(v / (spendT || 1) * 100)}%`)).join('')}</div>` : '<p class="cap">Belum ada.</p>'), '', 'flex:1');
  const big5 = txIn(P.start, P.next).filter(isSpend).sort((a, b) => b.a - a.a).slice(0, 5);
  const bigC = card(ct('Pengeluaran paling gede', more('Semua transaksi', '#transaksi')) + (big5.length ? lst(big5.map((x) => txRow(x, true)).join('')) : '<p class="cap">Belum ada.</p>'), '', 'grid-column:1/-1');
  const nav = `<div class="row" style="gap:8px"><button type="button" class="x" data-act="setr" data-k="l.per" data-v="1" aria-label="Periode sebelumnya"${back ? ' disabled style="opacity:.4"' : ''}>${ic('chevron-left', 18, 2.2)}</button><div style="text-align:center;min-width:170px"><b style="font-size:15px">Periode ${P.name}</b><p class="cap">${dm(P.start)} - ${dm(addD(P.next, -1))}</p></div><button type="button" class="x" data-act="setr" data-k="l.per" data-v="0" aria-label="Periode berikutnya"${back ? '' : ' disabled style="opacity:.4"'}>${ic('chevron-right', 18, 2.2)}</button></div>`;
  const lg = typeof langgananCard === 'function' ? langgananCard() || '' : ''; // tren 12 bulan, unduh PDF: pages6.js
  return head('Laporan', back ? 'Periode sebelumnya' : `Hari ke-${days.length} dari ${P.len} di periode ini`, nav + pdfBtn()) + `<div class="g12">${kpi}</div><div class="g12">${cal}${bub}</div><div class="g12" style="align-items:stretch">${cumC}${dowC}</div>${trenCard()}<div class="g12" style="align-items:stretch"><div class="c7" style="display:flex;flex-direction:column;gap:20px">${alur.replace('class="card c7"', 'class="card"')}${wsC}</div>${rapor}</div><div class="g12">${lg ? `<div class="c7">${bigC}</div><div class="c5">${lg}</div>` : bigC}</div>`;
};
ACT.raporHide = (el) => { UI['l.hide'] = el.checked; return 'render'; };
ACT.raporSave = () => toast('Di aplikasi aslinya, rapornya kesimpen jadi gambar. Di prototype ini belum', null, 'info');
ACT.raporShare = async () => { const t = `Rapor ${period().name}: aman jajan ${document.querySelector('#rapor p[style*="64px"]')?.textContent || ''}. Dicatat pakai Gaboncosplis`; try { await navigator.clipboard.writeText(t); toast('Teks rapor kesalin, tinggal tempel di chat', null, 'clipboard-check'); } catch (e) { toast('Browser nggak ngizinin nyalin otomatis', null, 'circle-alert'); } };

// ---------- Aset ----------
const AK = Object.fromEntries(Object.values(ASSET_KINDS).flatMap(([, ks]) => ks.map(([k, n, i, c]) => [k, { n, i, c }])));
PAGES.aset = (preview) => {
  if (!isPro() && preview !== 1) return asetLocked(); // paket Gratis: pratinjau buram + ajakan Pro (pages6.js)
  const NW = netWorth(), walletT = totalBal();
  const save_ = S.assets.filter((a) => ['tabungan', 'deposito'].includes(a.kind)), inv = S.assets.filter((a) => !['tabungan', 'deposito', 'kendaraan', 'properti', 'koleksi', 'piutang', 'lainnya'].includes(a.kind)), other = S.assets.filter((a) => ['kendaraan', 'properti', 'koleksi', 'piutang', 'lainnya'].includes(a.kind));
  const debts = S.bills.filter((b) => b.total && !b.done);
  const months = Array.from({ length: 6 }, (_, i) => addM(today(), i - 5));
  const series = months.map((_, i) => S.assets.reduce((a, x) => a + (x.hist ? x.hist[i] * 1e6 : x.val), 0) + walletT - debts.reduce((a, b) => { const paidThen = b.paid - (5 - i); return a + (paidThen < 0 ? 0 : b.amt * (b.total - paidThen)); }, 0));
  series[5] = NW.net;
  const trend = (W_, H_, fs) => { const mn = Math.min(0, ...series), mx = Math.max(...series) * 1.15, Lp = 10, Rp_ = 90, Tp = 20, Bp = 26, X = (i) => Lp + i * (W_ - Lp - Rp_) / 5, Y = (v) => Tp + (H_ - Tp - Bp) * (1 - (v - mn) / (mx - mn || 1));
    const pts = series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    return `<svg width="${W_}" height="${H_}" viewBox="0 0 ${W_} ${H_}" role="img" aria-label="Kekayaan bersih 6 bulan terakhir, sekarang ${rp(NW.net)}">`
      + [mn, (mn + mx) / 2, mx].map((v) => `<line x1="${Lp}" x2="${X(5).toFixed(1)}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--separator)"/>`).join('')
      + months.map((m, i) => `<text x="${X(i).toFixed(1)}" y="${H_ - 6}" text-anchor="${i ? 'middle' : 'start'}" font-size="${fs}" fill="var(--ink-3)">${BLN[m.getMonth()]}</text>`).join('')
      + `<polygon points="${X(0).toFixed(1)},${Y(mn).toFixed(1)} ${pts} ${X(5).toFixed(1)},${Y(mn).toFixed(1)}" fill="var(--ink)" opacity=".07"/><polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<circle cx="${X(5).toFixed(1)}" cy="${Y(series[5]).toFixed(1)}" r="5.5" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/><text x="${(X(5) + 12).toFixed(1)}" y="${(Y(series[5]) + 5).toFixed(1)}" font-size="${fs + 3}" font-weight="700" fill="var(--ink)">${rb(series[5])}</text></svg>`; };
  const dlt = series[5] - series[4];
  const arow = (a) => { const k = AK[a.kind] || AK.lainnya; return `<a class="li" href="#aset-tambah" data-act="asetEdit" data-id="${a.id}">${stile(k.i, k.c, 36)}<div class="m"><b>${esc(a.name)}</b><span>${esc(a.sub || k.n)}${!a.hist && a.cost ? ` · <b class="num ${a.val >= a.cost ? 'in' : 'out'}" style="font-size:inherit">${esc(a.gain)}</b>` : ''}</span></div>${a.hist ? spark(a.hist, true, a.gain || '') : ''}<span class="v num">${rp(a.val)}</span></a>`; };
  const sec = (t, sum, rows, cls = '') => `<div class="card" style="display:grid;gap:8px"><div class="between"><p class="sec-t" style="padding:0">${t}</p><span class="cap num ${cls}">${sum}</span></div>${rows ? lst(rows) : '<p class="cap">Belum ada.</p>'}</div>`;
  const has = NW.assets, owe = NW.debt;
  const balBar = (l, v, p, c, cls) => `<div style="display:grid;gap:6px"><div class="between"><span class="sub">${l}</span><b class="num ${cls}">${v}</b></div><div style="height:10px;border-radius:999px;background:var(--fill)"><i style="display:block;height:100%;width:${Math.max(2, p * 100).toFixed(0)}%;border-radius:999px;background:${c}"></i></div></div>`;
  const comp = [['Dompet', walletT, '#c9c9d1'], ...S.assets.map((a) => [a.name, a.val, (AK[a.kind] || AK.lainnya).c])].filter((x) => x[1] > 0);
  const compBar = `<div style="display:flex;height:44px;border-radius:12px;overflow:hidden;gap:2px">${comp.map(([n, v, c]) => `<i title="${esc(n)}: ${rp(v)}" style="flex:${v};background:${c}"></i>`).join('')}</div><div style="display:grid;gap:6px">${comp.map(([n, v, c]) => `<div class="row cap" style="gap:8px"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i><span style="flex:1">${esc(n)}</span><b class="num" style="color:var(--ink)">${Math.round(v / has * 100)}%</b></div>`).join('')}</div>`;
  return (preview === 1 ? '' : head('Aset', 'Kekayaan bersih = yang kamu punya dikurangin utang', btn('Tambah aset', 'p sm', { icon: 'plus', is: 16, href: '#aset-tambah' })))
    + '<div class="g12">' + card(`<div class="between" style="align-items:flex-start;flex-wrap:wrap"><div><p class="sub">Kekayaan bersih</p><p class="num" style="font-weight:700;font-size:40px;line-height:46px;letter-spacing:-.03em">${rp(NW.net)}</p><p class="cap">${series[5] > series[0] ? `Naik ${rb(series[5] - series[0])} dari ${BULAN[months[0].getMonth()]}. Mantap.` : 'Pelan-pelan ya, yang penting konsisten.'}</p></div>${badge(`${dlt >= 0 ? '+' : '-'}${rb(Math.abs(dlt))} bulan ini`, dlt >= 0 ? 'ok' : 'w', dlt >= 0 ? 'trending-up' : 'trending-down')}</div>`
      + `<div class="only-l fit">${trend(720, 260, 11)}</div><div class="only-s fit">${trend(340, 200, 10)}</div>`, 'c8 asetbg', 'align-self:stretch')
    + `<div class="c4" style="display:grid;gap:20px">` + card(balBar('Yang kamu punya', rp(has), 1, 'var(--positive)', 'in') + balBar('Utang yang masih jalan', '-' + rp(owe), has ? owe / has : 0, 'var(--critical)', 'out')) + card(ct('Isinya apa aja') + compBar) + '</div>'
    + `<div class="c4">${sec('Tabungan &amp; tunai', rp(walletT + save_.reduce((a, x) => a + x.val, 0)), li(stile('wallet', '#0B8A80', 36), 'Semua dompet', `${S.wallets.length} dompet harian`, `<span class="v num">${rp(walletT)}</span>`) + save_.map(arow).join(''))}</div>`
    + `<div class="c4">${sec('Investasi &amp; barang', rp([...inv, ...other].reduce((a, x) => a + x.val, 0)), [...inv, ...other].map(arow).join(''))}</div>`
    + `<div class="c4">${sec('Utang', '-' + rp(owe), debts.map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 36), esc(b.name), `sisa ${b.total - b.paid} dari ${b.total} bulan`, `<span class="v num out">-${rp(b.amt * (b.total - b.paid))}</span>`)).join(''), 'out')}</div>`
    + `</div><p class="cap">Nilai investasi kamu update sendiri, cukup sebulan sekali. Klik asetnya buat update. Utang ikut ke-update tiap kamu bayar cicilan.</p>`;
};
ACT.asetEdit = (el) => { ASET_EDIT = el.dataset.id; go('aset-tambah'); };
let ASET_EDIT = null;
const AS_INV = ['reksadana', 'saham', 'sbn', 'emas', 'kripto'];
const asPct = (v, m) => (v >= m ? '+' : '-') + (Math.abs(v - m) / m * 100).toFixed(1).replace('.', ',') + '%';
PAGES.asetTambah = () => {
  if (!isPro()) return asetLocked();
  const ed = ASET_EDIT && S.assets.find((a) => a.id === ASET_EDIT);
  if (ed && UI['as.k'] == null) { UI['as.k'] = ed.kind; UI['as.n'] = ed.name; UI['as.v'] = String(ed.val); UI['as.s'] = ed.sub || ''; UI['as.m'] = ed.cost ? String(ed.cost) : ''; }
  const k = val('as.k', 'reksadana'), inv = AS_INV.includes(k);
  const tiles = Object.values(ASSET_KINDS).map(([g, ks]) => `<div style="display:grid;gap:8px"><p class="sec-t" style="padding:0 4px">${g}</p><div class="grid3" style="gap:8px">${ks.map(([kk, n, i, c]) => `<button type="button" class="atile${k === kk ? ' on' : ''}" data-act="setr" data-k="as.k" data-v="${kk}" aria-pressed="${k === kk}" style="--c:${c}">${stile(i, c, 36)}<b>${n}</b></button>`).join('')}</div></div>`).join('');
  const lv = () => { const v = numIn(val('as.v')), n = val('as.n', '').trim(), m = inv ? numIn(val('as.m')) : 0, g = v - m;
    const box = m && v ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--${g >= 0 ? 'positive' : 'critical'}-tint, var(--fill))">${ic(g >= 0 ? 'trending-up' : 'trending-down', 18, 2, ` style="color:var(--${g >= 0 ? 'positive' : 'critical'});flex:none"`)}<p style="font-size:14px;line-height:19px;flex:1">${g >= 0 ? 'Lagi untung' : 'Lagi rugi'} <b class="num ${g >= 0 ? 'in' : 'out'}">${g >= 0 ? '+' : '-'}${rp(Math.abs(g))} (${asPct(v, m)})</b> dari modalmu.</p></div>` : '';
    return box + btn(ed ? `Simpan ${rp(v)}` : v && n ? `Tambah ${rp(v)}` : 'Tambah aset', 'p', { act: 'asSave', disabled: !v || !n }); };
  return head(ed ? 'Update aset' : 'Tambah aset', 'Apa aja yang kamu punya, biar kekayaanmu kehitung jujur.', '', ['Aset', '#aset'])
    + `<div class="g12">` + card(`<h2 class="h3">Jenisnya</h2>${tiles}`, 'c7')
    + card(fld('Namanya', textIn('as.n', 'misal: Reksadana pasar uang', 'Nama aset', { f: true, max: 28 })) + (inv ? fld('Modal yang udah kamu masukin', moneyIn('as.m', '0', false, 'Modal')) : '') + fld(inv ? 'Nilainya hari ini' : 'Nilainya sekarang', moneyIn('as.v', '0', true, 'Nilai aset'))
      + (inv ? `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('chart-line', 16, 2)}<span>Nilainya naik turun, jadi isi aja angka terakhir di aplikasinya. Nanti tinggal update kapan pun, untung ruginya dihitung dari modal.</span></p>` : '') + fld('Keterangan (boleh kosong)', textIn('as.s', 'misal: Di Bibit', 'Keterangan', { max: 28 }))
      + `<p class="cap row" style="gap:8px">${ic('info', 16, 2)}Utang nggak perlu ditambah di sini. Cicilan sama paylater otomatis keitung dari Kewajiban.</p>`
      + live('asv', lv, 'div', ' style="display:grid;gap:8px"') + (ed ? btn('Hapus aset ini', 'g', { act: 'asDel', style: 'color:var(--critical)' }) : ''), 'c5') + '</div>';
};
ACT.asSave = () => {
  const ed = ASET_EDIT && S.assets.find((a) => a.id === ASET_EDIT), v = numIn(val('as.v')), n = val('as.n', '').trim();
  const kind = val('as.k', ed ? ed.kind : 'reksadana'), m = AS_INV.includes(kind) ? numIn(val('as.m')) : 0;
  if (ed) { ed.kind = kind; ed.name = n; ed.sub = val('as.s', '').trim(); if (ed.hist) { ed.hist[5] = v / 1e6; } ed.val = v; if (m) { ed.cost = m; ed.gain = asPct(v, m); } else delete ed.cost; }
  else S.assets.push({ id: 'a' + uid(), kind, name: n, sub: val('as.s', '').trim(), val: v, ...(m ? { cost: m, gain: asPct(v, m) } : {}) });
  ASET_EDIT = null; save(); go('aset'); toast(ed ? `${esc(n)} di-update` : `${esc(n)} ditambah`);
};
ACT.asDel = () => { const i = S.assets.findIndex((a) => a.id === ASET_EDIT); const [a] = S.assets.splice(i, 1); ASET_EDIT = null; save(); go('aset'); toast(`${esc(a.name)} dihapus`, () => S.assets.splice(i, 0, a)); };
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#aset-tambah')) ASET_EDIT = null; });

// ---------- Cek dulu: pindah ke pages4.js ----------

// ---------- Mulai (onboarding): pindah ke pages3.js ----------

// ---------- Menu, Akun, Pro: sekarang di pages5.js ----------
// Warna aksen ini tetap di sini karena dipakai halaman lain juga.
const BLUSH = '#eac6b8', CREAM = '#faf6ed';
