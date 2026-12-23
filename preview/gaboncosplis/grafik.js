/* Gaboncosplis prototype: grafik, ikut "Sistem grafik" di Gaboncosplis Design System
   - satu grafik, satu pesan. Warna seri chart-1 sampai chart-4 (ikut palet), pembanding/Lainnya chart-muted
   - lewat jatah pakai warning, nggak pernah merah
   - batang 4px sudut atas membulat nempel ke dasar, garis 2px ujung bulat, titik terakhir ditandai
   - teks selalu ink / ink-2, garis acuan putus-putus ink-2 60%, nggak pakai grid penuh
   - label langsung cuma di titik penting (tertinggi, terakhir) */
'use strict';

const f1 = (n) => (+n).toFixed(1);
const G_REF = 'stroke="var(--ink-2)" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="3 4"';
const G_BASE = 'stroke="var(--separator)" stroke-width="1"';
function bpath(x, y, w, h, r = 4) {
  if (!(h > .5)) return '';
  r = Math.min(r, w / 2, h);
  return `M${f1(x)},${f1(y + h)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h)}Z`;
}
// teks di dalam grafik: biasa ink-2, penting (b) ink tebal
const gt = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.a ? ` text-anchor="${o.a}"` : ''} font-size="${o.fs || 11}"${o.b ? ' font-weight="600"' : ''} fill="var(--ink${o.b ? '' : '-2'})">${t}</text>`;
const gsvg = (W_, H, aria, s) => `<svg class="gb-chart" width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="${esc(aria)}">${s}</svg>`;
// legend DS: kotak 10px + kata. c = warna, 'ref' = garis acuan, 'cmp' = garis pembanding putus-putus
function keys(it, style = '') {
  return `<div class="gb-keys"${style ? ` style="${style}"` : ''}>${it.map(([c, l]) => `<span>${c === 'ref' ? '<i class="gb-keys__dash gb-keys__ref"></i>' : c === 'cmp' ? '<i class="gb-keys__dash"></i>' : `<i style="background:${c}"></i>`}${l}</span>`).join('')}</div>`;
}
// warna seri tetap urut, yang kelima ke atas digabung "Lainnya"
const SERI = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
function top4(list, other = 'Lainnya') { // list [[label, v, extra]] udah urut gede ke kecil
  const a = list.slice(0, 4).map((x, i) => [x[0], x[1], SERI[i], x[2]]);
  const rest = list.slice(4).reduce((s, x) => s + x[1], 0);
  if (rest > 0) a.push([other, rest, 'var(--chart-muted)', null]);
  return a;
}

// ---------- batang harian + garis jatah (Beranda "20 hari terakhir") ----------
// kapsul modern: jalur tipis di belakang tiap hari, batang kapsul bergradasi warna palet (--dn-1/--dn-2),
// lewat jatah = gradasi warning + garis miring (bukan cuma warna), angka penting di gelembung
function capDefs(id) {
  return `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--dn-2)"/><stop offset="1" style="stop-color:var(--dn-1)"/></linearGradient>`
    + `<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--db-w2)"/><stop offset="1" style="stop-color:var(--warning)"/></linearGradient>`
    + `<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="6" fill="#fff" fill-opacity=".38"/></pattern></defs>`;
}
const cap = (x, y, w, h, fill, extra = '') => (h > .5 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(w / 2, h / 2))}" fill="${fill}"${extra}/>` : '');
// gelembung angka: kotak ink membulat + segitiga kecil nunjuk ke batang
function bubble(x, y, t, W_, fs = 11) {
  const w = t.length * fs * .58 + 14, h = fs + 9, bx = Math.min(W_ - w - 1, Math.max(1, x - w / 2)), by = y - h - 6;
  return `<g class="gb-bub"><rect x="${f1(bx)}" y="${f1(by)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="var(--ink)"/><path d="M${f1(x - 4)},${f1(by + h)}L${f1(x)},${f1(by + h + 5)}L${f1(x + 4)},${f1(by + h)}Z" fill="var(--ink)"/>`
    + `<text x="${f1(bx + w / 2)}" y="${f1(by + h / 2 + fs * .36)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="var(--surface)">${t}</text></g>`;
}
function daybars(series, J, W_ = 640, H = 200, fs = 11) {
  const L = 2, R = 2, T = 30, B = 20, pw = W_ - L - R, ph = H - T - B, n = series.length, step = pw / n, bw = Math.min(20, step * .62), id = 'gdb' + W_;
  const max = Math.max(J * 1.12, ...series.map((x) => x.v), 1000) * 1.02, Y = (v) => T + ph - v / max * ph;
  const top = series.reduce((m, x, i) => (x.v > series[m].v ? i : m), 0), last = n - 1;
  let s = capDefs(id);
  series.forEach((x, i) => {
    const xx = L + i * step + (step - bw) / 2, over = x.v > J, h = Y(0) - Y(x.v), tip = `<title>${i === last ? 'Hari ini' : dm(x.d)}: ${rp(x.v)}${over ? ', lewat jatah' : ''}</title>`;
    s += cap(xx, T, bw, ph, 'var(--fill)', ' fill-opacity=".7"');
    if (i === last) s += cap(xx - 3, Y(x.v) - 3, bw + 6, h + 6, `url(#${id}a)`, ' fill-opacity=".22"');
    s += `<g>${tip}${cap(xx, Y(x.v), bw, h, `url(#${id}${over ? 'w' : 'a'})`)}${over ? cap(xx, Y(x.v), bw, h, `url(#${id}h)`) : ''}</g>`;
  });
  s += `<line x1="${L}" x2="${W_ - R}" y1="${f1(Y(J))}" y2="${f1(Y(J))}" stroke="var(--ink)" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  const cx = (i) => L + i * step + step / 2;
  s += bubble(cx(top), Y(series[top].v), rb(series[top].v), W_, fs);
  if (last !== top) s += `<circle cx="${f1(cx(last))}" cy="${f1(Y(series[last].v) - 8)}" r="3" fill="var(--dn-1)"/>`;
  [[0, 'start'], [Math.floor(n / 2), 'middle'], [last, 'end']].forEach(([i, a]) => {
    const x = a === 'start' ? L + (step - bw) / 2 : a === 'end' ? W_ - R - (step - bw) / 2 : cx(i);
    s += gt(x, H - 5, i === last ? (last !== top ? `Hari ini ${rb(series[last].v)}` : 'Hari ini') : dm(series[i].d), { a, fs, b: i === last });
  });
  const over = series.filter((x) => x.v > J).length;
  return gsvg(W_, H, `Pengeluaran harian ${n} hari terakhir dibanding jatah ${rp(J)}. ${n - over} hari aman, ${over} hari lewat. Paling gede ${rp(series[top].v)}.`, s);
}

// ---------- 7 hari: minggu ini vs minggu lalu (pembanding = kapsul abu) ----------
function weekBars(cur, prev, labels, J, W_ = 330, H = 150, fs = 11) {
  const L = 2, R = 2, T = 30, B = 20, pw = W_ - L - R, ph = H - T - B, n = cur.length, step = pw / n, bw = Math.min(14, step * .3), id = 'gwb' + W_;
  const max = Math.max(...cur, ...prev, 1000) * 1.04, Y = (v) => T + ph - v / max * ph;
  const top = cur.indexOf(Math.max(...cur));
  let s = capDefs(id);
  cur.forEach((v, i) => {
    const m = L + i * step + step / 2;
    s += cap(m - bw - 2, T, bw * 2 + 4, ph, 'var(--fill)', ' fill-opacity=".55"')
      + `<g><title>${labels[i]} minggu lalu: ${rp(prev[i])}</title>${cap(m - bw - 1, Y(prev[i]), bw, Y(0) - Y(prev[i]), 'var(--chart-muted)', ' fill-opacity=".55"')}</g>`
      + `<g><title>${labels[i]}: ${rp(v)}</title>${cap(m + 1, Y(v), bw, Y(0) - Y(v), `url(#${id}a)`)}</g>`
      + gt(m, H - 5, i === n - 1 ? 'Hari ini' : labels[i], { a: 'middle', fs, b: i === n - 1 });
    if (i === top) s += bubble(m + 1 + bw / 2, Y(v), rb(v), W_, fs);
  });
  return gsvg(W_, H, `7 hari terakhir dibanding minggu lalu. Paling gede ${labels[top]} ${rp(cur[top])}.`, s);
}

// ---------- garis numpuk: periode ini vs periode lalu (putus-putus) + garis budget ----------
function cumLine(cur, prev, len, cap, W_ = 640, H = 220, fs = 11, nm = ['Ini', 'Lalu']) {
  const R = W_ < 420 ? 78 : 104, L = 2, T = 18, B = 20, pw = W_ - L - R, ph = H - T - B;
  const max = Math.max(cap || 0, ...cur, ...prev, 1000) * 1.06;
  const X = (i) => L + i * pw / Math.max(1, len - 1), Y = (v) => T + ph - v / max * ph, gid = 'gcl' + W_;
  const pl = (a) => a.map((v, i) => `${f1(X(i))},${f1(Y(v))}`).join(' ');
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--chart-1);stop-opacity:.2"/><stop offset="1" style="stop-color:var(--chart-1);stop-opacity:0"/></linearGradient></defs>`
    + `<line x1="${L}" x2="${f1(X(len - 1))}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" ${G_BASE}/>`;
  if (cap) s += `<line x1="${L}" x2="${f1(X(len - 1))}" y1="${f1(Y(cap))}" y2="${f1(Y(cap))}" ${G_REF}/>` + gt(L, Y(cap) - 6, `Budget ${rb(cap)}`, { fs });
  const ends = [];
  const pv = prev.slice(0, len);
  if (pv.length) { s += `<polyline points="${pl(pv)}" fill="none" stroke="var(--chart-muted)" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round" stroke-linecap="round"/>`; ends.push([Y(pv[pv.length - 1]), nm[1], pv[pv.length - 1], 0]); }
  if (cur.length) {
    const n = cur.length - 1;
    s += `<polygon points="${f1(X(0))},${f1(Y(0))} ${pl(cur)} ${f1(X(n))},${f1(Y(0))}" fill="url(#${gid})"/><polyline points="${pl(cur)}" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<circle cx="${f1(X(n))}" cy="${f1(Y(cur[n]))}" r="4" fill="var(--chart-1)" stroke="var(--surface)" stroke-width="2"/>`;
    ends.push([Y(cur[n]), nm[0], cur[n], 1]);
  }
  // label ujung di kanan, dijauhin biar nggak numpuk
  ends.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ends.length; i++) ends[i][0] = Math.max(ends[i][0], ends[i - 1][0] + 15);
  ends.forEach(([y, n, v, b]) => { s += `<text x="${f1(X(len - 1) + 8)}" y="${f1(y + 4)}" font-size="${fs}"><tspan fill="var(--ink-2)">${n} </tspan><tspan fill="var(--ink)"${b ? ' font-weight="600"' : ''}>${rb(v)}</tspan></text>`; });
  [[0, 'start'], [Math.floor((len - 1) / 2), 'middle'], [len - 1, 'end']].forEach(([i, a]) => { s += gt(X(i), H - 5, `Hari ${i + 1}`, { a, fs }); });
  return gsvg(W_, H, `Pengeluaran numpuk ${nm[0]} ${rp(cur[cur.length - 1] || 0)}${pv.length ? `, ${nm[1]} ${rp(pv[Math.min(cur.length, pv.length) - 1] || 0)} di hari yang sama` : ''}${cap ? `, budget ${rp(cap)}` : ''}.`, s);
}

// ---------- rata-rata per hari dalam seminggu ----------
function dowBars(vals, J, W_ = 330, H = 170, fs = 11) {
  const L = 2, R = 2, T = 20, B = 20, pw = W_ - L - R, ph = H - T - B, n = vals.length, step = pw / n, bw = Math.min(28, step * .58);
  const max = Math.max(J * 1.12, ...vals, 1000) * 1.06, Y = (v) => T + ph - v / max * ph, top = vals.indexOf(Math.max(...vals));
  const DN = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  let s = `<line x1="${L}" x2="${W_ - R}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" ${G_BASE}/>`;
  vals.forEach((v, i) => {
    const x = L + i * step + (step - bw) / 2, over = v > J;
    s += `<path d="${bpath(x, Y(v), bw, Y(0) - Y(v))}" fill="var(--${over ? 'warning' : 'chart-1'})"><title>${DN[i]}: rata-rata ${rp(v)}</title></path>` + gt(x + bw / 2, H - 5, DN[i], { a: 'middle', fs, b: i === top });
  });
  s += `<line x1="${L}" x2="${W_ - R}" y1="${f1(Y(J))}" y2="${f1(Y(J))}" ${G_REF}/>`;
  s += gt(Math.min(W_ - 24, Math.max(24, L + top * step + step / 2)), Y(vals[top]) - 6, rb(vals[top]), { a: 'middle', b: 1, fs });
  return gsvg(W_, H, `Rata-rata pengeluaran per hari. Paling boros ${DN[top]} ${rp(vals[top])}, jatah ${rp(J)}.`, s);
}

// ---------- bar progres (DS BudgetBar): isi brand-mark, lewat / mepet warning ----------
const fillOf = (c, p) => (c === 'var(--warning)' || p > 1 ? 'var(--warning)' : 'var(--brand-mark)');
function pbar(p, c, plan) {
  const mk = plan != null ? `<i style="position:absolute;left:${(Math.min(1, plan) * 100).toFixed(1)}%;top:-3px;bottom:-3px;width:2px;border-radius:1px;background:var(--ink);opacity:.55"></i>` : '';
  return `<div style="position:relative;height:8px;border-radius:999px;background:var(--fill)"><i style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(100, Math.max(0, p * 100)).toFixed(1)}%;border-radius:999px;background:${fillOf(c, p)}"></i>${mk}</div>`;
}
function hbar(lead, name, v, max, col, right) {
  return `<div class="row" style="gap:10px">${lead}<div style="flex:1;min-width:0;display:grid;gap:6px"><div class="between" style="gap:8px"><b style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</b><span class="cap num" style="white-space:nowrap">${right}</span></div><div style="height:8px;border-radius:999px;background:var(--fill)"><i style="display:block;height:100%;width:${Math.max(2, Math.min(100, v / (max || 1) * 100)).toFixed(1)}%;border-radius:999px;background:${fillOf(col, 0)}"></i></div></div></div>`;
}

// ---------- donut: maksimal 5 potong, celah 2px, total di tengah ----------
function donut(items, center, sub, size = 168, sw = 22, extra = '') {
  // donut modern: potongan ujung bulat dengan jeda, jalur tipis di belakang, cincin dalam tipis, tengahnya total + chip
  const r = (size - sw) / 2, c = 2 * Math.PI * r, tot = items.reduce((a, x) => a + x[1], 0) || 1, gap = items.length > 1 ? sw + 4 : 0, m = size / 2;
  let acc = 0, arcs = '';
  items.forEach(([l, v, col]) => {
    const len = v / tot * c, d = Math.max(.01, len - gap);
    arcs += `<circle cx="${m}" cy="${m}" r="${f1(r)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${f1(d)} ${f1(c)}" stroke-dashoffset="${f1(-(acc + gap / 2))}"><title>${esc(l)}: ${rp(v)}</title></circle>`;
    acc += len;
  });
  const track = `<circle cx="${m}" cy="${m}" r="${f1(r)}" fill="none" stroke="var(--fill)" stroke-width="${f1(sw * .55)}"/><circle cx="${m}" cy="${m}" r="${f1(r - sw / 2 - size * .045)}" fill="none" stroke="var(--separator)" stroke-width="1" stroke-dasharray="1.5 4"/>`;
  return `<div class="gb-donut" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(items.map(([l, v]) => `${l} ${rb(v)}`).join(', '))}" style="transform:rotate(-90deg)">${track}${arcs}</svg><div class="gb-donut__c"><span>${sub}</span><b class="num">${center}</b>${extra}</div></div>`;
}
// legend donut: titik warna, nama, nominal + persen, terus batang tipis porsinya
function legBars(items, tot, extra) {
  const mx = Math.max(...items.map((x) => x[1]), 1);
  return `<div class="gb-lb">${items.map((x, i) => `<div class="gb-lb__r"><div class="gb-lb__t"><i style="background:${x[2]}"></i><span class="gb-lb__n">${esc(x[0])}</span><b class="num">${rb(x[1])}</b><small>${tot ? Math.round(x[1] / tot * 100) + '%' : ''}</small></div><div class="gb-lb__m"><div class="gb-lb__b"><span style="width:${f1(x[1] / mx * 100)}%;background:${x[2]}"></span></div>${extra ? `<span class="gb-lb__x">${extra(x, i) || ''}</span>` : ''}</div></div>`).join('')}</div>`;
}
// legend donut / batang bertumpuk: kotak warna, nama, nominal (+ persen)
function legRows(items, tot, extra) {
  return `<div class="gb-leg">${items.map((x, i) => `<div class="gb-leg__r"><i style="background:${x[2]}"></i><span class="gb-leg__n">${esc(x[0])}</span><span class="gb-leg__v num">${rb(x[1])}<small>${tot ? Math.round(x[1] / tot * 100) + '%' : ''}${extra ? extra(x, i) : ''}</small></span></div>`).join('')}</div>`;
}

// ---------- batang bertumpuk 100% (ke mana gaji pergi). Sisa = track kosong ----------
function segBar(items, total, h = 18) {
  const used = items.reduce((a, x) => a + x[1], 0), rest = Math.max(0, total - used);
  return `<div class="gb-seg" style="height:${h}px" role="img" aria-label="${esc(items.map(([l, v]) => `${l} ${rb(v)}`).join(', '))}${rest ? `, sisa ${rb(rest)}` : ''}">${items.filter((x) => x[1] > 0).map(([l, v, c]) => `<i title="${esc(l)}: ${rp(v)}" style="flex:${v} 1 0;background:${c}"></i>`).join('')}${rest ? `<i title="Sisa: ${rp(rest)}" style="flex:${rest} 1 0;background:transparent"></i>` : ''}</div>`;
}

// ---------- garis + area (saldo / kekayaan naik turun) ----------
function areaLine(vals, xl, o = {}) {
  const W_ = o.W || 640, H = o.H || 200, fs = o.fs || 11, L = 2, R = o.R ?? 70, T = 22, B = 20, pw = W_ - L - R, ph = H - T - B, n = vals.length;
  const mn = Math.min(0, ...vals), mx = Math.max(...vals, 1) * 1.1, X = (i) => L + i * pw / Math.max(1, n - 1), Y = (v) => T + ph - (v - mn) / (mx - mn || 1) * ph, gid = 'gal' + W_ + (o.id || '');
  const pts = vals.map((v, i) => `${f1(X(i))},${f1(Y(v))}`).join(' ');
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--chart-1);stop-opacity:.2"/><stop offset="1" style="stop-color:var(--chart-1);stop-opacity:0"/></linearGradient></defs>`
    + `<line x1="${L}" x2="${f1(X(n - 1))}" y1="${f1(Y(mn))}" y2="${f1(Y(mn))}" ${G_BASE}/>`
    + `<polygon points="${f1(X(0))},${f1(Y(mn))} ${pts} ${f1(X(n - 1))},${f1(Y(mn))}" fill="url(#${gid})"/><polyline points="${pts}" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
    + vals.map((v, i) => `<circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="9" fill="transparent"><title>${esc(xl[i] || '')}: ${rp(v)}</title></circle>`).join('')
    + `<circle cx="${f1(X(n - 1))}" cy="${f1(Y(vals[n - 1]))}" r="4" fill="var(--chart-1)" stroke="var(--surface)" stroke-width="2"/>`
    + gt(X(n - 1) + 8, Y(vals[n - 1]) + 4, rb(vals[n - 1]), { b: 1, fs: fs + 1 });
  xl.forEach((t, i) => { if (t) s += gt(X(i), H - 5, t, { a: i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle', fs, b: i === n - 1 }); });
  return gsvg(W_, H, o.aria || '', s);
}
