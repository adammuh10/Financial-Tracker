/* Gaboncosplis: fitur fase 1b (helper A). Sampai gajian, kartu Beranda baru (sampai gajian, di temen, tutup periode,
   pasang di HP, ekspor), Pasang di HP di Akun, ringkasan per acara di Laporan */
'use strict';

// ---------- Sampai gajian: hitungan ----------
const SG_N = 14; // rata-rata jajan 14 hari terakhir
// jajan pakai uang beneran: dari dompet (dibayarin temen nggak ikut). Patungan cuma bagianmu, bagian temen itu talangan yang bakal balik
const sgSpend = (x) => isSpend(x) && !!x.w && !x.fun;
const sgEnd = () => (isVar() ? 'akhir bulan' : 'gajian');
function sgData() {
  const J = jatah(), p = J.p, T = today();
  const raw = J.total + J.spentToday - J.locked - J.reserved - J.fun; // uang bebas dari awal hari ini, boleh minus
  const old = S.tx.reduce((m, x) => Math.min(m, +d0(x.t)), +T);
  const dataDays = diffD(T, Math.min(old, S.user.since ? +d0(S.user.since) : +T));
  const hist = txIn(addD(T, -SG_N), T).filter(sgSpend);
  const sum = hist.reduce((a, x) => a + own(x), 0);
  const enough = dataDays >= SG_N;
  const avg = enough ? Math.max(500, Math.round(sum / SG_N / 500) * 500) : Math.max(500, J.daily);
  return { J, p, T, raw, avg, enough, dataDays, hist };
}
const sgA = (D) => { const v = numIn(val('sg.a', '')); return Math.max(500, v || D.avg); };
const sgMode = (D, a) => (D.enough && a === D.avg ? 'avg' : a === D.J.daily ? 'jatah' : 'own');
function sgRun(D, a) {
  const left = D.p.left;
  if (D.raw <= 0) return { neg: true, over: -D.raw, n: 0, enough: false };
  const n = Math.floor(D.raw / a), enough = n >= left, sisa = D.raw - a * left;
  const out = enough ? null : addD(D.T, n);
  return { neg: false, n, enough, out, before: out ? diffD(D.p.next, out) : 0, sisa, pas: enough && sisa < Math.max(a, 25000) };
}
const sgDay = (d) => { const k = diffD(d, today()); return k === 0 ? 'hari ini' : k === 1 ? 'besok' : dm(d); };
function sgLead(D, a) { return sgMode(D, a) === 'jatah' ? `Kalau jajan sesuai jatah ${rb(a)},` : `Kalau jajan ${rb(a)} sehari,`; }
function sgBig(R) { return R.neg ? `Uangmu udah minus ${rb(R.over)}` : R.enough ? `${R.pas ? 'pas' : 'cukup'} sampai ${sgEnd()}` : `uangmu habis ${sgDay(R.out)}`; }
// porsi jajan per dompet dari 14 hari terakhir (buat perkiraan saldo tiap dompet)
function sgShare(D) {
  const m = {}; let tot = 0;
  D.hist.forEach((x) => { const a = own(x); m[x.w] = (m[x.w] || 0) + a; tot += a; });
  if (!tot) { const w = S.wallets.find((x) => x.type === 'ewallet') || S.wallets.find((x) => !isCardW(x)); if (w) { m[w.id] = 1; tot = 1; } }
  Object.keys(m).forEach((k) => { m[k] /= tot; });
  return m;
}
// tanggal-tanggal kewajiban berikutnya (cicilan berhenti pas lunas, tagihan kartu yang udah kecetak cuma sekali)
function sgOcc(b, to) {
  if (b.done) return [];
  if (b.stmt) return d0(b.next) < to ? [d0(b.next)] : [];
  let left = b.total ? b.total - (b.paid || 0) : b.revolve ? Math.ceil((b.sisa || 0) / Math.max(1, b.amt)) : 12;
  const out = []; for (let d = d0(b.next); left > 0 && d < to && out.length < 6; left--, d = addM(d, 1)) out.push(d);
  return out;
}
const sgIn = () => (isVar() ? 0 : S.user.income || 0); // freelance: pemasukan belum pasti, nggak dihitung
function sgLock(P) { // yang dikunci di awal periode depan: kewajiban, rutin, setoran target (anggap sama kayak sekarang)
  const bills = S.bills.reduce((a, b) => a + (b.stmt ? 0 : sgOcc(b, P.next).filter((d) => d >= P.start).length * b.amt), 0);
  const rutin = (S.rutin || []).filter(rutinLocks).reduce((a, r) => a + rutinDates(r, P.start, P.next).length * rutinMid(r), 0);
  return bills + rutin + S.targets.reduce((a, t) => a + (t.reserved || 0), 0);
}
function sgPers(D, long) { const ps = [D.p]; if (long) while (ps.length < 3) ps.push(period(ps[ps.length - 1].next)); return ps; }
// kejadian uang sampai tanggal `end`: kewajiban, kartu, rutin, gajian
function sgItems(D, end, pers) {
  const T = D.T, out = [], wn = (id) => esc(W(id)?.name || 'dompet'), share = sgShare(D), a0 = D.avg;
  S.bills.filter((b) => !b.done).forEach((b) => sgOcc(b, end).forEach((d, i) => {
    const late = d < T, sub = [b.vary ? 'Kira-kira' : '', b.auto ? `Autodebet dari ${wn(b.w)}` : b.w ? `Dari ${wn(b.w)}` : '', late ? 'lewat jatuh tempo' : ''].filter(Boolean).join(', ');
    out.push({ d: late ? T : d, k: b.card ? 'card' : 'bill', b, a: b.amt, sign: -1, first: i === 0, t: b.stmt ? `Jatuh tempo ${esc(b.name)}` : esc(b.name), s: sub, lead: billLogo(b, 36), lock: !b.stmt && i === 0 });
  }));
  cards().forEach((w) => {
    let c = cetakDate(w, addD(T, -1)), first = true;
    for (let g = 0; g < 4 && c < end; g++, c = cetakDate(w, c)) {
      const days = diffD(c, T), est = Math.round(((first ? Math.max(0, -w.bal) : 0) + a0 * (share[w.id] || 0) * (first ? days : 30)) / 1000) * 1000, tp = tempoFor(w, c);
      out.push({ d: c, k: 'card', a: est, sign: 0, t: `Tagihan ${esc(w.name)} dicetak`, s: `Jatuh tempo ${dm(tp)}`, lead: wlogo(w.id, 36), est: true });
      if (tp < end) out.push({ d: tp, k: 'card', a: est, sign: -1, t: `Jatuh tempo ${esc(w.name)}`, s: 'Bayar dari rekening, jatah nggak berubah', lead: wlogo(w.id, 36), est: true });
      first = false;
    }
  });
  (S.rutin || []).filter((r) => !r.off && r.sched?.t !== 'masuk').forEach((r) => rutinDates(r, T, end).filter((d) => !rutinDone(r, d)).forEach((d) => {
    if (r.k === 'in') out.push({ d, k: 'in', r, a: rutinMid(r), sign: 1, unsure: true, t: esc(r.n), s: `Rutin ke ${wn(r.w)}, nggak dihitung sampai beneran masuk`, lead: tile(r.cat || 'proyek', 36) });
    else out.push({ d, k: 'rutin', r, a: rutinMid(r), sign: r.k === 'move' ? 0 : -1, t: esc(r.n), s: r.k === 'move' ? `${wn(r.w)} ke ${wn(r.to)}${rutinLocks(r) ? ', dikunci' : ''}` : `Rutin${r.lo ? ', kira-kira' : ''}, ${rutinLocks(r) ? 'udah dikunci' : 'diingetin'}`, lead: r.k === 'move' ? itile('arrow-left-right', '#6B7280', 36) : tile(r.cat || 'belanja', 36) });
  }));
  pers.forEach((P) => out.push({ d: P.next, k: 'gaji', a: sgIn(), sign: 1, t: isVar() ? 'Ganti bulan' : 'Gajian', s: isVar() ? 'Jatah bulan baru dihitung dari uang yang udah masuk' : `Masuk ke ${wn((S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id)}, jatah dihitung ulang`, lead: itile(isVar() ? 'calendar-days' : 'banknote', '#2B8A3E', 36) }));
  const ord = { bill: 0, card: 1, rutin: 2, in: 3, gaji: 4 };
  return out.filter((x) => x.d >= T && x.d <= end).sort((x, y) => x.d - y.d || ord[x.k] - ord[y.k]);
}
// keluar-masuk terjadwal per dompet sebelum `to` (buat perkiraan saldo tiap dompet)
function sgFlows(D, to) {
  const T = D.T, out = [];
  S.bills.filter((b) => !b.done && b.w && new Date(b.next) < to).forEach((b) => out.push({ d: d0(b.next) < T ? T : d0(b.next), w: b.w, a: -b.amt, b }));
  (S.rutin || []).filter((r) => !r.off && r.k !== 'in' && r.sched?.t !== 'masuk').forEach((r) => rutinDates(r, T, to).filter((d) => !rutinDone(r, d)).forEach((d) => {
    out.push({ d, w: r.w, a: -rutinMid(r) }); if (r.k === 'move' && r.to) out.push({ d, w: r.to, a: rutinMid(r) });
  }));
  return out.sort((x, y) => x.d - y.d);
}
// saldo tiap dompet sampai tanggal d (sebelum kejadian `stop`): jajan harian diambil sesuai porsi tiap dompet,
// e-wallet/tunai yang habis dianggap di-top up dari rekening utama
function sgBals(D, a, share, flows, d, stop) {
  const bal = {}, bank = (S.wallets.find((w) => w.type === 'bank' && !w.simpan) || S.wallets.find((w) => !isCardW(w) && !w.simpan) || {}).id;
  S.wallets.forEach((w) => { bal[w.id] = w.bal; });
  for (let t = D.T; t <= d; t = addD(t, 1)) {
    for (const f of flows) { if (!sameD(f.d, t)) continue; if (f === stop || (!stop && sameD(t, d))) return bal; bal[f.w] = (bal[f.w] || 0) + f.a; }
    if (sameD(t, d)) return bal;
    Object.entries(share).forEach(([wid, sh]) => {
      const w = W(wid); if (!w || isCardW(w)) return;
      let take = a * sh;
      if (w.type !== 'bank' && wid !== bank) { const can = Math.max(0, bal[wid]); if (take > can) { bal[bank] -= take - can; take = can; } }
      bal[wid] -= take;
    });
  }
  return bal;
}
// autodebet sebelum gajian: cukup nggak saldo dompetnya
function sgAuto(D, a) {
  const share = sgShare(D), flows = sgFlows(D, D.p.next);
  return flows.filter((f) => f.b && f.b.auto && W(f.w) && !isCardW(W(f.w))).map((f) => {
    const proj = sgBals(D, a, share, flows, f.d, f)[f.w], need = -f.a, short = Math.max(0, proj) < need ? Math.ceil((need - Math.max(0, proj)) / 1000) * 1000 : 0;
    let src = null;
    if (short) {
      const day = addD(f.d, -1) < D.T ? D.T : addD(f.d, -1), b = sgBals(D, a, share, flows, day, null);
      const cand = S.wallets.filter((w) => w.id !== f.w && !isCardW(w) && !w.simpan).map((w) => ({ w, v: b[w.id] })).sort((x, y) => y.v - x.v);
      src = cand.find((x) => x.w.type === 'bank' && x.v >= short) || cand[0] || null; // rekening dulu kalau cukup
    }
    return { f, b: f.b, w: W(f.w), proj: Math.round(proj / 1000) * 1000, need, short, src }; // perkiraan: bulatin ke ribuan
  });
}

// ---------- Sampai gajian: grafik (Sistem Grafik DS: garis 2px, label langsung, tanpa grid penuh) ----------
const SG_MK = { gaji: ['banknote', '#2B8A3E'], card: ['credit-card', '#6741D9'], bill: ['receipt', '#E8590C'], rutin: ['repeat', '#0F8BA0'], in: ['hand-coins', '#2B8A3E'] };
function sgSeries(D, a, pers) {
  const T = D.T, end = pers[pers.length - 1].next, n = Math.max(1, diffD(end, T));
  const pts = [], cmp = []; let v = D.raw, c = Math.max(0, D.raw), slope = D.J.daily, cross = null;
  for (let k = 0; k <= n; k++) {
    const d = addD(T, k), P = k > 0 && k < n ? pers.find((x, i) => i > 0 && sameD(x.start, d)) : null;
    if (P) { const j = sgIn() - sgLock(P); pts.push([k, v]); cmp.push([k, c]); v += j; c = Math.max(0, j); slope = c / P.len; }
    pts.push([k, v]); cmp.push([k, c]);
    if (cross == null && v > 0 && v - a <= 0 && k < n) cross = k + v / a;
    v -= a; c = Math.max(0, c - slope);
  }
  return { pts, cmp, n, end, cross };
}
function sgChart(D, a, o = {}) {
  const W_ = o.W || 640, H = o.H || 260, fs = o.fs || 11, pers = o.pers || [D.p], long = pers.length > 1, id = 'sgc' + W_ + (long ? 'l' : '');
  const R_ = sgSeries(D, a, pers), { pts, cmp, n, end } = R_, T = D.T, neg = D.raw <= 0;
  const L = 4, R = 8, Tp = 34, lane = long ? 16 : 28, B = lane + fs + 14, pw = W_ - L - R, ph = H - Tp - B;
  const all = [...pts, ...(neg ? [] : cmp)].map((x) => x[1]);
  let mx = Math.max(0, ...all), mn = Math.min(0, ...all); const sp = (mx - mn) || 1; mx += sp * .14; if (mn < 0) mn -= sp * .08;
  const X = (k) => L + k * pw / n, Y = (v) => Tp + (mx - v) / (mx - mn) * ph, y0 = Y(0), yb = Tp + ph;
  const P = (arr) => arr.map(([k, v]) => `${f1(X(k))},${f1(Y(v))}`).join(' ');
  const mainP = P(pts), area = `${f1(X(0))},${f1(y0)} ${mainP} ${f1(X(n))},${f1(y0)}`;
  let s = `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--chart-1);stop-opacity:.24"/><stop offset="1" style="stop-color:var(--chart-1);stop-opacity:.02"/></linearGradient>`
    + `<linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--critical);stop-opacity:.05"/><stop offset="1" style="stop-color:var(--critical);stop-opacity:.22"/></linearGradient>`
    + `<clipPath id="${id}u"><rect x="0" y="0" width="${W_}" height="${f1(y0)}"/></clipPath><clipPath id="${id}d"><rect x="0" y="${f1(y0)}" width="${W_}" height="${f1(Math.max(0, H - y0))}"/></clipPath></defs>`;
  const items = sgItems(D, end, pers), byDay = {};
  items.forEach((x) => { const k = diffD(x.d, T); (byDay[k] = byDay[k] || []).push(x); });
  // batas periode (3 bulan) sama garis bantu tipis di tanggal kejadian
  if (long) pers.slice(1).forEach((p0) => { const x = X(diffD(p0.start, T)); s += `<line x1="${f1(x)}" x2="${f1(x)}" y1="${Tp - 8}" y2="${f1(yb)}" ${G_REF}/>`; });
  else Object.keys(byDay).forEach((k) => { if (+k > 0 && +k < n) s += `<line x1="${f1(X(+k))}" x2="${f1(X(+k))}" y1="${Tp}" y2="${f1(yb)}" style="stroke:var(--separator)" stroke-width="1" stroke-dasharray="2 4"/>`; });
  s += `<line x1="${L}" x2="${f1(X(n))}" y1="${f1(y0)}" y2="${f1(y0)}" ${G_REF}/>` ;
  s += `<polygon points="${area}" fill="url(#${id}a)" clip-path="url(#${id}u)"/><polygon points="${area}" fill="url(#${id}n)" clip-path="url(#${id}d)"/>`;
  if (!neg) s += `<polyline points="${P(cmp)}" fill="none" stroke="var(--chart-muted)" stroke-width="1.8" stroke-dasharray="1 5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<polyline points="${mainP}" fill="none" stroke="var(--chart-1)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#${id}u)"/>`
    + `<polyline points="${mainP}" fill="none" stroke="var(--critical)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#${id}d)"/>`;
  // titik awal
  const sv = pts[0][1], hiT = `Hari ini ${rb(sv)}`, hiR = X(0) + 24 + hiT.length * (fs - 1) * .58, near = Math.abs(Y(sv) - y0) < 30;
  s += `<circle cx="${f1(X(0))}" cy="${f1(Y(sv))}" r="4.5" fill="var(--surface)" stroke="${sv < 0 ? 'var(--critical)' : 'var(--chart-1)'}" stroke-width="2.4"/>` + gpill(X(0) + 10, Y(sv) - 15, hiT, { fs: fs - 1 });
  let hb = null; // kotak label Habis, biar label Rp0 nggak numpuk
  // titik habis
  if (R_.cross != null) {
    const xc = X(R_.cross), t = `Habis ${dm(addD(T, Math.floor(R_.cross)))}`, w = t.length * fs * .58 + 14;
    const px = Math.min(X(n) - w / 2, Math.max(L + w / 2, xc)), up = !(near && px - w / 2 < hiR + 4); // deket label Hari ini: pindah ke bawah garis
    s += `<circle cx="${f1(xc)}" cy="${f1(y0)}" r="10" fill="var(--critical)" fill-opacity=".14"/><circle cx="${f1(xc)}" cy="${f1(y0)}" r="4.5" fill="var(--surface)" stroke="var(--critical)" stroke-width="2.4"/>`
      + gpill(px, up ? y0 - 20 : y0 + 20, t, { fs, dark: 1, a: 'middle' });
    hb = [px - w / 2, px + w / 2, up];
  }
  // label garis Rp0: di kiri, atau abis label Hari ini kalau garisnya mepet
  { const rx = near ? hiR + 6 : L + 2, rw = 3 * (fs - 1) * .62; if (!(hb && hb[2] && hb[0] < rx + rw + 4 && hb[1] > rx - 4)) s += gt(rx, y0 - 5, 'Rp0', { fs: fs - 1 }); }
  // label ujung kanan: nilai garis utama (gelap) + garis jatah (terang), dijauhin biar nggak numpuk
  const ev = pts[pts.length - 1][1], cv = cmp[cmp.length - 1][1];
  s += `<circle cx="${f1(X(n))}" cy="${f1(Y(ev))}" r="5" fill="${ev < 0 ? 'var(--critical)' : 'var(--chart-1)'}" stroke="var(--surface)" stroke-width="2"/>`;
  const ends = [[Y(ev), (ev < 0 ? '-' : '') + rb(Math.abs(ev)), 1]]; if (!neg && !long) ends.push([Y(cv), 'Jatah', 0]);
  ends.sort((x, y) => x[0] - y[0]); for (let i = 1; i < ends.length; i++) ends[i][0] = Math.max(ends[i][0], ends[i - 1][0] + fs + 13);
  ends.forEach(([y, t, b]) => { s += gpill(X(n) + R - 1, Math.max(Tp - 12, Math.min(yb - 4, y) - fs - 8), t, { fs: fs - (b ? 0 : 1), dark: b, a: 'end' }); }); // di atas titik ujung, rata kanan
  // penanda kejadian di jalur bawah
  const ly = yb + 8 + lane / 2, step = pw / n, ts = Math.max(12, Math.min(20, step - 2));
  Object.entries(byDay).forEach(([k, xs]) => {
    const top = xs.slice().sort((x, y) => ['gaji', 'card', 'bill', 'in', 'rutin'].indexOf(x.k) - ['gaji', 'card', 'bill', 'in', 'rutin'].indexOf(y.k))[0], [icn, col] = SG_MK[top.k], x = X(+k);
    const tip = `${dm(addD(T, +k))}: ${xs.map((e) => `${e.t.replace(/&amp;/g, '&')}${e.a ? ' ' + rb(e.a) : ''}`).join(', ')}`;
    s += long ? `<g><title>${esc(tip)}</title><circle cx="${f1(x)}" cy="${f1(ly)}" r="4" fill="${col}"/></g>`
      : `<g><title>${esc(tip)}</title><rect x="${f1(x - ts / 2)}" y="${f1(ly - ts / 2)}" width="${f1(ts)}" height="${f1(ts)}" rx="${f1(ts * .3)}" fill="${col}"/><g transform="translate(${f1(x - ts * .3)},${f1(ly - ts * .3)}) scale(${(ts * .6 / 24).toFixed(3)})" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[icn] || ''}</g>${xs.length > 1 ? `<circle cx="${f1(x + ts / 2)}" cy="${f1(ly - ts / 2)}" r="5.5" style="fill:var(--ink)"/><text x="${f1(x + ts / 2)}" y="${f1(ly - ts / 2 + 3)}" text-anchor="middle" font-size="8" font-weight="700" style="fill:var(--surface)">${xs.length}</text>` : ''}</g>`;
  });
  // label sumbu x
  const xl = (k, t, an, b) => gt(X(k), H - 5, t, { a: an, fs, b });
  s += xl(0, 'Hari ini', 'start', 1);
  if (long) pers.forEach((p0, i) => { const k = diffD(p0.next, T); if (X(k) - X(0) > 64) s += xl(k, isVar() ? '1 ' + BLN[p0.next.getMonth()] : dm(p0.next), i === pers.length - 1 ? 'end' : 'middle'); });
  else { if (n >= 6) s += xl(Math.round(n / 2), dm(addD(T, Math.round(n / 2))), 'middle'); s += xl(n, `${isVar() ? 'Ganti bulan' : 'Gajian'} ${dm(end)}`, 'end', 1); }
  // area sentuh: nilai tiap hari
  for (let k = 0; k < n; k++) { const d = addD(T, k), pv = pts.filter((x) => x[0] === k).pop()[1]; s += `<rect x="${f1(X(k) - step / 2)}" y="${Tp}" width="${f1(step)}" height="${f1(ph)}" fill="transparent"><title>${HARI[d.getDay()]}, ${dm(d)}: uang bebas ${rp(pv)}${byDay[k] ? '. ' + esc(byDay[k].map((e) => e.t.replace(/&amp;/g, '&')).join(', ')) : ''}</title></rect>`; }
  const aria = `Uang bebas per hari dari ${dm(T)} sampai ${dm(end)}. Kalau jajan ${rp(a)} sehari, ${R_.cross != null ? 'habis ' + dm(addD(T, Math.floor(R_.cross))) : 'sisa ' + rp(ev)}.${neg ? '' : ` Kalau sesuai jatah ${rp(D.J.daily)}, pas sampai ${sgEnd()}.`}`;
  return gsvg(W_, H, aria, s, 'line');
}
// grafik mini buat Beranda: garis utama + garis jatah + titik habis
function sgSpark(D, a, W_ = 320, H = 96) {
  const R_ = sgSeries(D, a, [D.p]), { pts, cmp, n } = R_, neg = D.raw <= 0, id = 'sgs' + W_;
  const L = 4, Rr = 8, Tp = 26, B = 18, pw = W_ - L - Rr, ph = H - Tp - B;
  const all = [...pts, ...cmp].map((x) => x[1]); let mx = Math.max(0, ...all), mn = Math.min(0, ...all); const sp = (mx - mn) || 1; mx += sp * .08; if (mn < 0) mn -= sp * .06;
  const X = (k) => L + k * pw / n, Y = (v) => Tp + (mx - v) / (mx - mn) * ph, y0 = Y(0);
  const P = (arr) => arr.map(([k, v]) => `${f1(X(k))},${f1(Y(v))}`).join(' '), mp = P(pts);
  let s = `<defs><clipPath id="${id}u"><rect x="0" y="0" width="${W_}" height="${f1(y0)}"/></clipPath><clipPath id="${id}d"><rect x="0" y="${f1(y0)}" width="${W_}" height="${H}"/></clipPath>`
    + `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--chart-1);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--chart-1);stop-opacity:.02"/></linearGradient></defs>`;
  s += `<line x1="${L}" x2="${W_ - Rr}" y1="${f1(y0)}" y2="${f1(y0)}" ${G_REF}/>`
    + `<polygon points="${f1(X(0))},${f1(y0)} ${mp} ${f1(X(n))},${f1(y0)}" fill="url(#${id}a)" clip-path="url(#${id}u)"/>`
    + (neg ? '' : `<polyline points="${P(cmp)}" fill="none" stroke="var(--chart-muted)" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>`)
    + `<polyline points="${mp}" fill="none" stroke="var(--chart-1)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#${id}u)"/><polyline points="${mp}" fill="none" stroke="var(--critical)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#${id}d)"/>`;
  if (R_.cross != null) { const xc = X(R_.cross), t = `Habis ${dm(addD(D.T, Math.floor(R_.cross)))}`, w = t.length * 10 * .58 + 14; s += `<circle cx="${f1(xc)}" cy="${f1(y0)}" r="4" fill="var(--surface)" stroke="var(--critical)" stroke-width="2.2"/>` + gpill(Math.min(W_ - Rr - w / 2, Math.max(L + w / 2, xc)), y0 - 15, t, { fs: 10, dark: 1, a: 'middle' }); }
  s += gt(L, H - 4, 'Hari ini', { fs: 10 }) + gt(W_ - Rr, H - 4, `${isVar() ? 'Ganti bulan' : 'Gajian'} ${dm(D.p.next)}`, { fs: 10, a: 'end' });
  return gsvg(W_, H, `Uang bebas sampai ${sgEnd()}: garis utama ngikutin rata-rata jajan, garis titik-titik kalau jajan sesuai jatah.`, s, 'line');
}

// Beranda: satu kotak per hari sampai gajian. Biru = masih ketutup uang bebas, merah garis-garis = uangnya udah habis
function sgStrip(D, a) {
  const R = sgRun(D, a), left = Math.max(1, D.p.left), cov = R.neg ? 0 : Math.min(left, R.n), short = left - cov;
  const days = Array.from({ length: left }, (_, k) => `<i class="${k < cov ? 'ok' : 'no'}"></i>`).join('');
  const end = `${isVar() ? 'Ganti bulan' : cap1(gjWord())} ${dm(D.p.next)}`;
  const at = Math.min(78, Math.max(22, cov / left * 100));
  const mid = short && cov ? `<span class="p7-rs-m" style="left:${f1(at)}%">Habis ${dm(R.out)}</span>` : '';
  const leg = R.neg ? `<span><i class="no"></i>Udah lewat ${rb(R.over)}</span>`
    : `<span><i></i>${cov} hari ketutup</span>${short ? `<span><i class="no"></i>${short} hari kurang</span>` : ''}`;
  return `<div class="p7-rs" role="img" aria-label="${cov} dari ${left} hari sampai ${esc(end)} ketutup uang bebas">`
    + `<div class="p7-rs-d" style="grid-template-columns:repeat(${left},minmax(0,1fr))">${days}</div>`
    + `<div class="p7-rs-t"><span>Hari ini</span>${mid}<span>${end}</span></div><div class="p7-rs-l">${leg}</div></div>`;
}

// ---------- Sampai gajian: halaman ----------
function sgHero(D, a) {
  const R = sgRun(D, a), p = D.p, left = p.left, gw = gjWord();
  const st = R.neg ? ['Udah lewat', 'bad'] : !R.enough ? [`Kurang ${R.before} hari`, 'w'] : ['Aman', 'ok'];
  const sub = R.neg ? 'Tagihan yang belum jatuh tempo masih bisa digeser atau dicicil. Cek daftarnya di bawah.'
    : !R.enough ? (a > D.J.daily && D.J.daily > 0 ? `Biar cukup sampai ${gw}, jajan maksimal ${rb(D.J.daily)} sehari.` : `Itu ${R.before} hari sebelum ${gw}.`)
    : R.pas && sgMode(D, a) === 'jatah' ? `Jatah harianmu memang dihitung biar pas sampai ${sgEnd()}.` : `Sisa sekitar ${rb(R.sisa)} pas ${gw}.`;
  const cov = R.neg ? 0 : Math.min(left, R.n);
  const days = Array.from({ length: left }, (_, k) => `<i class="${k < cov ? 'p7-dk' : R.neg ? 'p7-dx bad' : 'p7-dx'}" title="${dm(addD(D.T, k))}${k < cov ? ': masih ketutup' : ': uangnya udah habis'}"></i>`).join('');
  const chip = (i, l, v) => `<div class="p7-chip" style="${GLASS}"><span class="p7-ci">${ic(i, 15, 2.2)}</span><span><small>${l}</small><b class="num">${v}</b></span></div>`;
  return `${orn.dots('right:0;top:0', 260, 200)}${orn.rings('right:-64px;top:-60px', 210)}<span class="p7-coin" aria-hidden="true">${orn.coin('right:22px;top:58px', 46, -14, true)}</span>${orn.spark('right:98px;top:78px', 12, '#f6ddd2')}`
    + `<div class="p7-hl"><span class="p7-lb"><span class="p7-ci">${ic('calendar-range', 15, 2.2)}</span>${isVar() ? `Sampai akhir ${BULAN[addD(p.next, -1).getMonth()]}` : `Sampai gajian ${dm(p.next)}`}</span><span class="p7-st ${st[1]}"><i></i>${st[0]}</span></div>`
    + `<div class="p7-ht">${R.neg ? '' : `<p class="p7-lead">${sgLead(D, a)}</p>`}<p class="p7-big">${sgBig(R)}</p><p class="p7-sub">${sub}${D.enough ? '' : ' Perkiraan makin pas setelah 2 minggu nyatet.'}</p></div>`
    + `<div class="p7-trip"><div class="p7-days" style="grid-template-columns:repeat(${left},minmax(0,1fr))" role="img" aria-label="${cov} dari ${left} hari masih ketutup uang bebas">${days}</div><div class="p7-tf"><span>Hari ini</span><span>Cukup buat ${cov} dari ${left} hari</span><span>${cap1(gw)} ${dm(p.next)}</span></div></div>`
    + `<div class="p7-chips">${chip('hand-coins', 'Bisa dipakai', rb(D.raw))}${chip('lock', 'Buat tagihan', rb(D.J.locked + D.J.reserved))}</div>`;
}
function sgCtl(D) {
  const J = D.J, lo = Math.max(5000, Math.floor(Math.min(D.avg, J.daily || D.avg) * .5 / 5000) * 5000), hi = Math.max(lo + 20000, Math.ceil(Math.max(D.avg, J.daily) * 1.6 / 5000) * 5000);
  const A = () => sgA(D);
  const chips = () => [...(D.enough ? [[D.avg, 'Biasanya']] : []), [J.daily, 'Sesuai jatah']].filter(([v], i, arr) => v > 0 && arr.findIndex((x) => x[0] === v) === i)
    .map(([v, t]) => `<button type="button" class="pill${A() === v ? ' on' : ''}" data-act="sgPick" data-v="${v}" aria-pressed="${A() === v}" aria-label="${t}, ${rb(v)} sehari">${t}</button>`).join('');
  LIVE.sgc = chips;
  const diff = () => { const d = A() - J.daily; return J.daily <= 0 ? `Jatahmu udah habis sampai ${sgEnd()}.` : Math.abs(d) < 500 ? 'Pas sama jatahmu sehari.' : d > 0 ? `Jatahmu cuma ${rb(J.daily)} sehari, jadi ini kelebihan ${rb(d)}.` : `Jatahmu ${rb(J.daily)} sehari, jadi ini hemat ${rb(-d)}.`; };
  return card(`<div><h2 class="h3">Ubah asumsi jajan</h2><p class="cap" style="margin-top:2px">Geser buat liat kapan uangnya habis.</p></div>`
    + live('sgv', () => `<div class="between" style="align-items:flex-end;flex-wrap:wrap;gap:4px 12px"><span class="sub">Jajan per hari</span><b class="num" style="font-size:26px;line-height:32px;letter-spacing:-.02em">${rp(A())}</b></div><p class="cap">${diff()}</p>`, 'div', ' style="display:grid;gap:2px"')
    + `<input type="range" class="p6-range" min="${lo}" max="${hi}" step="500" value="${Math.min(hi, Math.max(lo, A()))}" data-in="sg.a" aria-label="Asumsi jajan per hari">`
    + `<div class="p7-pick" data-live="sgc">${chips()}</div>`
    + `<div class="p7-how">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${D.enough ? `Rata-rata jajan ${SG_N} hari terakhir.` : `Baru ${D.dataDays + 1} hari nyatet, jadi pakai jatah dulu.`} Tagihan, cicilan, sama rutin nggak ikut.</span></div>`, 'c5');
}
function sgWarnHtml(D, a) {
  return sgAuto(D, a).filter((x) => x.short).map((x) => {
    const d = x.f.d, prev = addD(d, -1), when = diffD(d, D.T) <= 0 ? 'sekarang' : diffD(prev, D.T) <= 0 ? 'hari ini' : `sebelum tanggal ${prev.getDate()}`;
    const what = x.b.card ? `tagihan ${esc(W(x.b.card)?.name || x.b.name)}` : esc(x.b.name);
    const amt = Math.ceil(x.short / 10000) * 10000, src = x.src ? x.src.w : null, ok = x.src && x.src.v >= amt;
    return `<div class="p7-warn c12" style="background:var(--warning-tint)" role="status">${ic('triangle-alert', 20, 2.2, ' style="flex:none"')}<div class="p7-wtx"><b class="p7-wt">Saldo ${esc(x.w.name)} kurang ${rb(x.short)} tanggal ${d.getDate()}</b><p class="p7-ws">Buat autodebet ${what}. ${ok ? `Pindahin dari ${esc(src.name)} ${when}.` : `Isi saldo ${esc(x.w.name)} ${when} ya.`}</p></div>`
      + `<button type="button" class="btn sm p7-wbtn" data-act="sgPindah" data-from="${src ? src.id : ''}" data-to="${x.w.id}" data-a="${amt}">${ic('arrow-left-right', 16, 2)}Pindahin</button></div>`;
  }).join('');
}
function sgList(D, a) {
  const R = sgRun(D, a), items = sgItems(D, D.p.next, [D.p]), seen = {}, rows = [];
  items.forEach((x) => { if (x.r) { if (seen[x.r.id]) { seen[x.r.id].n++; seen[x.r.id].sum += x.a; return; } seen[x.r.id] = x; x.n = 1; x.sum = x.a; } rows.push(x); });
  if (R.out && R.out < D.p.next) rows.push({ d: R.out, k: 'habis' }); rows.sort((x, y) => x.d - y.d || (x.k === 'habis') - (y.k === 'habis'));
  const val_ = (x) => x.sign < 0 ? `<span class="v num out">-${x.est ? rb(x.sum || x.a) : rp(x.sum || x.a)}</span>` : x.sign > 0 && x.a ? `<span class="v num in"${x.unsure ? ' style="opacity:.7"' : ''}>+${rp(x.a)}</span>` : x.a ? `<span class="v num">${rb(x.a)}</span>` : '';
  let h = '', last = '';
  rows.forEach((x) => {
    const k = ymd(x.d), dd = diffD(x.d, D.T); if (k !== last) { h += `<p class="p7-dh">${dd === 0 ? 'Hari ini · ' : dd === 1 ? 'Besok · ' : ''}${HARI[x.d.getDay()]}, ${dm(x.d)}</p>`; last = k; }
    if (x.k === 'habis') { h += `<div class="li p7-habis" style="background:var(--warning-tint)"><span class="p7-hi">${ic('triangle-alert', 18, 2.2)}</span><div class="m"><b>Uang bebas habis</b><span>${sgLead(D, a).replace(/,$/, '')} terus</span></div></div>`; return; }
    const badges = (x.lock ? badge('Dikunci', 'ok', 'lock') : '') + (x.unsure ? badge('Belum pasti', 'n') : '') + (x.est ? badge('Kira-kira', 'n') : '');
    const sub = x.r && x.n > 1 ? `${x.s}, ${x.n} kali sampai ${gjWord()}` : x.s;
    h += `<div class="li">${x.lead}<div class="m"><b>${x.t}</b><span>${sub}${badges ? ` <span class="p7-bd">${badges}</span>` : ''}</span></div>${val_(x)}</div>`;
  });
  return lst(h);
}
function sgAutoCard(D, a) {
  const auto = sgAuto(D, a);
  const rows = auto.map((x) => li(billLogo(x.b, 36), esc(x.b.name), `${relDay(x.f.d)} · dari ${esc(x.w.name)} · ${rb(x.need)}`, `<span class="p7-ar">${x.short ? badge(`Kurang ${rb(x.short)}`, 'w') : badge('Cukup', 'ok', 'check')}<span class="cap num">Saldo ≈ ${x.proj > 0 ? rb(x.proj) : 'Rp0'}</span></span>`)).join('');
  return card(ct('Autodebet', `<span class="cap">Sampai ${dm(addD(D.p.next, -1))}</span>`)
    + (auto.length ? lst(rows) : `<div class="empty">${ic('circle-check', 18, 2)}Nggak ada autodebet sebelum ${gjWord()}.</div>`)
    + `<p class="cap">Saldo tiap dompet diperkirain dari kebiasaan jajanmu 2 minggu terakhir.</p>`);
}
function sgCardCard() {
  const cs = cards(); if (!cs.length) return '';
  // tiap kartu: nama + tagihan, sisa limit gede + bar, tanggal cetak & jatuh tempo jadi 2 kotak
  return card(ct('Kartu &amp; paylater', more('Dompet', '#dompet')) + `<div class="p7-cards">${cs.map((w) => { const c = cardInfo(w), hi = c.pct > .9;
    return `<div class="p7-kc">`
    + `<div class="p7-kc-t">${wlogo(w.id, 36)}<div class="p7-kc-n"><b>${esc(w.name)}</b><span class="cap">Tagihan berjalan${c.cicilan ? `, cicilan ${rb(c.cicilan)}` : ''}</span></div><b class="num p7-kc-a">${rb(c.tagihan)}</b></div>`
    + `<div class="p7-kc-m"><div class="p7-kc-mh"><span class="cap">Sisa limit</span><span class="cap num${hi ? ' p7-kc-hi' : ''}">${Math.round(c.pct * 100)}% kepake</span></div>`
    + `<div class="p7-kc-mv"><b class="num">${rb(c.sisa)}</b><span class="cap num">dari ${rb(w.limit || 0)}</span></div>${pbar(c.pct, hi ? 'var(--warning)' : '')}</div>`
    + `<div class="p7-kc-d"><div><span class="cap">Cetak</span><b class="num">${dm(c.cetak)}</b></div><div><span class="cap">Jatuh tempo</span><b class="num">${dm(c.tempo)}</b></div></div></div>`; }).join('')}</div>`);
}
function sgMaybe(D) { // belum pasti: talangan di temen + pemasukan rutin yang belum masuk
  const tal = talOpen('in'), T = D.T;
  const rin = (S.rutin || []).filter((r) => r.k === 'in' && !r.off).map((r) => ({ r, d: rutinNext(r, T) })).filter((x) => x.d);
  if (!tal.length && !rin.length) return '';
  const tot = tal.reduce((a, t) => a + talSisa(t), 0) + rin.reduce((a, x) => a + rutinMid(x.r), 0);
  return card(ct('Mungkin masuk', `<span class="cap num">+${rb(tot)}</span>`)
    + lst(tal.map((t) => li(`<span class="p7-av">${esc(t.who.trim()[0] || '?')}</span>`, esc(t.who), `Talangan ${esc(t.n || 'patungan')}`, `<span class="v num" style="color:var(--ink-2)">+${rp(talSisa(t))}</span>`)).join('')
      + rin.map((x) => li(tile(x.r.cat || 'proyek', 36), esc(x.r.n), `Biasanya ${dm(x.d)}${x.d >= D.p.next ? `, abis ${gjWord()}` : ''}`, `<span class="v num" style="color:var(--ink-2)">+${rp(rutinMid(x.r))}</span>`)).join(''))
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 14, 2, ' style="flex:none;margin-top:2px"')}<span>Nggak dihitung ke uang bebas sampai beneran masuk${tal.length ? '. Tagihnya dari halaman Patungan' : ''}.</span></p>`);
}
function sgGeser(D) { // uang bebas minus: kewajiban yang belum jatuh tempo, masih bisa digeser atau dicicil
  const bs = billsDue(D.p).filter((b) => !b.stmt && diffD(b.next, D.T) > 0);
  return card(ct('Yang masih bisa digeser', more('Kewajiban', '#kewajiban')) + `<p class="cap">Belum jatuh tempo. Coba obrolin sama yang ditagih, atau geser ke abis ${gjWord()}.</p>`
    + (bs.length ? lst(bs.map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 36), esc(b.name), `${relDay(b.next)}${b.auto ? ', autodebet' : ''}`, `<span class="v num out">-${rp(b.amt)}</span>`)).join('')) : `<div class="empty">${ic('info', 18, 2)}Semua kewajiban sebelum ${gjWord()} udah jatuh tempo.</div>`), 'c12');
}
PAGES.sampai = () => {
  const D = sgData(), J = D.J, p = D.p, long = val('sg.m') === '3';
  const A = () => sgA(D);
  const pers = sgPers(D, long && isPro()), end = pers[pers.length - 1].next;
  const hero = live('sgh', () => sgHero(D, A()), 'section', ` class="c7 p7-hero" style="background:${BLUE_CARD}"`);
  const warn = live('sgw', () => sgWarnHtml(D, A()), 'div', ' class="g12 p7-wrow"');
  const btn3 = isPro() ? btn(long ? 'Sampai gajian aja' : 'Lihat 3 bulan ke depan', 's sm', { act: 'setr', data: { k: 'sg.m', v: long ? '' : '3' }, icon: 'calendar-range', is: 16 })
    : `<button type="button" class="btn s sm" data-act="setr" data-k="sg.m" data-v="${long ? '' : '3'}" aria-pressed="${long}">${ic('calendar-range', 16, 2)}Lihat 3 bulan ke depan ${proBadge()}</button>`;
  const lg = keys([['var(--chart-1)', live('sgk', () => `Kalau jajan ${rb(A())} sehari`, 'span')], ...(D.raw > 0 ? [['cmp', `Sesuai jatah ${rb(J.daily)}`]] : [])], 'gap:6px 16px');
  const mk = `<div class="p7-mk">${[['bill', 'Kewajiban'], ['card', 'Kartu'], ['rutin', 'Rutin'], ['gaji', isVar() ? 'Ganti bulan' : 'Gajian']].map(([k, t]) => `<span><i style="background:${SG_MK[k][1]}">${ic(SG_MK[k][0], 10, 2.6)}</i>${t}</span>`).join('')}</div>`;
  const sum3 = long && isPro() ? live('sg3', () => { const R_ = sgSeries(D, A(), pers); const rs = pers.map((P, i) => { const k = diffD(P.next, D.T), v = R_.pts.find((x) => x[0] === k)[1]; return [`background:${['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'][i]}`, `${isVar() ? 'Akhir ' + BULAN[addD(P.next, -1).getMonth()] : 'Pas gajian ' + dm(P.next)}`, `${v < 0 ? '-' : ''}${rb(Math.abs(v))}`]; }); return `<div class="only-l">${statKeys(rs, 3)}</div><div class="only-s">${statKeys(rs, 1)}</div>`; }) : '';
  const note3 = long && isPro() ? `<p class="cap">${isVar() ? 'Pemasukan belum dihitung karena belum pasti. Kewajiban sama rutin bulan depan udah ikut.' : `Gaji ${rb(S.user.income)} dianggap masuk tiap tanggal ${S.user.payday}. Kewajiban, cicilan, rutin, sama setoran target bulan depan udah ikut dihitung.`}</p>` : '';
  const pro3 = long && !isPro() ? proSlim(`Grafik sampai ${dm(sgPers(D, true)[2].next)}`, isVar() ? 'Kewajiban bulan depan ikut dihitung.' : 'Gajian sama tagihan ikut dihitung.', { icon: 'calendar-range' }) : '';
  const chart = card(`<div class="ct" style="flex-wrap:wrap;gap:8px 12px"><div style="min-width:0"><h2>Uang bebas per hari</h2><p class="cap">${dm(D.T)} sampai ${dm(end)}${long && isPro() ? ', 3 periode' : ''}</p></div>${btn3}</div>`
    + live('sgg', () => `<div class="only-l fit">${sgChart(D, A(), { W: 1060, H: 300, fs: 12, pers })}</div><div class="only-s fit">${sgChart(D, A(), { W: 334, H: 250, fs: 10, pers })}</div>`)
    + `<div class="p7-lgw">${lg}${mk}</div>` + sum3 + note3 + pro3, 'c12');
  const list = card(ct(`Kejadian uang sampai ${gjWord()}`, `<span class="cap">${p.left} hari lagi</span>`) + live('sge', () => sgList(D, A())), 'c7');
  const auto = `<div class="c5 p6-col">${live('sgd', () => sgAutoCard(D, A()), 'div', ' style="display:grid"')}${sgCardCard()}${sgMaybe(D)}</div>`;
  const sub = isVar() ? 'Dari uang yang udah masuk aja. Bayaran yang belum pasti nggak dihitung.' : `${HARI[D.T.getDay()]}, ${dm(D.T)} sampai gajian ${dm(p.next)}`;
  return head('Sampai gajian', sub, '')
    + `<div class="g12" style="align-items:stretch">${hero}${sgCtl(D)}</div>${warn}`
    + (D.raw <= 0 ? `<div class="g12">${sgGeser(D)}</div>` : '')
    + `<div class="g12">${chart}</div><div class="g12" style="align-items:start">${list}${auto}</div>`;
};
ACT.sgPick = (el) => { UI['sg.a'] = el.dataset.v; const r = document.querySelector('[data-in="sg.a"]'); if (r) r.value = el.dataset.v; refreshLive(); };
// Pindahin: buka form Pindah yang udah keisi (UI dikosongin pas ganti halaman, jadi diisi abis halamannya kebuka)
ACT.sgPindah = (el) => {
  const { from, to, a } = el.dataset;
  addEventListener('hashchange', () => { if (from) UI['pd.from'] = from; UI['pd.to'] = to; UI['pd.a'] = a; rerender(); }, { once: true });
  go('pindah');
};

// ---------- Beranda: kartu baru ----------
function sgBerandaCard(cls) {
  const D = sgData(), a = D.avg, R = sgRun(D, a), gw = gjWord();
  const tag = R.neg ? badge('Udah lewat', 'bad') : !R.enough ? badge(`${R.before} hari sebelum ${gw}`, 'w') : badge('Aman', 'ok', 'check');
  return card(ct(isVar() ? 'Sampai akhir bulan' : 'Sampai gajian', more('Liat perkiraan', '#sampai'))
    + `<div class="p7-sgb"><div style="display:grid;gap:6px;align-content:center;min-width:0">${R.neg ? '' : `<p class="cap" style="font-size:14px">${sgLead(D, a)}</p>`}<p class="p7-sgt">${sgBig(R)}</p><div>${tag}</div></div>${sgStrip(D, a)}</div>`
    + `<p class="cap">${D.raw <= 0 ? 'Liat kewajiban yang masih bisa digeser.' : D.enough ? `Rata-rata jajanmu ${rb(D.avg)} sehari, jatahmu ${rb(D.J.daily)}.` : 'Perkiraan makin pas setelah 2 minggu nyatet.'}</p>`, `${cls} p7-sgc`);
}
function temenBerandaCard(cls) {
  const open = talOpen('in'); if (!open.length) return '';
  const by = {};
  open.forEach((t) => { const k = t.who.trim(); const p = by[k] || (by[k] = { who: k, a: 0, items: [], old: t.t }); p.a += talSisa(t); p.items.push(t); if (t.t < p.old) p.old = t.t; });
  const ppl = Object.values(by).sort((x, y) => y.a - x.a), sum = ppl.reduce((s, x) => s + x.a, 0);
  const net = talByPerson().filter((x) => x.din > 0 && x.dout > 0)[0];
  const rows = ppl.slice(0, 3).map((x) => li(`<span class="p7-av">${esc(x.who[0] || '?')}</span>`, esc(x.who), `${x.items.some((t) => t.paid) ? 'Udah bayar sebagian' : 'Belum bayar'} · ${inDays(x.old)}`,
    `<span class="row p7-tg"><span class="v num">${rp(x.a)}</span>${onApp(x.who) ? btn('Tagih', 's sm', { act: 'p8Tagih', data: { k: talKey(x.who) }, icon: 'bell', is: 15 }) : ''}</span>`)).join('');
  return card(ct('Di temen', more('Patungan', '#patungan'))
    + `<div><p class="num p7-amt">${rp(sum)}</p><p class="cap">Masih di ${ppl.length} temen. Jatahmu naik lagi pas mereka bayar.</p></div>` + lst(rows)
    + (net ? `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 14, 2, ' style="flex:none;margin-top:2px"')}<span>${esc(net.who)} juga nalangin kamu ${rb(net.dout)}, jadi bersihnya ${net.net >= 0 ? `${esc(net.who)} kurang ${rb(net.net)} ke kamu` : `kamu kurang ${rb(-net.net)} ke ${esc(net.who)}`}.</span></p>` : ''), cls);
}
// ajakan Tutup periode: cuma 3 hari pertama setelah gajian, dan gajinya udah kecatat
function tutupDone(pp) { return Object.keys(S.periode?.done || {}).some((k) => ymd(new Date(k)) === ymd(pp.start) || k === ymdK(pp.start)); }
function tutupInvite() {
  const p = period(), T = today(), k = diffD(T, p.start);
  if (k < 0 || k > 2) return '';
  const pp = prevPeriod(); if (tutupDone(pp)) return '';
  if (!isVar() && !txIn(addD(p.start, -3), addD(T, 1)).some((x) => isIncome(x) && x.cat === 'gaji')) return '';
  const rows = sisaPeriode(pp).filter((r) => r.sisa > 0), sum = rows.reduce((a, r) => a + r.sisa, 0);
  const t = `Periode ${dm(pp.start)} sampai ${dm(addD(pp.next, -1))} udah selesai.${rows.length ? ` Ada sisa ${rb(sum)} di ${rows.length} kategori.` : ''}`;
  return `<section class="p7-tutup" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 240, 120)}${orn.spark('right:30px;top:14px', 14, '#f6ddd2')}<span class="p7-ti" style="${GLASS}">${ic('calendar-check', 22, 2)}</span>`
    + `<div style="flex:1 1 300px;min-width:0;position:relative"><b style="font-size:17px;line-height:23px;display:block">${t}</b><p style="font-size:14px;line-height:19px;color:var(--on-hero-2);margin-top:2px">${rows.length ? `Pilih sisanya mau kebawa atau masuk target. Lewat ${dm(addD(p.start, 2))}, balik ke jatah sendiri.` : 'Liat ringkasannya, cuma semenit.'}</p></div>`
    + `<a class="btn sm" href="#budget-tutup" style="background:#fff;color:var(--brand-ink);flex:none;position:relative">Tutup periode</a></section>`;
}
// Pasang di HP: kartu (bukan popup) setelah kunjungan ketiga. Nanti = muncul lagi 14 hari kemudian, paling banyak 2 kali
let PWA_EV = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); PWA_EV = e; });
addEventListener('appinstalled', () => { if (S && S.pwa) { S.pwa.installed = true; save(); rerender(); } });
const pwaSolo = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pwaIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const pwaWide = () => innerWidth >= 1024;
function pwaShow() {
  const P = S.pwa || {};
  if (P.installed || pwaSolo() || diClaude() || (P.visits || 0) < 3) return false; // dari halaman Claude nggak bisa dipasang
  const n = P.shown || 0;
  return n === 0 || (n < 3 && diffD(today(), P.nanti || today()) >= 14);
}
function pwaSteps() {
  const st = (n, t) => `<li><span class="p7-sn">${n}</span><span>${t}</span></li>`;
  if (pwaIos()) return `<ol class="p7-steps">${st(1, `Pencet tombol Bagikan ${ic('share', 15, 2, ' style="vertical-align:-2px"')} di Safari`)}${st(2, 'Pilih <b>Tambah ke Layar Utama</b>')}</ol>`;
  if (pwaWide()) return `<ol class="p7-steps">${st(1, `Pencet ikon pasang ${ic('monitor-down', 15, 2, ' style="vertical-align:-2px"')} di ujung kolom alamat Chrome`)}${st(2, 'Atau buka menu titik tiga, pilih <b>Pasang Gaboncosplis</b>')}</ol>`;
  return `<ol class="p7-steps">${st(1, `Buka menu titik tiga ${ic('ellipsis-vertical', 15, 2, ' style="vertical-align:-2px"')} di Chrome`)}${st(2, 'Pilih <b>Pasang aplikasi</b> atau <b>Tambahkan ke layar utama</b>')}</ol>`;
}
// kartu Pasang paling atas Beranda selama belum dipasang
function pwaTop() { const c = pwaBerandaCard('c12'); return c ? `<div class="g12">${c}</div>` : ''; }
function pwaBerandaCard(cls) {
  const P = S.pwa || (S.pwa = { visits: 0, nanti: 0, shown: 0 }), k = ymd(today());
  if (P.last !== k) { P.last = k; P.visits = (P.visits || 0) + 1; save(); } // satu kunjungan per hari
  if (!pwaShow()) return '';
  const how = pwaIos() || val('pwa.how') === '1', dev = pwaWide() ? 'laptop' : 'layar HP';
  const phone = `<span class="p7-phone" aria-hidden="true"><i class="p7-notch"></i>${G(30)}<i class="p7-l1"></i><i class="p7-l2"></i></span>`;
  return card(`<div class="p7-pwa">${phone}<div style="display:grid;gap:6px"><b style="font-size:17px;line-height:22px">Pasang Gaboncosplis di ${dev}</b><p class="cap" style="font-size:14px;line-height:19px">Kebuka kayak app, tetap bisa nyatet walau sinyal jelek.${pwaWide() ? '' : ' Tekan lama ikonnya buat langsung ke Catat.'}</p>${how ? pwaSteps() : ''}</div>`
    + `<div class="p7-pwab">${btn('Nanti', 's sm', { act: 'pwaNanti' })}${how ? btn('Udah kepasang', 'p sm', { act: 'pwaUdah', icon: 'check', is: 16 }) : btn('Pasang', 'p sm', { act: 'pwaPasang', icon: 'download', is: 16 })}</div></div>`, `${cls} p7-pwac`);
}
ACT.pwaPasang = async () => {
  if (PWA_EV) { PWA_EV.prompt(); const r = await PWA_EV.userChoice.catch(() => null); PWA_EV = null; if (r && r.outcome === 'accepted') { S.pwa.installed = true; save(); toast('Gaboncosplis udah kepasang', null, 'smartphone'); } return 'render'; }
  UI['pwa.how'] = '1'; toast('Ikutin dua langkah di kartunya ya', null, 'smartphone'); return 'render';
};
ACT.pwaNanti = () => {
  const old = { ...S.pwa }; S.pwa.shown = (S.pwa.shown || 0) + 1; S.pwa.nanti = iso(today()); save();
  toast(S.pwa.shown >= 3 ? 'Oke, nggak ditawarin lagi. Bisa dipasang kapan aja dari Akun' : 'Oke, ditawarin lagi 14 hari lagi', () => { S.pwa = old; }, 'clock'); return 'render';
};
ACT.pwaUdah = () => { S.pwa.installed = true; save(); toast('Sip, Gaboncosplis udah ada di layar HP-mu', null, 'smartphone'); return 'render'; };
// pengingat Ekspor tiap bulan: data fase 1 cuma ada di browser ini
function eksporDue() {
  const T = today(), last = S.eksporAt || S.user.since || iso(T);
  if (diffD(T, last) < 30) return false;
  return !S.eksporNanti || diffD(T, S.eksporNanti) >= 30;
}
function eksporBerandaCard(cls) {
  if (!eksporDue()) return '';
  const last = S.eksporAt ? `Terakhir ekspor ${dm(S.eksporAt)}.` : 'Belum pernah ekspor.';
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('download', '#0F8BA0', 40)}<div style="flex:1;min-width:0"><b style="font-size:16px;line-height:21px">Simpen cadangan bulan ini</b><p class="cap" style="margin-top:2px">Datamu cuma ada di browser ini. ${last} Ekspor sebulan sekali biar aman kalau ganti HP.</p></div></div>`
    + `<div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:wrap">${btn('Nanti', 's sm', { act: 'eksporNanti' })}${btn('Ekspor', 'p sm', { href: '#data', icon: 'download', is: 16 })}</div>`, cls);
}
ACT.eksporNanti = () => { const o = S.eksporNanti; S.eksporNanti = iso(today()); save(); toast('Oke, diingetin lagi bulan depan', () => { S.eksporNanti = o; }, 'clock'); return 'render'; };
// catat kapan terakhir ekspor CSV (tombol Unduh CSV di halaman Impor & ekspor)
if (ACT.p5ex) { const ex0 = ACT.p5ex; ACT.p5ex = async (...a) => { const r = await ex0(...a); S.eksporAt = iso(new Date()); save(); return r; }; }
// baris kartu baru di Beranda, ditaruh abis baris pertama (lihat berandaLayout)
function berandaExtra() {
  const rt = typeof rutinBerandaCard === 'function' ? rutinBerandaCard() || '' : '';
  const n1 = 1 + (talOpen('in').length ? 1 : 0) + (rt ? 1 : 0), c1 = n1 === 3 ? 'c4' : n1 === 2 ? 'c6' : 'c12';
  const cr = n1 === 2 && rt ? ['c7', 'c5'] : [c1, c1]; // kartu rutin lebih tinggi: dikasih kolom lebih sempit biar seimbang
  const r1 = [sgBerandaCard(cr[0]), temenBerandaCard(c1), rt ? `<div class="${cr[1]} p6-col">${rt}</div>` : ''].filter(Boolean);
  const r2 = [eksporBerandaCard('c12')].filter(Boolean); // kartu Pasang dipindah ke paling atas (pwaTop)
  const pd = typeof perluBerandaCard === 'function' ? perluBerandaCard() : ''; // pembayaran dari notifikasi yang belum dicek (pages10.js)
  return (pd ? `<div class="g12">${pd}</div>` : '') + `<div class="g12" style="align-items:stretch">${r1.join('')}</div>` + (r2.length ? `<div class="g12" style="align-items:stretch">${r2.join('')}</div>` : '');
}

// ---------- Akun: Pasang di HP ----------
function pwaAkun() {
  const on = !!S.pwa?.installed || pwaSolo();
  const st = on ? row5('circle-check', '#2B8A3E', 'Udah kepasang di HP ini', 'Buka dari ikon Gaboncosplis. Tekan lama ikonnya buat langsung ke Catat.', '')
    : row5('smartphone', '#257de0', 'Pasang Gaboncosplis di HP', 'Kebuka kayak app, tetap bisa nyatet walau sinyal jelek', diClaude() ? '' : btn('Pasang', 's sm', { act: 'pwaPasang' }));
  const os = (i, t, s1, s2) => `<div class="p7-os"><b class="row" style="gap:8px;font-size:15px">${ic(i, 17, 2)}${t}</b><ol class="p7-steps">${s1}${s2}</ol></div>`;
  const st1 = (n, t) => `<li><span class="p7-sn">${n}</span><span>${t}</span></li>`;
  return grp5('Pasang di HP', lst(st)
    + `<div class="p7-oss">${os('smartphone', 'Android', st1(1, 'Buka Gaboncosplis di Chrome'), st1(2, 'Pencet <b>Pasang</b>, atau menu titik tiga, lalu <b>Pasang aplikasi</b>'))}${os('smartphone', 'iPhone', st1(1, `Buka di Safari, pencet <b>Bagikan</b> ${ic('share', 14, 2, ' style="vertical-align:-2px"')}`), st1(2, 'Pilih <b>Tambah ke Layar Utama</b>'))}</div>`
    + `<p class="cap row" style="gap:8px;align-items:flex-start;padding:0 0 8px">${ic('share-2', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Udah kepasang di Android? Teks notifikasi atau SMS pembayaran bisa langsung dibagiin ke Gaboncosplis, masuknya ke <a class="brand" href="#perlu-dicek" style="font-weight:600">Perlu dicek</a>.</span></p>`
    + `<p class="cap" style="padding:0 0 14px">${diClaude() ? 'Pemasangan cuma bisa dari websitenya langsung, bukan dari halaman Claude. ' : ''}Data fase 1 kesimpen di browser HP itu. Kalau mau ganti HP, <a class="brand" href="#data" style="font-weight:600">ekspor dulu</a> biar nggak ilang.</p>`);
}

// ---------- Menu HP: keterangan kecil ----------
function sgMenuMeta() { const D = sgData(), R = sgRun(D, D.avg); return R.neg ? 'Udah lewat' : R.enough ? 'Aman' : `Habis ${dm(R.out)}`; }
const temenMeta = () => { const s = talOpen('in').reduce((a, t) => a + talSisa(t), 0); return s ? `${rb(s)} di temen` : ''; };

// ---------- Laporan: bagianmu aja + ringkasan per acara ----------
const spentOwn = (from, to, fn = isSpend) => txIn(from, to).filter(fn).reduce((a, x) => a + own(x), 0);
function catOwn(from, to, fn = isSpend) { // per kategori: patungan bagianmu, transaksi pecahan per baris rincian
  const m = {};
  txIn(from, to).filter(fn).forEach((x) => { if (x.split) x.split.forEach((l) => { m[l.cat] = (m[l.cat] || 0) + l.a; }); else m[x.cat] = (m[x.cat] || 0) + own(x); });
  return m;
}
function acaraLaporan() {
  const list = (S.acara || []).map((a) => ({ a, used: acaraSpent(a), n: acaraTx(a).length })).filter((x) => x.used > 0 || x.a.st !== 'selesai');
  if (!list.length) return '';
  const T = today();
  return card(ct('Per acara', more('Budget', '#budget')) + list.map(({ a, used, n }) => {
    const p = a.budget ? used / a.budget : 0, to = new Date(a.to), from = new Date(a.from), k = diffD(to, T);
    const when = T < from ? `mulai ${inDays(from)}` : k >= 0 ? `selesai ${k} hari lagi` : 'udah selesai';
    return `<a href="#acara-${a.id}" style="display:grid;gap:8px"><div class="row" style="gap:10px">${itile(a.icon || 'tag', a.color || 'var(--brand-mark)', 36)}<div style="flex:1;min-width:0"><b style="font-size:15px">${esc(a.name)}</b><p class="cap">#${esc(a.tag)} · ${dm(from)} sampai ${dm(to)} · ${when}</p></div><span class="cap num" style="text-align:right;white-space:nowrap"><b style="color:var(--ink);font-size:15px">${rb(used)}</b><br>dari ${rb(a.budget || 0)}</span></div>${pbar(p, p > 1 ? 'var(--warning)' : '')}<span class="cap">${n} transaksi${p > 1 ? `, lewat ${rb(used - a.budget)}` : a.budget ? `, sisa ${rb(a.budget - used)}` : ''}. ${a.src === 'target' ? 'Dananya dari target.' : 'Dananya dari jatah.'}</span></a>`;
  }).join('<span style="height:1px;background:var(--separator)"></span>') + '<p class="cap">Yang masuk acara ditentuin tag-nya, bukan tanggalnya. Belanja acara tetap keitung di kategorinya masing-masing.</p>');
}

// ---------- Aset: talangan di temen = piutang, tagihan kartu berjalan + utang kartu lama + utang ke temen = utang ----------
function asetPiutang() {
  const open = talOpen('in'); if (!open.length) return '';
  const n = new Set(open.map((t) => t.who.trim().toLowerCase())).size;
  return lia('#patungan', stile('hand-coins', '#2B8A3E', 36), 'Di temen', `Talangan patungan, ${n} orang`, `<span class="v num">${rp(open.reduce((a, t) => a + talSisa(t), 0))}</span>`);
}
function asetUtang() {
  const rev = S.bills.filter((b) => b.revolve && !b.done).map((b) => lia(`#kewajiban-${b.id}`, billLogo(b, 36), esc(b.name), `Tagihan lama, ${rb(b.amt)} sebulan`, `<span class="v num out">-${rp(billSisa(b))}</span>`));
  const cs = S.wallets.filter((w) => w.bal < 0).map((w) => lia(`#dompet-${w.id}`, wlogo(w.id, 36), esc(w.name), isCardW(w) ? 'Tagihan kartu berjalan' : 'Saldo minus', `<span class="v num out">-${rp(-w.bal)}</span>`));
  const by = {}; talOpen('out').forEach((t) => { const k = t.who.trim(); by[k] = (by[k] || 0) + talSisa(t); });
  const tm = Object.entries(by).map(([who, a]) => lia('#patungan', `<span class="p7-av">${esc(who[0] || '?')}</span>`, `Ke ${esc(who)}`, 'Dibayarin temen, belum diganti', `<span class="v num out">-${rp(a)}</span>`));
  return [...rev, ...cs, ...tm].join('');
}
