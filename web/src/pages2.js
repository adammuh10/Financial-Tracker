/* Gaboncosplis: Target, Budget, Laporan, Aset, Cek dulu, Mulai, Menu, Akun, Pro */
'use strict';

// ---------- Target ----------
function tstatus(t) {
  const P = targetPlan(t);
  if (t.saved >= t.price) return badge('Kesampaian', 'ok', 'party-popper');
  if (!t.saved) return badge('Baru mulai', 'ok');
  return P.ahead >= 0 ? badge(P.ahead > 50000 ? `${rb(P.ahead)} di depan` : 'Sesuai rencana', 'ok') : badge(`Kurang ${rb(-P.ahead)}`, 'w');
}
function tcard(t, sel) {
  const P = targetPlan(t), duo = typeof duoT === 'function' && duoT(t.id);
  return `<a class="card" href="#target-${t.id}" style="display:grid;gap:10px${sel ? ';box-shadow:inset 0 0 0 2px var(--ink)' : ''}"${sel ? ' aria-current="true"' : ''}><div class="row" style="gap:8px 12px;flex-wrap:wrap">${duo ? `<span class="p5-fl">${itile(t.icon, t.color, 44)}<span class="p5-av b" style="width:24px;height:24px;font-size:11px">${esc((S.duo.name || '?')[0])}</span></span>` : itile(t.icon, t.color, 44)}<div style="flex:1 1 150px;min-width:0"><b style="font-size:17px">${esc(t.name)}</b><p class="cap">${my(t.due)} · ${rb(P.per)}/bln</p></div><span style="margin-left:auto;display:grid;gap:6px;justify-items:end">${lockedIds('target').has(t.id) ? lockNote('Baca-saja') : tstatus(t)}${duo ? duoChip() : ''}</span></div>`
    + `<div class="between"><b class="num" style="font-size:20px">${rp(t.saved)}</b><span class="cap num">dari ${rb(t.price)}</span></div>${pbar(Math.max(P.p, .02), t.color, t.saved ? P.frac : null)}</a>`;
}
function tchart(t, W_ = 700, H_ = 250, fs = 11) {
  // satu batang = isi target di akhir tiap bulan. Yang udah lewat solid, ke depan pudar (rencana) sampai nyentuh garis target
  const st = new Date(t.start), du = new Date(t.due), T = today(), P = targetPlan(t);
  const nM = Math.max(1, (du.getFullYear() - st.getFullYear()) * 12 + du.getMonth() - st.getMonth());
  const nowM = Math.min(nM, Math.max(0, (T.getFullYear() - st.getFullYear()) * 12 + T.getMonth() - st.getMonth()));
  const deps = t.deps || [], base = Math.max(0, t.saved - deps.reduce((a, d) => a + (d.wd ? -d.a : d.a), 0));
  const act = Array.from({ length: nowM + 1 }, (_, i) => { const end = addM(st, i + 1); return i === nowM ? t.saved : base + deps.filter((d) => new Date(d.t) < end).reduce((a, d) => a + (d.wd ? -d.a : d.a), 0); });
  const fut = Array.from({ length: nM - nowM }, (_, k) => Math.min(t.price, t.saved + (k + 1) * P.per));
  const vals = [...act, ...fut], n = vals.length, Lp = 2, Rp = 2, Tp = 30, Bp = 22, ph = H_ - Tp - Bp, max = Math.max(t.price, ...act) * 1.06;
  const slot = (W_ - Lp - Rp) / n, bw = Math.max(3, Math.min(18, slot * .62)), X = (i) => Lp + slot * (i + .5), Y = (v) => Tp + ph - Math.max(0, v) / max * ph;
  const ghost = 'color-mix(in srgb,var(--chart-1) 30%,transparent)', tw = (x) => x.length * fs * .6;
  let s = `<line x1="${Lp}" x2="${W_ - Rp}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" ${G_BASE}/>`;
  vals.forEach((v, i) => {
    const past = i <= nowM, x = X(i) - bw / 2;
    s += `<g><title>${i === nowM ? 'Sekarang' : past ? my(addM(st, i)) : 'Rencana ' + my(addM(st, i))}: ${rp(v)}</title><rect x="${f1(X(i) - slot / 2)}" y="${Tp}" width="${f1(slot)}" height="${f1(ph)}" fill="transparent"/>`
      + `<path d="${bpath(x, Y(v), bw, Y(0) - Y(v), Math.min(4, bw / 2))}" style="fill:${past ? 'var(--chart-1)' : ghost}"/></g>`;
  });
  // garis target di atas, labelnya di sisi yang batangnya masih pendek
  const tl = `Target ${rb(t.price)}`, right = nowM < n / 2;
  s += `<line x1="${Lp}" x2="${W_ - Rp}" y1="${f1(Y(t.price))}" y2="${f1(Y(t.price))}" ${G_REF}/>` + gt(right ? W_ - Rp : Lp, Y(t.price) - 8, tl, { a: right ? 'end' : 'start', fs });
  // label bulan: awal, sekarang (tebal), akhir. Yang ketabrak label "sekarang" dibuang
  const cl = my(addM(st, nowM)), cw = tw(cl), w0 = tw(my(st)), w1 = tw(my(du)), cx = Math.min(W_ - Rp - cw / 2, Math.max(Lp + cw / 2, X(nowM)));
  const showS = nowM > 0 && cx - cw / 2 > Lp + w0 + 8, showE = nowM < nM && cx + cw / 2 < W_ - Rp - w1 - 8;
  if (showS) s += gt(Lp, H_ - 5, my(st), { a: 'start', fs });
  if (showE) s += gt(W_ - Rp, H_ - 5, my(du), { a: 'end', fs });
  s += gt(cx, H_ - 5, cl, { a: 'middle', fs, b: 1 });
  const pl = t.saved >= t.price ? `Kesampaian ${rb(t.saved)}` : `${rb(t.saved)} sekarang`, pw = pl.length * (fs) * .58 + 14;
  s += gpill(Math.min(W_ - Rp - pw / 2, Math.max(Lp + pw / 2, X(nowM))), Math.max(fs, Y(t.saved) - fs - 6), pl, { fs, dark: 1, a: 'middle' });
  return gsvg(W_, H_, `${t.name}: ${rp(t.saved)} sekarang, rencana ${rp(t.price)} di ${myLong(t.due)}`, s, 'bars');
}
const tkeys = () => keys([['var(--chart-1)', 'Udah kekumpul'], ['color-mix(in srgb,var(--chart-1) 30%,transparent)', 'Rencana tiap bulan'], ['ref', 'Target']], 'margin-top:-4px');
PAGES.target = (id) => {
  const ts = S.targets, t = ts.find((x) => x.id === id) || (id ? null : ts[0]);
  const p = period(), thisM = ts.flatMap((x) => (x.deps || []).filter((d) => new Date(d.t) >= p.start && !d.wd)).reduce((a, d) => a + d.a, 0) + ts.reduce((a, x) => a + (x.reserved || 0), 0);
  const plan = ts.reduce((a, x) => a + (x.saved < x.price ? targetPlan(x).per : 0), 0);
  // kartu ringkasan pakai biru gamagerplis biar nggak nyatu sama latar wallpaper yang kebiruan
  const pct = Math.min(100, Math.max(0, plan ? thisM / plan * 100 : 0)).toFixed(1);
  const need = Math.ceil(rp(thisM).length * 16.9 + (5 + rb(plan).length) * 6.15 + 4); // lebar baris angka, buat nentuin muat nggak celengannya
  const list = `<div class="card flat p2-sv" style="--need:${need}px;display:grid;gap:10px;position:relative;overflow:hidden;background:${BLUE_CARD};color:var(--on-brand);box-shadow:inset 1.5px 1.5px 0 -.5px rgba(255,255,255,.55),inset 0 0 0 1px rgba(255,255,255,.14),0 18px 40px -18px rgba(var(--hero-rgb),.55)">${ilu('i-celengan', 84, { cls: 'p2-svk', eager: 1 })}<div class="row" style="gap:10px"><span style="width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none;${GLASS}">${ic('piggy-bank', 18, 2)}</span><p style="font-size:14px;font-weight:600;color:var(--on-hero-2)">Bulan ini udah kesisihin</p></div><p class="num"><b style="font-size:28px;line-height:30px">${rp(thisM)}</b> <span style="font-size:13px;color:var(--on-hero-2)">dari ${rb(plan)}</span></p><div style="position:relative;height:8px;border-radius:999px;background:rgba(255,255,255,.22)"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;border-radius:999px;background:linear-gradient(90deg,#eac6b8,#fff)"></i></div><p style="font-size:13px;color:var(--on-hero-2)">Sisanya disisihin pas gajian tanggal ${S.user.payday}.</p></div>`
    + ts.map((x) => tcard(x, t && x.id === t.id)).join('') + `<a class="card" href="#target-baru" style="display:flex;align-items:center;gap:12px;box-shadow:inset 0 0 0 2px var(--separator);background:none">${itile('plus', '#6B7280', 44)}<b style="flex:1">Bikin target baru</b>${canAdd('target') ? '' : proBadge()}${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`
    + (ts.length ? `<p class="cap row" style="gap:6px">${ic('info', 14, 2)}Garis kecil = posisi seharusnya hari ini.</p>` : '') + musimLink();
  const sub = `${ts.length} target · ${rb(ts.reduce((a, x) => a + x.saved, 0))} udah kekumpul`;
  const det = t ? tdetail(t) : card(emp({ ilu: id ? 'k-cari' : 'i-celengan', t: id ? 'Targetnya udah nggak ada' : 'Belum ada target', s: 'Mau nabung buat apa? Kita itungin sebulan perlu berapa.', act: [btn('Bikin target', 'p sm', { href: '#target-baru' })], flat: true, h: 96 }));
  return head('Target', sub, btn('Bikin target', t ? 's sm' : 'p sm', { icon: 'plus', is: 16, href: '#target-baru' }), id ? ['Target', '#target', 1] : null)
    + `<div class="g12"><div class="c4${id ? ' hide-s' : ''}" style="display:grid;gap:14px">${list}</div><div class="c8${id ? '' : ' hide-s'}">${det}</div></div>`;
};
function tdetail(t) {
  const P = targetPlan(t), done = t.saved >= t.price, lk = lockedIds('target').has(t.id); // lk: lewat batas Gratis, baca-saja
  const deps = (t.deps || []).slice(0, 4);
  const mode = val('ts.m', '');
  const form = lk ? targetLocked(t) : mode ? tsForm(t, mode) : `<div class="row" style="gap:10px;justify-content:flex-end;border-top:1px solid var(--separator);padding-top:14px">${btn('Ambil', 's', { style: 'width:auto;padding:0 22px', act: 'setr', data: { k: 'ts.m', v: 'ambil' } })}${btn('Setor ke target', 'p', { style: 'width:auto;padding:0 22px', act: 'setr', data: { k: 'ts.m', v: 'setor' } })}</div>`;
  return card(`<div class="row" style="gap:14px">${itile(t.icon, t.color, 56)}<div style="flex:1"><p class="h2">${esc(t.name)}</p><p class="sub">Target ${myLong(t.due)}${t.place ? ` · disimpen di ${esc(t.place)}` : ''}</p></div>${lk ? lockNote('Baca-saja') : `<button type="button" class="x" data-act="tDel" data-id="${t.id}" aria-label="Hapus target" style="width:40px;height:40px;border-radius:12px;color:var(--ink)">${ic('trash-2', 18)}</button>`}</div>`
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap"><div><p class="num" style="font-weight:700;font-size:34px;line-height:42px;letter-spacing:-.03em">${rp(t.saved)}</p><p class="cap num">dari ${rp(t.price)} · ${Math.round(P.p * 100)}%</p></div>${done ? badge('Udah kesampaian', 'ok', 'party-popper') : P.ahead >= 0 ? badge(t.saved ? `${rb(Math.max(0, P.ahead))} di depan rencana` : 'Baru mulai', 'ok', 'trending-up') : badge(`${rb(-P.ahead)} di belakang rencana`, 'w', 'trending-down')}</div>`
    + `<div class="only-l fit">${tchart(t)}</div><div class="only-s fit">${tchart(t, 340, 210, 10)}</div>${tkeys()}`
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
  const sug = `<div class="grid2" style="gap:8px">${TGT_ICONS.map(([i, c, n], k) => `<button type="button" class="kc${+ic_ === k ? ' on' : ''}" data-act="tbIcon" data-v="${k}" aria-pressed="${+ic_ === k}" style="min-height:52px;padding:8px 10px;background:var(--surface-2)">${itile(i, c, 32)}<b>${n}</b></button>`).join('')}</div>`;
  const num = (n) => `<span style="width:26px;height:26px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-size:13px;font-weight:700;flex:none">${n}</span>`;
  const right = () => {
    const price = numIn(val('tb.p')), have = numIn(val('tb.h')), name = val('tb.n', '').trim() || TGT_ICONS[+val('tb.i', '1')][2];
    if (!price) return `<div class="tb-empty" style="display:grid;gap:8px;justify-items:center;text-align:center;padding:30px 10px">${itile('calculator', '#6B7280', 48)}<b>Isi harganya dulu</b><p class="cap">Nanti kita kasih pilihan durasi, plus efeknya ke jatah harianmu.</p></div>`;
    const { os, c: co, sel, o } = durPick(price, have);
    const [i2, c2] = TGT_ICONS[+val('tb.i', '1')];
    const cic = S.bills.filter((b) => b.total && !b.done).map((b) => ({ b, end: addM(new Date(b.next), b.total - b.paid - 1) })).sort((a, b) => a.end - b.end)[0];
    let tip = '';
    if (cic && o) { const left = Math.max(0, price - have), monthsTo = Math.max(1, (cic.end.getFullYear() - today().getFullYear()) * 12 + cic.end.getMonth() - today().getMonth());
      const saved = Math.min(left, o.per * monthsTo), rest = left - saved, mm = Math.ceil(rest / (o.per + cic.b.amt)), done = addM(today(), monthsTo + mm), faster = o.m - (monthsTo + mm);
      if (faster > 0) tip = `<div class="card flat" style="display:flex;gap:10px;padding:12px 14px;background:var(--brand-tint);color:var(--ink);align-items:center">${ic('lightbulb', 20, 2, ' style="color:var(--warning)"')}<p style="font-size:14px;line-height:19px;flex:1">${esc(cic.b.name)} lunas ${myLong(cic.end)}. Kalau ${rb(cic.b.amt)}-nya dialihin ke sini, kebeli <b>${myLong(done)}</b>, ${faster} bulan lebih cepet.</p>${sw(val('tb.al', true) !== false, 'set', 'Alihin otomatis', { k: 'tb.al' })}</div>`; }
    return `<div class="row" style="gap:12px;padding:10px 12px;border-radius:14px;background:var(--surface-2)">${itile(i2, c2, 40)}<div style="flex:1"><b>${esc(name)}</b><p class="cap num">${rp(price)} · mulai dari ${rp(have)}</p></div></div>`
      + os.map((x) => `<button type="button" class="card flat dur${String(x.y) === sel ? ' on' : ''}" data-act="setr" data-k="tb.y" data-v="${x.y}" aria-pressed="${String(x.y) === sel}"><span class="radio${String(x.y) === sel ? ' on' : ''}"></span><div style="flex:1;display:grid;gap:2px;text-align:left"><div class="row" style="gap:8px"><b style="font-size:17px">${x.m / 12} tahun</b><span class="cap">${my(x.when)}</span></div><span style="font-size:14px;color:var(--ink-2)">${x.eff}</span></div><div style="display:grid;justify-items:end;gap:4px"><b class="num" style="font-size:16px">${rb(x.per)}<span class="cap">/bln</span></b>${x.b}</div></button>`).join('')
      + (() => { const on = sel === 'c' && co, cm = on ? co.m : '';
        return `<div class="card flat dur${on ? ' on' : ''}" style="cursor:default"><span class="radio${on ? ' on' : ''}"></span><div style="flex:1;display:grid;gap:4px;text-align:left"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:17px">Atur sendiri</b><label class="pill fpill">${on ? `${cm} bulan` : 'Pilih bulan'}${ic('chevron-down', 14, 2.2)}${selectBox('tb.m', [['', 'Pilih bulan'], ...Array.from({ length: 60 }, (_, i) => [String(i + 1), `${i + 1} bulan`])], cm, 'Berapa bulan', 'tbM')}</label>${on ? `<span class="cap">${my(co.when)}</span>` : ''}</div><span style="font-size:14px;color:var(--ink-2)">${on ? co.eff : 'Mau lebih cepet atau beda? Pilih sendiri, 1 sampai 60 bulan.'}</span></div>${on ? `<div style="display:grid;justify-items:end;gap:4px"><b class="num" style="font-size:16px">${rb(co.per)}<span class="cap">/bln</span></b>${co.b}</div>` : ''}</div>`; })()
      + tip + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { href: '#target', style: 'width:auto;padding:0 22px' })}${btn('Bikin target', 'p', { act: 'tbSave', style: 'width:auto;padding:0 22px' })}</div>`;
  };
  void icn; void col;
  return head('Target baru', 'Isi dua langkah ini, sisanya kita yang ngitung.', '', ['Target', '#target'])
    + `<div class="g12">` + card(`<div class="row" style="gap:10px">${num(1)}<h2 class="h3">Mau nabung buat apa?</h2></div>${sug}`
      + fld('Kasih nama', textIn('tb.n', 'misal: ' + nm, 'Nama target', { f: true, max: 24 })) + fld('Harganya kira-kira', moneyIn('tb.p', '0', false, 'Harga')) + fld('Udah ada tabungan buat ini?', moneyIn('tb.h', '0', false, 'Tabungan awal')), 'c5')
    + card(`<div class="row" style="gap:10px">${num(2)}<h2 class="h3">Mau kesampaian kapan?</h2></div>` + live('tbr', right, 'div', ' style="display:grid;gap:12px"'), 'c7 tb-r') + '</div>';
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
  // kategori lewat: alur dari kategori yang masih sisa ke yang lewat, tombol Geser selalu di kanan bawah
  const bwc = (c, lbl, v, cls) => `<div class="bw-c">${tile(c, 30)}<b class="bw-n">${esc(CAT[c][0])}</b><span class="bw-v num ${cls}">${lbl} ${rb(v)}</span></div>`;
  const warn = ov ? `<div class="bw"><div class="bw-h"><span class="bw-i">${ic('triangle-alert', 18, 2.2)}</span><b>${esc(CAT[ov[0]][0])} lewat ${rb(ov[1] - ov[2])}</b></div>`
    + (sp ? `<div class="bw-f">${bwc(sp[0], 'sisa', sp[2] - sp[1], 'in')}<span class="bw-ar">${ic('arrow-right', 18, 2.4)}</span>${bwc(ov[0], 'lewat', ov[1] - ov[2], 'out')}</div>`
      + `<div class="bw-a"><button type="button" class="btn s sm" data-act="geserFill" data-from="${sp[0]}" data-to="${ov[0]}" data-a="${Math.ceil((ov[1] - ov[2]) / 5000) * 5000}">${ic('arrow-left-right', 16, 2)}Geser ${rb(Math.ceil((ov[1] - ov[2]) / 5000) * 5000)}</button></div>` : '') + `</div>` : '';
  const boros = Object.values(bg.g).flatMap((x) => x.cats).filter((c) => c[2]).sort((a, b) => b[1] / b[2] - a[1] / a[2]).slice(0, 3), worst = boros[0];
  const stc = (r) => r >= .9 ? 'mepet' : ''; // mepet oranye, lewat (di atas 100%) otomatis merah
  const gcard = (g) => { const x = bg.g[g]; if (!x) return ''; const [name] = GROUP[g];
    return `<div class="card" style="display:grid;gap:12px"><div class="row" style="gap:8px"><b style="flex:1;min-width:0;font-size:17px;overflow-wrap:anywhere">${name}</b><span class="num" style="font-weight:600;white-space:nowrap">${!x.cap ? '<span class="cap">nunggu uang masuk</span>' : x.cap - x.used >= 0 ? `${rb(x.cap - x.used)} <span class="cap">lagi</span>` : `<span class="lewat">lewat ${rb(x.used - x.cap)}</span>`}</span></div>${x.cap ? pbar(x.used / x.cap, stc(x.used / x.cap)) : pbar(0, 'var(--ink-3)')}`
      + `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">` + (g === 'keluarga' && isFam() ? x.cats.slice().sort((a, b) => (b[0] === 'anak') - (a[0] === 'anak')) : x.cats).map(([c, u, k]) => { const wait = !k, over = !wait && u > k;
        return `<div style="min-width:0;display:grid;gap:8px;align-content:start;padding:12px 14px;border-radius:14px;background:var(--surface-2)"><div class="row" style="gap:10px;min-width:0">${tile(c, 28)}<span style="flex:1;min-width:0;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(CAT[c][0])}</span></div><div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap"><b class="num${over ? ' lewat' : ''}" style="font-size:20px;line-height:24px;letter-spacing:-.01em;white-space:nowrap">${wait ? 'Nunggu' : over ? rb(u - k) : rb(k - u)}</b><span class="cap">${wait ? 'uang masuk' : over ? 'lewat budget' : 'sisa'}</span></div><div style="position:relative;height:6px;border-radius:999px;background:var(--fill)"><i style="position:absolute;left:0;top:0;bottom:0;width:${wait ? 0 : Math.min(100, u / k * 100).toFixed(1)}%;border-radius:999px;background:${wait ? 'var(--ink-3)' : fillOf(stc(u / k), u / k)}"></i></div><span class="cap num" style="overflow-wrap:anywhere">Kepake ${rb(u)}${wait ? '' : ` dari ${rb(k)}`}</span></div>`; }).join('')
      + (g === 'keluarga' && isFam() && (prof().anak || 0) > 0 && !S.budget.anak ? `<button type="button" data-act="setr" data-k="b.edit" data-v="1" style="min-width:0;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;border:0;font:inherit;text-align:left;cursor:pointer;background:none;box-shadow:inset 0 0 0 1.5px var(--separator)">${tile('anak', 28)}<span style="flex:1;min-width:0"><b style="font-size:14px;display:block">Anak &amp; sekolah</b><span class="cap">Belum ada budget. Atur</span></span></button>` : '') + '</div></div>'; };
  const billSum = S.bills.filter((b) => !b.done).reduce((a, b) => a + b.amt, 0);
  const tagihan = `<a class="card" href="#kewajiban" style="display:flex;align-items:center;gap:12px">${itile('lock', '#257de0', 40)}<div style="flex:1"><b>Tagihan &amp; cicilan</b><p class="cap">${rb(billSum)} sebulan, udah dikunci di Kewajiban. Nggak perlu dibudget.</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>`;
  const edit = UI['b.edit'];
  const body = edit ? card(`<div class="between"><h2 class="h3">Atur budget per kategori</h2><span class="cap">Kosongin kalau nggak mau dibudget</span></div>`
    + ['pokok', 'gaya', 'keluarga'].map((g) => `<p class="sec-t" style="padding:4px 0 0">${GROUP[g][0]}</p>` + OUT_CATS.filter((c) => CAT[c][3] === g).map((c) => { if (UI['b.' + c] == null) UI['b.' + c] = String(S.budget[c] || ''); return `<div class="row" style="gap:10px">${tile(c, 32)}<b style="flex:1;font-size:15px;font-weight:500">${esc(CAT[c][0])}</b><div style="width:170px">${moneyIn('b.' + c, '0', false, 'Budget ' + CAT[c][0])}</div></div>`; }).join('')).join('')
    + `<div class="row" style="gap:10px;justify-content:flex-end">${btn('Batal', 's', { act: 'setr', data: { k: 'b.edit', v: '' }, style: 'width:auto;padding:0 22px' })}${btn('Simpan budget', 'p', { act: 'bSave', style: 'width:auto;padding:0 22px' })}</div>`, 'c8')
    : `<div class="c8" style="display:grid;gap:20px;align-content:start;min-width:0">${gcard('pokok')}${gcard('gaya')}${gcard('keluarga')}${typeof p9AcaraBudget === 'function' ? p9AcaraBudget() : ''}${tagihan}</div>`;
  return head('Budget', `Periode ${p.name} · hari ke-${day} dari ${p.len}`, btn('Atur budget', 's sm', { icon: 'sliders-horizontal', is: 16, act: 'setr', data: { k: 'b.edit', v: '1' } }))
    + (typeof p9TutupBanner === 'function' ? p9TutupBanner() : '') + warn + ntCard() + '<div class="g12">'
    + card(`<div class="st3">${stat('Total budget', rp(tot))}${stat('Udah kepake', rp(used))}${stat(`Sisa ${p.left} hari`, rp(Math.max(0, tot - used)), '', tot - used < 0 ? 'warn' : '')}</div>${pbar(used / tot, used / tot > day / p.len + .05 ? 'mepet' : '', day / p.len)}${keys([['var(--brand-bar,var(--brand-mark))', 'Aman'], ['var(--bar-mepet)', 'Mepet'], ['var(--bar-lewat)', 'Lewat']])}`
      + `<p class="cap">Udah kepake ${Math.round(used / tot * 100)}%, periodenya baru jalan ${Math.round(day / p.len * 100)}% (garis kecil). ${used / tot > day / p.len + .05 ? 'Agak ngebut, tapi masih bisa dikejar.' : 'Masih santai, mantap.'}</p>`, 'c8', 'align-self:stretch')
    + (worst ? card(`<div class="between"><p class="sub">Paling boros</p><span class="cap">kepake dari budget</span></div><div class="bo-l">${boros.map(([c, u, k]) => hbar(tile(c, 32), esc(CAT[c][0]), u, k, u > k ? 'lewat' : u >= k * .9 ? 'mepet' : '', `${Math.round(u / k * 100)}%`)).join('')}</div>`, 'c4 bo-c', 'align-self:stretch') : '')
    + body + card(geserForm(), 'c4', '', 'section') + '</div>';
};
function geserForm() {
  const cats = Object.keys(S.budget), from = val('g.from', cats.find((c) => c === 'pribadi') || cats[0]), to = val('g.to', cats.find((c) => c !== from && c === 'jajan') || cats.find((c) => c !== from));
  const side = (lbl, k, c, other) => `<label style="position:relative;display:grid;gap:8px;padding:12px 14px;border-radius:16px;background:var(--surface-2);cursor:pointer"><span class="lbl" style="margin:0">${lbl}</span><div class="row" style="gap:12px">${tile(c, 40)}<b style="flex:1;font-size:16px">${esc(CAT[c][0])}</b>${ic('chevron-down', 20, 2, ' style="color:var(--ink-3)"')}</div>`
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
const SHORT = { makan: 'Makan', jajan: 'Jajan', belanja: 'Belanja', pribadi: 'Pribadi', kirim: 'Keluarga', transport: 'Transport', rawat: 'Rawat diri', hobi: 'Hobi', sehat: 'Sehat', pulsa: 'Pulsa', hadiah: 'Kondangan', anak: 'Anak', tagihan: 'Tagihan', langganan: 'Langganan' };
PAGES.laporan = () => {
  const back = +val('l.per', 0), P = back ? period(addD(period().start, -1)) : period();
  const J = jatah(), T = today(), end = back ? P.next : addD(T, 1);
  const sBy = typeof spentOwn === 'function' ? spentOwn : spentBy, cBy = typeof catOwn === 'function' ? catOwn : null; // patungan: bagianmu aja (pages7.js)
  const days = []; for (let d = new Date(P.start); d < end; d = addD(d, 1)) days.push({ d: new Date(d), v: sBy(d, addD(d, 1)) });
  const lewat = days.filter((x) => x.v > J.daily), aman = days.length - lewat.length;
  // heatmap DS: makin banyak makin pekat (seq-1..4, ikut palet), lewat jatah = merah (critical), yang paling boros dikasih cincin
  const off = (P.start.getDay() + 6) % 7, topD = days.reduce((m, x, i) => (x.v > days[m].v ? i : m), 0);
  const lvl = (v) => (v > J.daily ? 'var(--critical)' : v <= 0 ? 'var(--fill)' : `var(--seq-${Math.min(4, Math.max(1, Math.ceil(v / J.daily * 4)))})`);
  // cuma hari yang udah lewat (sampai hari ini) yang digambar, biar jumlah kotak = jumlah hari di judul
  const cells = days.map((x, k) => { const d = x.d;
      const over = x.v > J.daily;
      return `<i title="${dm(d)}: ${rp(x.v)}${over ? ', lewat jatah' : ''}" class="${k === topD ? 'gb-heat__max' : ''}" style="background:${lvl(x.v)}">${over ? ic('arrow-up', 12, 3) : ''}</i>`; }).join('');
  const heat = `<div class="gb-heat"><div class="gb-heat__head">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => `<span>${d}</span>`).join('')}</div><div class="gb-heat__grid" role="img" aria-label="Pengeluaran per hari periode ${P.name}. ${aman} hari aman, ${lewat.length} hari lewat jatah. Paling boros ${dm(days[topD].d)} ${rp(days[topD].v)}.">${'<i class="gb-heat__pad"></i>'.repeat(off)}${cells}</div>`
    + `<div class="gb-heat__foot" style="flex-wrap:nowrap;justify-content:space-between;white-space:nowrap"><span style="display:inline-flex;align-items:center;gap:4px">Sedikit<i style="background:var(--seq-1)"></i><i style="background:var(--seq-2)"></i><i style="background:var(--seq-3)"></i><i style="background:var(--seq-4)"></i>Banyak</span><span style="display:inline-flex;align-items:center;gap:6px"><i style="background:var(--critical)"></i>Lewat jatah</span></div></div>`;
  const od = overDays(days, J.daily);
  // paling boros pindah ke kanan judul (ngisi ruang kosong), legenda bawah jadi 1 baris
  const cal = card(`<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:12px"><div style="min-width:0"><p class="sub">Jatah harianmu aman</p><p style="font-weight:700;font-size:28px;line-height:36px;letter-spacing:-.02em;white-space:nowrap">${aman} dari ${days.length} hari</p></div>`
    + `<div style="text-align:right;flex:none"><p class="sub" style="font-size:12px;line-height:16px">Paling boros</p><p class="num" style="font-weight:700;font-size:17px;line-height:23px">${rb(days[topD].v)}</p><p style="font-size:12px;line-height:16px;color:var(--ink-2)">${HARI[days[topD].d.getDay()]}, ${dm(days[topD].d)}</p></div></div>${heat}`
    + (od.top.length ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--fill)">${ic('lightbulb', 18, 2, ' style="color:var(--warning)"')}<p style="font-size:14px;line-height:19px;flex:1">${od.top.join(' sama ')} paling sering lewat. Siapin jatah lebih di hari itu.</p></div>` : ''), 'c5');
  const cs = cBy ? cBy(P.start, P.next) : {}; if (!cBy) txIn(P.start, P.next).filter(isSpend).forEach((x) => { cs[x.cat] = (cs[x.cat] || 0) + x.a; });
  const PP = period(addD(P.start, -1)), csp = cBy ? cBy(PP.start, addD(PP.start, days.length)) : {}; if (!cBy) txIn(PP.start, addD(PP.start, days.length)).filter(isSpend).forEach((x) => { csp[x.cat] = (csp[x.cat] || 0) + x.a; });
  const tot = Object.values(cs).reduce((a, v) => a + v, 0);
  // warna donut pakai set khusus per palet (--dn-1..4, Lainnya --dn-o), dicek aman buat buta warna di terang & gelap
  const dItems = top4(Object.entries(cs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([c, v]) => [CAT[c][0], v, c])).map((x, i) => [x[0], x[1], x[3] ? `var(--dn-${i + 1})` : 'var(--dn-o)', x[3]]);
  const dDelta = (x) => { const c = x[3]; if (!c) return ''; if (csp[c] == null) return ''; const d = cs[c] - csp[c]; return Math.abs(d) < 1000 ? '' : `<span class="${d > 0 ? 'up' : 'dn'}" title="${d > 0 ? 'Naik' : 'Turun'} ${rp(Math.abs(d))} dari ${PP.name}">${ic(d > 0 ? 'arrow-up' : 'arrow-down', 14, 2.6)}</span>`; };
  const totP = Object.values(csp).reduce((a, v) => a + v, 0), dT = tot - totP;
  const dChip = Math.abs(dT) < 1000 ? `<em class="gb-donut__d">Sama kayak ${PP.name.slice(0, 3)}</em>` : `<em class="gb-donut__d ${dT > 0 ? 'up' : 'dn'}">${ic(dT > 0 ? 'arrow-up' : 'arrow-down', 11, 2.6)}${rb(Math.abs(dT))} dari ${PP.name.slice(0, 3)}</em>`;
  const bub = card(ct('Ke mana uangmu', `<span class="cap">Dibanding ${PP.name}</span>`) + (tot ? `<div class="gb-dn" style="align-items:center;align-self:stretch">${donut(dItems, rb(tot), `Keluar ${P.name}`, 236, 19, dChip)}${legBars(dItems, tot, dDelta).replace('class="gb-lb"', 'class="gb-lb" style="align-self:stretch;align-content:space-evenly"')}</div>` : emp({ ilu: 'k-kalkulator', t: 'Belum ada pengeluaran', s: 'Begitu ada catatan, ketauan ke mana aja uangmu.', act: [btn('Catat', 's sm', { icon: 'plus', is: 16, act: 'catat' })], h: 84 }))
    + '<p class="cap">Di luar kewajiban kayak kos sama cicilan. Panah = naik atau turun dari ' + PP.name + '.</p>', 'c7', 'grid-template-rows:auto 1fr auto;align-content:stretch');
  const all = txIn(P.start, P.next), inc = all.filter((x) => isIncome(x) && !x.target).reduce((a, x) => a + x.a, 0) || S.user.income;
  const grp = (g) => Object.entries(cs).filter(([c]) => CAT[c] && CAT[c][3] === g).reduce((a, [, v]) => a + v, 0);
  const bills = all.filter((x) => x.k === 'out' && x.bill).reduce((a, x) => a + x.a, 0) + grp('tagihan');
  const saved = all.filter((x) => x.target && !x.wd).reduce((a, x) => a + x.a, 0) + S.targets.reduce((a, t) => a + (back ? 0 : t.reserved || 0), 0);
  const used = grp('pokok') + bills + grp('gaya') + grp('keluarga') + saved;
  const sisa = Math.max(0, inc - used), tg = S.targets.find((t) => t.saved < t.price);
  // warna ngikutin pos, bukan urutan gede-kecilnya. Pos kelima jadi "Lainnya" (DS: maks 4 seri)
  const flows = [['Tagihan & cicilan', bills, 'var(--chart-1)'], ['Kebutuhan pokok', grp('pokok'), 'var(--chart-2)'], ['Gaya hidup', grp('gaya'), 'var(--chart-3)'], ['Ditabung', saved, 'var(--chart-4)'], ['Keluarga & lainnya', grp('keluarga'), 'var(--chart-muted)']];
  const alur = card(ct('Ke mana gajimu pergi', `<span class="cap">Masuk ${rb(inc)}</span>`) + segBar(flows, inc, 20)
    + `<div class="gb-leg gb-leg--2">${legRows(flows.filter((x) => x[1] > 0), inc).replace(/^<div class="gb-leg">|<\/div>$/g, '')}<div class="gb-leg__r"><i style="box-shadow:inset 0 0 0 1.5px var(--ink-3)"></i><span class="gb-leg__n">${back ? 'Sisa' : 'Sisa, belum kepake'}</span><span class="gb-leg__v num">${rb(sisa)}<small>${Math.round(sisa / (inc || 1) * 100)}%</small></span></div></div>`
    + (sisa && tg && !back ? `<div class="row" style="gap:12px;padding:12px 14px;border-radius:16px;background:var(--surface-2);flex-wrap:wrap">${itile(tg.icon, tg.color, 40)}<p style="flex:1 1 calc(100% - 52px);font-size:14px;line-height:19px">Sisa ${rb(sisa)}. Mau sebagian dipindah ke ${esc(tg.name)}?</p><a class="btn s sm" style="background:var(--surface);margin-left:auto" href="#target-${tg.id}">Pindahin</a></div>` : ''), 'c7');
  const dots = days.map((x) => `<i style="width:100%;aspect-ratio:1;border-radius:50%;background:${x.v > J.daily ? 'var(--critical)' : 'var(--brand-bar,var(--brand-mark))'}"></i>`).join('') + Array.from({ length: P.len - days.length }, () => '<i style="width:100%;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 25%,transparent)"></i>').join('');
  const hemat = Object.entries(cs).filter(([c]) => csp[c]).map(([c, v]) => [c, (csp[c] - v) / csp[c]]).sort((a, b) => b[1] - a[1])[0];
  let streak = 0, bestS = 0; days.forEach((x) => { streak = x.v > J.daily ? 0 : streak + 1; bestS = Math.max(bestS, streak); });
  const dd = S.targets[0], hide = val('l.hide', true) !== false;
  const rcard = `<div id="rapor" style="border-radius:28px;padding:22px 20px;background:var(--cream);color:var(--ink);display:grid;gap:16px;box-shadow:var(--shadow-card)">`
    + `<div class="between"><b style="font-size:13px;letter-spacing:.08em">RAPOR ${P.name.toUpperCase()}</b><span class="row" style="gap:7px;font-size:13px;font-weight:700">${G(24)}Gaboncosplis</span></div>`
    + `<div class="row" style="gap:12px;justify-content:space-between;align-items:center"><div style="min-width:0"><p style="font-size:16px;font-weight:600">${esc(S.user.name)} aman jajan</p><p style="font-weight:800;font-size:64px;line-height:64px;letter-spacing:-.04em;white-space:nowrap">${aman}<span style="font-size:28px;opacity:.6">/${days.length} hari</span></p></div>${raporIllu(aman / Math.max(1, days.length))}</div>`
    + `<div class="rp-dots" style="display:grid;grid-template-columns:repeat(${Math.ceil(P.len / 2)},minmax(0,1fr));gap:6px">${dots}</div><div style="display:grid;gap:10px">`
    + (hemat && hemat[1] > 0 ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:color-mix(in srgb,var(--surface) 60%,transparent)">${tile(hemat[0], 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>Paling hemat: ${esc(CAT[hemat[0]][0].toLowerCase())}</b><br>Turun ${Math.round(hemat[1] * 100)}% dari ${PP.name}${hide ? '' : `, sekarang ${rb(cs[hemat[0]])}`}</p></div>` : '')
    + `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:color-mix(in srgb,var(--surface) 60%,transparent)">${itile('flame', '#E8590C', 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>${bestS} hari aman berturut-turut</b><br>Rekor terpanjang periode ini</p></div>`
    + (dd ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:16px;background:color-mix(in srgb,var(--surface) 60%,transparent)">${itile(dd.icon, dd.color, 36)}<p style="flex:1;font-size:14px;line-height:18px"><b>${esc(dd.name)} ${Math.round(dd.saved / dd.price * 100)}%</b><br>${hide ? (targetPlan(dd).ahead >= 0 ? 'Lebih cepet dari rencana' : 'Masih dikejar') : `${rb(dd.saved)} dari ${rb(dd.price)}`}</p></div>` : '') + '</div></div>';
  const rapor = card(ct('Rapor bulan ini', '<span class="cap">Siap dibagiin</span>') + rcard
    + `<div class="row" style="gap:12px">${sw(hide, 'raporHide', 'Sembunyiin nominal')}<b style="flex:1;font-size:15px">Sembunyiin nominal</b></div>`
    + `<div class="grid2" style="gap:8px">${btn('Simpan gambar', 's', { icon: 'download', act: 'raporSave' })}${btn('Salin teksnya', 's', { icon: 'clipboard-copy', act: 'raporShare' })}</div>`, 'c5');
  const prevDays = Array.from({ length: PP.len }, (_, k) => ({ d: addD(PP.start, k), v: sBy(addD(PP.start, k), addD(PP.start, k + 1)) }));
  let acc = 0; const cum = days.map((x) => (acc += x.v)); acc = 0; const cumP = prevDays.map((x) => (acc += x.v));
  const spendT = cum[cum.length - 1] || 0, prevSame = cumP[Math.min(days.length, cumP.length) - 1] || 0, dlt = spendT - prevSame;
  const avg = Math.round(spendT / Math.max(1, days.length)), proj = back ? spendT : avg * P.len, totB = Object.values(S.budget).reduce((a, v) => a + v, 0);
  // ringkasan: angka besar + satu chip pendek per kotak, biar nggak numpuk ke bawah
  const nIn = all.filter((x) => isIncome(x) && !x.target).length, pn3 = PP.name.slice(0, 3);
  const kch = (t, tone = '', i = '', tip = '') => `<span class="kp-c${tone ? ' ' + tone : ''}"${tip ? ` title="${tip}"` : ''}>${i ? ic(i, 13, 2.4) : ''}${t}</span>`;
  const kst = (lbl, v, cls, chip) => `<div class="stat"><p class="cap" style="font-weight:500;white-space:nowrap">${lbl}</p><p class="v ${cls}">${cls === 'in' ? '+' : cls === 'out' ? '-' : ''}${v}</p>${chip}</div>`;
  const kpi = card(`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px 16px">`
    + kst('Uang masuk', rp(inc), 'in', kch(nIn ? `${nIn} pemasukan` : 'Dari gaji'))
    + kst('Jajan & kebutuhan', rp(spendT), 'out', prevSame ? kch(`${rb(Math.abs(dlt))} dari ${pn3}`, dlt > 0 ? 'up' : 'down', dlt > 0 ? 'arrow-up' : 'arrow-down', `${dlt > 0 ? 'Naik' : 'Turun'} dari ${PP.name} di hari yang sama`) : kch('Di luar kewajiban'))
    + kst('Rata-rata sehari', rp(avg), avg > J.daily ? 'out' : '', kch(`Jatah ${rb(J.daily)}`, avg > J.daily ? 'up' : ''))
    + kst(back ? 'Total periode' : 'Perkiraan sampai gajian', rb(proj), '', totB ? kch(proj > totB ? `Lewat ${rb(proj - totB)}` : `Sisa budget ${rb(totB - proj)}`, proj > totB ? 'up' : 'down', proj > totB ? 'triangle-alert' : '', `Budget ${rb(totB)}`) : '')
    + `</div>`, '', 'grid-column:1/-1');
  const nm2 = [P.name.slice(0, 3), PP.name.slice(0, 3)];
  const gBase = totB || Math.max(cumP[cumP.length - 1] || 0, spendT, 1), gOpt = { pn: PP.name, cn: P.name, bn: totB ? 'budget' : `total ${PP.name}`, sub: totB ? 'budget kepake' : `dari total ${PP.name}` };
  const gRows = [['background:linear-gradient(90deg,var(--dn-2),var(--dn-1))', P.name, rb(spendT)], ...(prevSame ? [['width:4px;height:14px;margin:0 3px;border-radius:2px 2px 4px 4px;background:var(--critical)', `${PP.name}, hari yang sama`, rb(prevSame)]] : []), ['background:color-mix(in srgb,var(--ink) 12%,transparent)', totB ? 'Budget' : `Total ${PP.name}`, rb(gBase)]];
  const cumC = card(ct('Pengeluaran numpuk', `<span class="cap">Dibanding ${PP.name}</span>`)
    + `<div class="only-l p2-cum" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:28px;align-items:center"><div class="fit">${budGauge(spendT, prevSame, gBase, 360, { ...gOpt, big: 48, fs: 14, n: 36 })}</div>${statKeys(gRows, 1, '16px 16px')}</div>`
    + `<div class="only-s" style="display:grid;gap:14px"><div class="fit">${budGauge(spendT, prevSame, gBase, 326, gOpt)}</div>${statKeys(gRows.map((r) => [r[0], r[1].split(',')[0], r[2]]), gRows.length)}</div>`
    + `<p class="cap">${prevSame ? `${dlt > 0 ? 'Lebih boros' : 'Lebih hemat'} ${rb(Math.abs(dlt))} dari ${PP.name} di hari yang sama. ` : ''}${totB ? (spendT > totB ? `Udah lewat budget ${rb(spendT - totB)}.` : `Budget masih sisa ${rb(totB - spendT)}.`) : ''}</p>`, 'c8');
  const dw = [0, 0, 0, 0, 0, 0, 0], dn = [0, 0, 0, 0, 0, 0, 0];
  [...days, ...prevDays].forEach((x) => { const i = (x.d.getDay() + 6) % 7; dw[i] += x.v; dn[i]++; });
  const dav = dw.map((v, i) => dn[i] ? Math.round(v / dn[i]) : 0), hi = dav.indexOf(Math.max(...dav)), lo = dav.indexOf(Math.min(...dav));
  const DN = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const dowC = card(ct('Rata-rata per hari') + `<div class="only-l fit">${dowBars(dav, J.daily, 320, 182)}</div><div class="only-s fit">${dowBars(dav, J.daily, 320, 170)}</div>`
    + `<p class="cap">Boros ${DN[hi]} (${rb(dav[hi])}), hemat ${DN[lo]} (${rb(dav[lo])}). Merah = lewat jatah.</p>`, 'c4');
  const wsp = {}; txIn(P.start, P.next).filter(isSpend).forEach((x) => { wsp[x.w] = (wsp[x.w] || 0) + own(x); });
  const wl = Object.entries(wsp).sort((a, b) => b[1] - a[1]);
  const wsC = card(ct('Kepake dari dompet mana') + (wl.length ? `<div style="display:grid;gap:14px">${wl.map(([id, v]) => hbar(wlogo(id, 32), esc(W(id)?.name || 'Dompet dihapus'), v, wl[0][1], 'var(--brand-bar,var(--brand-mark))', `${rb(v)} · ${Math.round(v / (spendT || 1) * 100)}%`)).join('')}</div>` : '<p class="cap">Belum ada.</p>'), '', 'flex:1');
  const big5 = txIn(P.start, P.next).filter(isSpend).sort((a, b) => b.a - a.a).slice(0, 5);
  const bigC = card(ct('Pengeluaran paling gede', `<a class="brand more" href="#transaksi" data-act="lihatOut" style="font-weight:600;font-size:14px">Lihat pengeluaran</a>`) + (big5.length ? lst(big5.map((x) => txRow(x, true)).join('')) : '<p class="cap">Belum ada.</p>'), '', 'grid-column:1/-1');
  const nav = `<div class="pnav" role="group" aria-label="Pilih periode"><button type="button" class="pnav-b" data-act="setr" data-k="l.per" data-v="1" aria-label="Periode sebelumnya"${back ? ' disabled' : ''}>${ic('chevron-left', 20, 2.2)}</button><div class="pnav-t"><b>${ic('calendar-days', 16, 2)}Periode ${P.name}</b><span class="cap">${dm(P.start)} - ${dm(addD(P.next, -1))}</span></div><button type="button" class="pnav-b" data-act="setr" data-k="l.per" data-v="0" aria-label="Periode berikutnya"${back ? '' : ' disabled'}>${ic('chevron-right', 20, 2.2)}</button></div>`;
  const lg = typeof langgananCard === 'function' ? langgananCard() || '' : ''; // tren 12 bulan, unduh PDF: pages6.js
  const ac = typeof acaraLaporan === 'function' ? acaraLaporan() : ''; // ringkasan per acara (pages7.js)
  return head('Laporan', back ? 'Periode sebelumnya' : `Hari ke-${days.length} dari ${P.len} di periode ini`, nav + pdfBtn()) + `<div class="g12">${kpi}</div><div class="g12" style="align-items:stretch">${cal}${bub}</div><div class="g12" style="align-items:stretch">${cumC}${dowC}</div>${trenCard()}<div class="g12" style="align-items:stretch"><div class="c7" style="display:flex;flex-direction:column;gap:20px">${alur.replace('class="card c7"', 'class="card"')}${wsC}</div>${rapor}</div><div class="g12">${lg || ac ? `<div class="c7">${bigC}</div><div class="c5 p6-col">${lg}${ac}</div>` : bigC}</div>`;
};
// ilustrasi rapor: lembar laporan + grafik kecil, dicap medali kucing Gaboncosplis. Warnanya dari token illu-* jadi ikut palet
function raporIllu(r) {
  const nb = r >= .9 ? 'A+' : r >= .75 ? 'A' : r >= .6 ? 'B' : 'C';
  return `<svg width="104" height="104" viewBox="0 0 120 120" aria-hidden="true" style="flex:none">`
    + `<defs><radialGradient id="rpi-g"><stop offset="0" stop-opacity=".45" style="stop-color:var(--illu-2)"/><stop offset="1" stop-opacity="0" style="stop-color:var(--illu-2)"/></radialGradient>`
    + `<linearGradient id="rpi-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--illu-2)"/><stop offset="1" style="stop-color:var(--illu-1)"/></linearGradient></defs>`
    + `<circle cx="60" cy="58" r="56" fill="url(#rpi-g)"/>`
    + `<rect x="30" y="12" width="60" height="78" rx="11" transform="rotate(-9 60 51)" style="fill:var(--illu-4)"/>`
    + `<g transform="rotate(5 58 55)"><rect x="24" y="14" width="64" height="84" rx="12" style="fill:var(--surface)" stroke="rgba(17,17,19,.08)"/>`
    + `<rect x="33" y="25" width="26" height="6" rx="3" style="fill:var(--illu-1)"/><rect x="33" y="36" width="40" height="4" rx="2" style="fill:var(--illu-3)" opacity=".8"/>`
    + `<rect x="35" y="62" width="8" height="14" rx="3" style="fill:var(--illu-3)"/><rect x="47" y="54" width="8" height="22" rx="3" style="fill:var(--illu-2)"/><rect x="59" y="46" width="8" height="30" rx="3" style="fill:var(--illu-1)"/>`
    + `<rect x="33" y="82" width="34" height="4" rx="2" style="fill:var(--illu-3)" opacity=".8"/></g>`
    + `<path d="M76 92l-5 22 9-5 6 8 3-21z" style="fill:var(--illu-1)"/><path d="M98 92l5 22-9-5-6 8-3-21z" style="fill:var(--illu-3)"/>`
    + `<circle cx="87" cy="84" r="21" style="fill:var(--surface)"/><circle cx="87" cy="84" r="18" fill="url(#rpi-m)"/><circle cx="87" cy="84" r="13.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="2 2.6"/>`
    + `<text x="87" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" style="letter-spacing:-.02em">${nb}</text>`
    + `<path d="M102 20l2.2 6 6 2.2-6 2.2-2.2 6-2.2-6-6-2.2 6-2.2z" style="fill:var(--illu-2)"/><path d="M16 74l1.4 3.8 3.8 1.4-3.8 1.4-1.4 3.8-1.4-3.8-3.8-1.4 3.8-1.4z" style="fill:var(--illu-1)" opacity=".7"/></svg>`;
}
ACT.lihatOut = () => { UI['t.k'] = 'out'; location.hash = '#transaksi'; };
ACT.raporHide = (el) => { UI['l.hide'] = el.checked; return 'render'; };
// gambar rapor: kartunya dirender jadi PNG 2x (pustakanya baru dimuat pas tombolnya dipencet)
ACT.raporSave = async (el) => {
  const card = document.getElementById('rapor'); if (!card || el.getAttribute('aria-busy')) return;
  el.setAttribute('aria-busy', 'true');
  try {
    await needScript('vendor/html-to-image.js');
    const png = await htmlToImage.toBlob(card, { pixelRatio: 2, cacheBust: false });
    const r = await unduhFile(`rapor-gaboncosplis-${period().name.toLowerCase()}.png`, png);
    if (r === 'na') unduhNa(); else if (r === 'ok') toast('Gambar rapor diunduh. Tinggal dibagiin', null, 'download');
  } catch (e) { toast('Gambarnya gagal dibikin. Coba lagi ya', null, 'circle-alert'); }
  finally { el.removeAttribute('aria-busy'); }
};
ACT.raporShare = async () => { const t = `Rapor ${period().name}: aman jajan ${document.querySelector('#rapor p[style*="64px"]')?.textContent || ''}. Dicatat pakai Gaboncosplis`; try { await navigator.clipboard.writeText(t); toast('Teks rapor kesalin, tinggal tempel di chat', null, 'clipboard-check'); } catch (e) { toast('Browser nggak ngizinin nyalin otomatis', null, 'circle-alert'); } };

// ---------- Aset ----------
const AK = Object.fromEntries(Object.values(ASSET_KINDS).flatMap(([, ks]) => ks.map(([k, n, i, c]) => [k, { n, i, c }])));
PAGES.aset = (preview) => {
  if (!isPro() && preview !== 1) return asetLocked(); // paket Gratis: pratinjau buram + ajakan Pro (pages6.js)
  const NW = netWorth(), walletT = totalBal() + (NW.cards || 0); // saldo minus kartu = utang, dihitung di bagian Utang
  const save_ = S.assets.filter((a) => ['tabungan', 'deposito'].includes(a.kind)), inv = S.assets.filter((a) => !['tabungan', 'deposito', 'kendaraan', 'properti', 'koleksi', 'piutang', 'lainnya'].includes(a.kind)), other = S.assets.filter((a) => ['kendaraan', 'properti', 'koleksi', 'piutang', 'lainnya'].includes(a.kind));
  const debts = S.bills.filter((b) => b.total && !b.done);
  const months = Array.from({ length: 6 }, (_, i) => addM(today(), i - 5));
  const series = months.map((_, i) => S.assets.reduce((a, x) => a + (x.hist ? x.hist[i] * 1e6 : x.val), 0) + walletT - debts.reduce((a, b) => { const paidThen = b.paid - (5 - i); return a + (paidThen < 0 ? 0 : b.amt * (b.total - paidThen)); }, 0));
  const nwOff = NW.net - series[5]; series.forEach((v, i) => { series[i] = v + nwOff; }); // kartu, utang kartu lama, talangan: dianggap sama di bulan-bulan sebelumnya
  const trend = (W_, H_, fs) => areaLine(series, months.map((m) => BLN[m.getMonth()]), { W: W_, H: H_, fs, id: 'nw', aria: `Kekayaan bersih 6 bulan terakhir, sekarang ${rp(NW.net)}` });
  const dlt = series[5] - series[4];
  const arow = (a) => { const k = AK[a.kind] || AK.lainnya; return `<a class="li as-li" href="#aset-tambah" data-act="asetEdit" data-id="${a.id}">${stile(k.i, k.c, 36)}<div class="m"><b>${esc(a.name)}</b><span>${esc(a.sub || k.n)}${!a.hist && a.cost ? ` · <b class="num ${a.val >= a.cost ? 'in' : 'out'}" style="font-size:inherit">${esc(a.gain)}</b>` : ''}${a.hist && a.gain ? `<b class="num ${a.hist[a.hist.length - 1] >= a.hist[0] ? 'in' : 'out'} spk-alt" style="font-size:inherit"> · ${esc(a.gain)}</b>` : ''}</span></div>${a.hist ? spark(a.hist, true, a.gain || '') : ''}<span class="v num">${rp(a.val)}</span></a>`; };
  const sec = (t, sum, rows, cls = '') => `<div class="card" style="display:grid;gap:8px"><div class="between"><p class="sec-t" style="padding:0">${t}</p><span class="cap num ${cls}">${sum}</span></div>${rows ? lst(rows) : '<p class="cap">Belum ada.</p>'}</div>`;
  const has = NW.assets, owe = NW.debt;
  const balBar = (l, v, p, c, cls) => `<div style="display:grid;gap:6px"><div class="between"><span class="sub">${l}</span><b class="num ${cls}">${v}</b></div><div style="height:10px;border-radius:999px;background:var(--fill)"><i style="display:block;height:100%;width:${Math.max(2, p * 100).toFixed(0)}%;border-radius:999px;background:${c}"></i></div></div>`;
  const comp = top4([['Dompet', walletT], ['Di temen', NW.piutang || 0], ...S.assets.map((a) => [a.name, a.val])].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]));
  const compBar = segBar(comp, has, 20) + legRows(comp, has);
  return (preview === 1 ? '' : head('Aset', 'Kekayaan bersih = yang kamu punya dikurangin utang', btn('Tambah aset', 'p sm', { icon: 'plus', is: 16, href: '#aset-tambah' })))
    + '<div class="g12">' + card(`<div class="between" style="align-items:flex-start;flex-wrap:wrap"><div><p class="sub">Kekayaan bersih</p><p class="num" style="font-weight:700;font-size:40px;line-height:46px;letter-spacing:-.03em">${rp(NW.net)}</p><p class="cap">${series[5] > series[0] ? `Naik ${rb(series[5] - series[0])} dari ${BULAN[months[0].getMonth()]}. Mantap.` : 'Pelan-pelan ya, yang penting konsisten.'}</p></div>${badge(`${dlt >= 0 ? '+' : '-'}${rb(Math.abs(dlt))} bulan ini`, dlt >= 0 ? 'ok' : 'w', dlt >= 0 ? 'trending-up' : 'trending-down')}</div>`
      + `<div class="only-l fit">${trend(720, 260, 11)}</div><div class="only-s fit">${trend(340, 220, 10)}</div>`, 'c8 asetbg', 'align-self:stretch')
    + `<div class="c4" style="display:grid;gap:20px">` + card(balBar('Yang kamu punya', rp(has), 1, 'var(--chart-1)', '') + balBar('Utang yang masih jalan', '-' + rp(owe), has ? owe / has : 0, 'var(--chart-2)', 'out')) + card(ct('Isinya apa aja') + compBar) + '</div>'
    + `<div class="c4">${sec('Tabungan &amp; tunai', rp(walletT + save_.reduce((a, x) => a + x.val, 0)), li(stile('wallet', '#0B8A80', 36), 'Semua dompet', `${S.wallets.length} dompet harian`, `<span class="v num">${rp(walletT)}</span>`) + save_.map(arow).join(''))}</div>`
    + `<div class="c4">${sec(NW.piutang ? 'Investasi, barang &amp; piutang' : 'Investasi &amp; barang', rp([...inv, ...other].reduce((a, x) => a + x.val, 0) + (NW.piutang || 0)), [...inv, ...other].map(arow).join('') + (typeof asetPiutang === 'function' ? asetPiutang() : ''))}</div>`
    + `<div class="c4">${sec('Utang', '-' + rp(owe), debts.map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 36), esc(b.name), `sisa ${b.total - b.paid} dari ${b.total} bulan`, `<span class="v num out">-${rp(b.amt * (b.total - b.paid))}</span>`)).join('') + (typeof asetUtang === 'function' ? asetUtang() : ''), 'out')}</div>`
    + `</div><p class="cap">Update nilai investasi sebulan sekali, klik asetnya. Utang ke-update sendiri tiap bayar cicilan.</p>`;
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
    const box = m && v ? `<div class="row" style="gap:10px;padding:10px 12px;border-radius:14px;background:var(--${g >= 0 ? 'positive' : 'warning'}-tint, var(--fill))">${ic(g >= 0 ? 'trending-up' : 'trending-down', 18, 2, ` style="color:var(--${g >= 0 ? 'positive' : 'warning'});flex:none"`)}<p style="font-size:14px;line-height:19px;flex:1">${g >= 0 ? 'Lagi untung' : 'Lagi rugi'} <b class="num ${g >= 0 ? 'in' : 'out'}">${g >= 0 ? '+' : '-'}${rp(Math.abs(g))} (${asPct(v, m)})</b> dari modalmu.</p></div>` : '';
    return box + btn(ed ? `Simpan ${rp(v)}` : v && n ? `Tambah ${rp(v)}` : 'Tambah aset', 'p', { act: 'asSave', disabled: !v || !n }); };
  return head(ed ? 'Update aset' : 'Tambah aset', 'Apa aja yang kamu punya, biar kekayaanmu kehitung jujur.', '', ['Aset', '#aset'])
    + `<div class="g12">` + card(`<h2 class="h3">Jenisnya</h2>${tiles}`, 'c7')
    + card(fld('Namanya', textIn('as.n', 'misal: Reksadana pasar uang', 'Nama aset', { f: true, max: 28 })) + (inv ? fld('Modal yang udah kamu masukin', moneyIn('as.m', '0', false, 'Modal')) : '') + fld(inv ? 'Nilainya hari ini' : 'Nilainya sekarang', moneyIn('as.v', '0', true, 'Nilai aset'))
      + (inv ? `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('chart-line', 16, 2)}<span>Isi angka terakhir di aplikasinya. Untung ruginya dihitung dari modal.</span></p>` : '') + fld('Keterangan (boleh kosong)', textIn('as.s', 'misal: Di Bibit', 'Keterangan', { max: 28 }))
      + `<p class="cap row" style="gap:8px">${ic('info', 16, 2)}Utang nggak perlu ditambah di sini, cicilan udah keitung dari Kewajiban.</p>`
      + live('asv', lv, 'div', ' style="display:grid;gap:8px"') + (ed ? btn('Hapus aset ini', 'g', { act: 'asDel', style: 'color:var(--critical)' }) : ''), 'c5 c-end') + '</div>';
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
