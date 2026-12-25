/* Gaboncosplis: grafik, ikut "Sistem grafik" di Gaboncosplis Design System
   - satu grafik, satu pesan. Warna seri chart-1 sampai chart-4 (ikut palet), pembanding/Lainnya chart-muted
   - lewat jatah pakai merah (critical), mepet tetep warning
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
const gsvg = (W_, H, aria, s, m = '') => `<svg class="gb-chart"${m ? ` data-m="${m}"` : ''} width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="${esc(aria)}">${s}</svg>`;
// garis titik-titik acuan: titik bulat dengan jarak sama persis dari ujung kiri sampai ujung kanan (simetris)
function gdots(x0, x1, y, gap, op = .55) {
  const n = Math.max(1, Math.round((x1 - x0) / gap)), dx = (x1 - x0) / n;
  let c = ''; for (let k = 0; k <= n; k++) c += `<circle cx="${(x0 + k * dx).toFixed(2)}" cy="${f1(y)}" r="1.15"/>`;
  return `<g style="fill:var(--ink)" fill-opacity="${op}">${c}</g>`;
}
// legend DS: kotak 10px + kata. c = warna, 'ref' = garis acuan, 'cmp' = garis pembanding putus-putus
function keys(it, style = '') {
  return `<div class="gb-keys"${style ? ` style="${style}"` : ''}>${it.map(([c, l]) => `<span>${c === 'ref' ? '<i class="gb-keys__dash gb-keys__ref"></i>' : c === 'dot' ? '<i class="gb-keys__dot"></i>' : c === 'cmp' ? '<i class="gb-keys__dash"></i>' : `<i style="background:${c}"></i>`}${l}</span>`).join('')}</div>`;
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
    + `<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--lw-2)"/><stop offset="1" style="stop-color:var(--critical)"/></linearGradient>`
    + `<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="6" fill="#fff" fill-opacity=".38"/></pattern></defs>`;
}
const cap = (x, y, w, h, fill, extra = '') => (h > .5 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(w / 2, h / 2))}" fill="${fill}"${extra}/>` : '');
// gelembung angka: kotak ink membulat + segitiga kecil nunjuk ke batang
function bubble(x, y, t, W_, fs = 11) {
  const w = t.length * fs * .58 + 14, h = fs + 9, bx = Math.min(W_ - w - 1, Math.max(1, x - w / 2)), by = y - h - 6;
  return `<g class="gb-bub"><rect x="${f1(bx)}" y="${f1(by)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="var(--ink)"/><path d="M${f1(x - 4)},${f1(by + h)}L${f1(x)},${f1(by + h + 5)}L${f1(x + 4)},${f1(by + h)}Z" fill="var(--ink)"/>`
    + `<text x="${f1(bx + w / 2)}" y="${f1(by + h / 2 + fs * .36)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="var(--surface)">${t}</text></g>`;
}
// matriks titik: tiap hari satu kolom titik (1 titik = satu satuan rupiah), titik yang lewat jatah jadi amber,
// titik kosong jadi jalurnya, hari ini dikasih sorotan kapsul. Satuan dipilih otomatis biar pas tinggi grafik
function daybars(series, J, W_ = 640, H = 200, fs = 11) {
  const L = 2, R = 2, T = 30, B = 20, pw = W_ - L - R, ph = H - T - B, n = series.length, step = pw / n;
  const d = Math.min(step * (W_ > 500 ? .5 : .6), 13), g = Math.max(3, d * .38), rowsMax = Math.floor((ph + g) / (d + g));
  const mx = Math.max(J * 1.05, ...series.map((x) => x.v), 1000);
  const units = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000].map((k) => k * 1000), unit = units.find((u) => Math.ceil(mx / u) <= rowsMax) || units[units.length - 1];
  const rows = Math.min(rowsMax, Math.ceil(mx / unit)), jk = Math.floor(J / unit), y0 = T + ph - d / 2;
  const cy = (k) => y0 - k * (d + g), cx = (i) => L + i * step + step / 2;
  const top = series.reduce((m, x, i) => (x.v > series[m].v ? i : m), 0), last = n - 1;
  let s = '';
  // sorotan hari ini
  s += `<rect x="${f1(cx(last) - d / 2 - 4)}" y="${f1(cy(rows - 1) - d / 2 - 4)}" width="${f1(d + 8)}" height="${f1(rows * (d + g) - g + 8)}" rx="${f1(d / 2 + 4)}" style="fill:var(--dn-1)" fill-opacity=".1"/>`;
  const tops = [];
  series.forEach((x, i) => {
    const over = x.v > J; let cnt = x.v > 0 ? Math.max(1, Math.round(x.v / unit)) : 0;
    cnt = over ? Math.max(cnt, jk + 1) : Math.min(cnt, jk); cnt = Math.min(cnt, rows);
    let c = '';
    for (let k = 0; k < rows; k++) {
      const t = Math.round(k / Math.max(1, rows - 1) * 100);
      const col = k >= cnt ? 'color-mix(in srgb,var(--ink) 8%,transparent)' : k >= jk ? `color-mix(in srgb,var(--lw-2) ${t}%,var(--critical))` : `color-mix(in srgb,var(--dn-2) ${t}%,var(--dn-1))`;
      c += `<circle cx="${f1(cx(i))}" cy="${f1(cy(k))}" r="${f1(d / 2)}" style="fill:${col}"/>`;
    }
    tops.push(cnt);
    s += `<g><title>${i === last ? 'Hari ini' : dm(x.d)}: ${rp(x.v)}${over ? ', lewat jatah' : ''}</title>${c}</g>`;
  });
  // garis jatah: titik kecil pas di celah antar baris (batas warna aman/lewat), jaraknya setengah kolom
  // dari tepi kiri sampai tepi kanan, jadi simetris dan lurus sama kolom titiknya
  const jy = y0 + d / 2 + g / 2 - jk * (d + g);
  s += gdots(L, W_ - R, jy, step / 2);
  s += bubble(cx(top), cy(Math.max(0, tops[top] - 1)) - d / 2, rb(series[top].v), W_, fs);
  const leftMax = top < n / 2;
  s += `<text x="${f1(leftMax ? W_ - R : L)}" y="12"${leftMax ? ' text-anchor="end"' : ''} style="font-size:${fs}px;fill:var(--ink-2)">1 titik = ${rb(unit)}</text>`;
  [[0, 'start'], [Math.floor(n / 2), 'middle'], [last, 'end']].forEach(([i, a]) => {
    const x = a === 'start' ? cx(0) - d / 2 : a === 'end' ? cx(last) + d / 2 : cx(i);
    s += gt(x, H - 5, i === last ? (last !== top ? `Hari ini ${rb(series[last].v)}` : 'Hari ini') : dm(series[i].d), { a, fs, b: i === last });
  });
  const over = series.filter((x) => x.v > J).length;
  return gsvg(W_, H, `Pengeluaran harian ${n} hari terakhir dibanding jatah ${rp(J)}, satu titik ${rp(unit)}. ${n - over} hari aman, ${over} hari lewat. Paling gede ${rp(series[top].v)}.`, s, 'bars');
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
  return gsvg(W_, H, `7 hari terakhir dibanding minggu lalu. Paling gede ${labels[top]} ${rp(cur[top])}.`, s, 'bars');
}

// ---------- garis numpuk: periode ini vs periode lalu (putus-putus) + garis budget ----------
// garis halus (Catmull-Rom ke Bezier), dipakai area modern
function smooth(pts) {
  if (pts.length < 3) return pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`).join('');
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], k = 6;
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / k)},${f1(p1[1] + (p2[1] - p0[1]) / k)} ${f1(p2[0] - (p3[0] - p1[0]) / k)},${f1(p2[1] - (p3[1] - p1[1]) / k)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
}
// pil label: kotak membulat + teks, isi gelap (penting) atau fill (biasa)
function gpill(x, y, t, o = {}) {
  const fs = o.fs || 11, w = t.length * fs * .58 + 14, h = fs + 9, bx = o.a === 'end' ? x - w : o.a === 'middle' ? x - w / 2 : x;
  return `<g class="gb-pill"><rect x="${f1(bx)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" style="fill:var(--${o.dark ? 'ink' : 'fill'})"/><text x="${f1(bx + w / 2)}" y="${f1(y + fs * .36)}" text-anchor="middle" font-size="${fs}" style="fill:var(--${o.dark ? 'surface' : 'ink-2'});font-weight:${o.dark ? 700 : 600}">${t}</text></g>`;
}
function cumLine(cur, prev, len, cap, W_ = 640, H = 220, fs = 11, nm = ['Ini', 'Lalu']) {
  const R = W_ < 420 ? 84 : 112, L = 2, T = 34, B = 20, pw = W_ - L - R, ph = H - T - B;
  const max = Math.max(cap || 0, ...cur, ...prev, 1000) * 1.08;
  const X = (i) => L + i * pw / Math.max(1, len - 1), Y = (v) => T + ph - v / max * ph, gid = 'gcl' + W_;
  const P = (a) => a.map((v, i) => [X(i), Y(v)]);
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--dn-2);stop-opacity:.42"/><stop offset=".7" style="stop-color:var(--dn-1);stop-opacity:.08"/><stop offset="1" style="stop-color:var(--dn-1);stop-opacity:0"/></linearGradient>`
    + `<linearGradient id="${gid}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--dn-2)"/><stop offset="1" style="stop-color:var(--dn-1)"/></linearGradient></defs>`;
  // zona di atas budget diwarnain tipis warning, garis budget titik-titik + pil label
  if (cap) s += `<rect x="${L}" y="${f1(Y(cap) - fs - 14)}" width="${f1(pw)}" height="${f1(fs + 14)}" rx="8" fill="var(--bar-lewat)" fill-opacity=".07"/>`
    + `<line x1="${L}" x2="${f1(X(len - 1))}" y1="${f1(Y(cap))}" y2="${f1(Y(cap))}" stroke="var(--bar-lewat)" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="2 5" stroke-linecap="round"/>`
    + gpill(L + 2, Y(cap) - fs - 2, `Budget ${rb(cap)}`, { fs: fs - 1 });
  const ends = [];
  const pv = prev.slice(0, len);
  if (pv.length) { s += `<path d="${smooth(P(pv))}" fill="none" stroke="var(--chart-muted)" stroke-opacity=".8" stroke-width="1.8" stroke-dasharray="1 5" stroke-linecap="round"/>`; ends.push([Y(pv[pv.length - 1]), `${nm[1]} ${rb(pv[pv.length - 1])}`, 0]); }
  if (cur.length) {
    const n = cur.length - 1, cp = P(cur), line = smooth(cp), px = X(n), py = Y(cur[n]);
    s += `<path d="${line}L${f1(px)},${f1(Y(0))}L${f1(X(0))},${f1(Y(0))}Z" fill="url(#${gid})"/>`
      + `<path d="${line}" fill="none" stroke="var(--dn-1)" stroke-opacity=".18" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${line}" fill="none" stroke="url(#${gid}s)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<line x1="${f1(px)}" x2="${f1(px)}" y1="${f1(py + 8)}" y2="${f1(Y(0))}" stroke="var(--dn-1)" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="2 4" stroke-linecap="round"/>`
      + `<circle cx="${f1(px)}" cy="${f1(py)}" r="11" fill="var(--dn-1)" fill-opacity=".16"/><circle cx="${f1(px)}" cy="${f1(py)}" r="5" fill="var(--surface)" stroke="var(--dn-1)" stroke-width="3"/>`;
    ends.push([py, `${nm[0]} ${rb(cur[n])}`, 1]);
  }
  // label ujung di kanan jadi pil, dijauhin biar nggak numpuk
  ends.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ends.length; i++) ends[i][0] = Math.max(ends[i][0], ends[i - 1][0] + fs + 13);
  ends.forEach(([y, t, b]) => { s += gpill(X(len - 1) + 10, y, t, { fs, dark: b }); });
  [[0, 'start'], [Math.floor((len - 1) / 2), 'middle'], [len - 1, 'end']].forEach(([i, a]) => { s += gt(X(i), H - 5, `Hari ${i + 1}`, { a, fs }); });
  return gsvg(W_, H, `Pengeluaran numpuk ${nm[0]} ${rp(cur[cur.length - 1] || 0)}${pv.length ? `, ${nm[1]} ${rp(pv[Math.min(cur.length, pv.length) - 1] || 0)} di hari yang sama` : ''}${cap ? `, budget ${rp(cap)}` : ''}.`, s, 'line');
}

// ---------- meteran budget setengah lingkaran bersegmen (pengganti garis numpuk) ----------
// segmen keisi = udah kepake (gradasi --dn-2 ke --dn-1, lewat budget = warning), cincin = posisi periode lalu di hari yang sama
function budGauge(spent, prev, base, W_ = 320, o = {}) {
  const N = o.n || 34, ro = W_ / 2 - 16, band = o.band || Math.max(26, W_ * .1), ri = ro - band, cx = W_ / 2, cy = ro + 16, H = cy + 6;
  const pct = base ? spent / base : 0, fillN = Math.min(N, Math.round(pct * N)), over = spent > base, tw = Math.PI * ro / N * .46;
  const at = (f, r) => { const a = Math.PI + Math.min(1, Math.max(0, f)) * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let s = '';
  for (let i = 0; i < N; i++) {
    const f = (i + .5) / N, [x1, y1] = at(f, ri + tw / 2), [x2, y2] = at(f, ro - tw / 2), on = i < fillN, t = Math.round(i / Math.max(1, N - 1) * 100);
    const col = on ? (over ? `color-mix(in srgb,var(--bar-lewat) ${t}%,var(--db-w2))` : `color-mix(in srgb,var(--dn-1) ${t}%,var(--dn-2))`) : 'color-mix(in srgb,var(--ink) 9%,transparent)';
    s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="${f1(tw)}" stroke-linecap="round" style="stroke:${col}"/>`;
  }
  // jarum = periode ini (0% nunjuk ke nol). Periode lalu di hari yang sama = garis merah tipis nembus pita (sama kayak legendanya)
  if (prev && base) {
    const f = Math.min(1, Math.max(0, prev / base)), [x1, y1] = at(f, ri - 4), [x2, y2] = at(f, ro + 6);
    s += `<g><title>${o.pn || 'Lalu'} di hari yang sama: ${rp(prev)}</title>`
      + `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="8" stroke-linecap="round" style="stroke:var(--surface)"/>`
      + `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="4" stroke-linecap="round" style="stroke:var(--critical)"/></g>`;
  }
  if (base) {
    const f = Math.min(1, Math.max(0, pct)), a = Math.PI + f * Math.PI, px = -Math.sin(a), py = Math.cos(a);
    const r0 = ri * .72, w0 = Math.max(3.4, W_ * .011), [bx, by] = at(f, r0), [tx, ty] = at(f, ro + 7);
    const pts = `${f1(bx + px * w0)},${f1(by + py * w0)} ${f1(tx)},${f1(ty)} ${f1(bx - px * w0)},${f1(by - py * w0)}`;
    s += `<g class="gb-ndl"><title>${o.cn || 'Periode ini'}: ${rp(spent)}</title>`
      + `<polygon points="${pts}" stroke-width="5" stroke-linejoin="round" style="fill:var(--surface);stroke:var(--surface)"/>`
      + `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(w0 + 3.5)}" style="fill:var(--surface)"/>`
      + `<polygon points="${pts}" stroke-width="1" stroke-linejoin="round" style="fill:var(--ink);stroke:var(--ink)"/>`
      + `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(w0 + 1.2)}" style="fill:var(--ink)"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(w0 * .42)}" style="fill:var(--surface)"/></g>`;
  }
  const big = o.big || 40;
  s += `<text x="${f1(cx)}" y="${f1(cy - big * .55)}" text-anchor="middle" style="font-size:${big}px;fill:var(--ink);font-weight:800;letter-spacing:-.03em">${Math.round(pct * 100)}%</text>`
    + `<text x="${f1(cx)}" y="${f1(cy - 2)}" text-anchor="middle" style="font-size:${o.fs || 13}px;fill:var(--ink-2)">${o.sub || 'budget kepake'}</text>`;
  return gsvg(W_, H, `${o.cn || 'Periode ini'} ${rp(spent)}, ${Math.round(pct * 100)} persen dari ${o.bn || 'budget'} ${rp(base)}.${prev ? ` ${o.pn || 'Lalu'} di hari yang sama ${rp(prev)}.` : ''}`, s, 'gauge');
}
// legenda isi angka, penuh kiri-kanan: v = baris [swatch css, label, nilai]
function statKeys(rows, cols, pad = '10px 12px') {
  return `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:${cols === 1 ? 10 : 8}px">${rows.map(([sw, l, v]) => `<div style="display:${cols === 1 ? 'flex;align-items:center;justify-content:space-between' : 'grid'};gap:4px 10px;min-width:0;padding:${pad};border-radius:12px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--separator)">`
    + `<span style="display:flex;align-items:center;gap:7px;min-width:0;font-size:12px;line-height:16px;color:var(--ink-2)"><i style="width:10px;height:10px;flex:none;border-radius:3px;${sw}"></i><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l}</span></span>`
    + `<b class="num" style="font-size:16px;line-height:20px;white-space:nowrap">${v}</b></div>`).join('')}</div>`;
}

// ---------- rata-rata per hari dalam seminggu ----------
function dowBars(vals, J, W_ = 330, H = 170, fs = 11) {
  const L = 2, R = 2, T = 30, B = 20, pw = W_ - L - R, ph = H - T - B, n = vals.length, step = pw / n, bw = Math.min(26, step * .6), id = 'gdw' + W_ + 'x' + H;
  const max = Math.max(J * 1.12, ...vals, 1000) * 1.02, Y = (v) => T + ph - v / max * ph, top = vals.indexOf(Math.max(...vals));
  const DN = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  // abu = bagian yang masih di dalam jatah, merah = kelebihannya. Solid, tanpa gradasi/garis, biar nggak nabrak warna palet
  let s = '';
  vals.forEach((v, i) => {
    const x = L + i * step + (step - bw) / 2, base = Math.max(0, Math.min(v, J)), over = v > J;
    s += cap(x, T, bw, ph, 'var(--fill)', ' fill-opacity=".7"')
      + `<g><title>${DN[i]}: rata-rata ${rp(v)}${over ? `, lewat ${rp(v - J)} dari jatah` : ''}</title>${cap(x, Y(base) + (over ? 1.5 : 0), bw, Y(0) - Y(base) - (over ? 1.5 : 0), 'var(--dw-b)')}${over ? cap(x, Y(v), bw, Y(J) - Y(v) - 1.5, 'var(--bar-lewat)') : ''}</g>`
      + gt(x + bw / 2, H - 5, DN[i], { a: 'middle', fs, b: i === top });
  });
  s += gdots(L, W_ - R, Y(J), step / 6);
  s += bubble(L + top * step + step / 2, Y(vals[top]), rb(vals[top]), W_, fs);
  return gsvg(W_, H, `Rata-rata pengeluaran per hari. Paling boros ${DN[top]} ${rp(vals[top])}, jatah ${rp(J)}.`, s, 'bars');
}

// ---------- bar progres (DS BudgetBar): isi brand-mark, lewat / mepet warning ----------
const fillOf = (c, p) => (c === 'lewat' || p > 1 ? 'var(--bar-lewat)' : c === 'mepet' || c === 'var(--warning)' ? 'var(--bar-mepet)' : 'var(--brand-bar,var(--brand-mark))');
function pbar(p, c, plan) {
  const mk = plan != null ? `<i style="position:absolute;left:${(Math.min(1, plan) * 100).toFixed(1)}%;top:-3px;bottom:-3px;width:2px;border-radius:1px;background:var(--ink);opacity:.55"></i>` : '';
  return `<div style="position:relative;height:8px;border-radius:999px;background:var(--fill)"><i class="m-fill" style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(100, Math.max(0, p * 100)).toFixed(1)}%;border-radius:999px;background:${fillOf(c, p)}"></i>${mk}</div>`;
}
function hbar(lead, name, v, max, col, right) {
  return `<div class="row" style="gap:10px">${lead}<div style="flex:1;min-width:0;display:grid;gap:6px"><div class="between" style="gap:2px 8px;flex-wrap:wrap"><b style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</b><span class="cap num" style="white-space:nowrap;margin-left:auto">${right}</span></div><div style="height:8px;border-radius:999px;background:var(--fill)"><i class="m-fill" style="display:block;height:100%;width:${Math.max(2, Math.min(100, v / (max || 1) * 100)).toFixed(1)}%;border-radius:999px;background:${fillOf(col, 0)}"></i></div></div></div>`;
}

// ---------- donut: maksimal 5 potong, celah 2px, total di tengah ----------
function donut(items, center, sub, size = 168, sw = 22, extra = '') {
  // donut modern: potongan ujung bulat dengan jeda, jalur tipis di belakang, cincin dalam tipis, tengahnya total + chip
  const r = (size - sw) / 2, c = 2 * Math.PI * r, tot = items.reduce((a, x) => a + x[1], 0) || 1, gap = items.length > 1 ? sw + 4 : 0, m = size / 2;
  let acc = 0, arcs = '';
  items.forEach(([l, v, col]) => {
    const len = v / tot * c, d = Math.max(.01, len - gap);
    arcs += `<circle class="m-arc" cx="${m}" cy="${m}" r="${f1(r)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${f1(d)} ${f1(c)}" stroke-dashoffset="${f1(-(acc + gap / 2))}"><title>${esc(l)}: ${rp(v)}</title></circle>`;
    acc += len;
  });
  const track = `<circle cx="${m}" cy="${m}" r="${f1(r)}" fill="none" stroke="var(--fill)" stroke-width="${f1(sw * .55)}"/><circle cx="${m}" cy="${m}" r="${f1(r - sw / 2 - size * .045)}" fill="none" stroke="var(--separator)" stroke-width="1" stroke-dasharray="1.5 4"/>`;
  return `<div class="gb-donut" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(items.map(([l, v]) => `${l} ${rb(v)}`).join(', '))}" style="transform:rotate(-90deg)">${track}${arcs}</svg><div class="gb-donut__c"><span>${sub}</span><b class="num">${center}</b>${extra}</div></div>`;
}
// legend donut: titik warna, nama, nominal + persen, terus batang tipis porsinya
function legBars(items, tot, extra) {
  const mx = Math.max(...items.map((x) => x[1]), 1);
  // cuma nama + nominal (+ panah naik/turun tanpa angka), persen udah keliatan dari panjang bar
  return `<div class="gb-lb">${items.map((x, i) => { const e = extra ? extra(x, i) || '' : '', pc = tot ? Math.round(x[1] / tot * 100) : 0;
    return `<div class="gb-lb__r" title="${esc(x[0])}: ${rp(x[1])}${tot ? `, ${pc}%` : ''}"><div class="gb-lb__t"><i style="background:${x[2]}"></i><span class="gb-lb__n">${esc(x[0])}</span><b class="num">${rb(x[1])}</b>${extra ? `<span class="gb-lb__x" style="width:14px">${e}</span>` : ''}</div><div class="gb-lb__m"${extra ? ' style="margin-right:24px"' : ''}><div class="gb-lb__b"><span style="width:${f1(x[1] / mx * 100)}%;background:${x[2]}"></span></div></div></div>`; }).join('')}</div>`;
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
// tiap bulan ada titik + nominalnya di bawah nama bulan. Kalau sempet minus: garis 0 putus-putus, bagian di bawah 0 merah
function areaLine(vals, xl, o = {}) {
  const W_ = o.W || 640, H = o.H || 200, fs = o.fs || 11, n = vals.length, gid = 'gal' + W_ + (o.id || '');
  const vt = vals.map((v) => rb(v)), lw = Math.max(...vt.map((x) => x.length)) * fs * .56, pad = Math.max(14, lw / 2 + 2);
  const T = 18, B = fs * 2 + 16, ph = H - T - B, pw = W_ - pad * 2;
  const mn = Math.min(0, ...vals), mx = Math.max(...vals, 1) * 1.12, X = (i) => pad + i * pw / Math.max(1, n - 1), Y = (v) => T + ph - (v - mn) / (mx - mn || 1) * ph;
  const neg = mn < 0, y0 = Y(0), pts = vals.map((v, i) => `${f1(X(i))},${f1(Y(v))}`).join(' '), area = `${f1(X(0))},${f1(y0)} ${pts} ${f1(X(n - 1))},${f1(y0)}`;
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--chart-1);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--chart-1);stop-opacity:.02"/></linearGradient>`
    + (neg ? `<linearGradient id="${gid}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--critical);stop-opacity:.06"/><stop offset="1" style="stop-color:var(--critical);stop-opacity:.22"/></linearGradient><clipPath id="${gid}u"><rect x="0" y="0" width="${W_}" height="${f1(y0)}"/></clipPath><clipPath id="${gid}d"><rect x="0" y="${f1(y0)}" width="${W_}" height="${f1(H - y0)}"/></clipPath>` : '') + '</defs>'
    + `<line x1="0" x2="${W_}" y1="${f1(T + ph)}" y2="${f1(T + ph)}" ${G_BASE}/>`;
  if (neg) s += `<line x1="0" x2="${W_}" y1="${f1(y0)}" y2="${f1(y0)}" ${G_REF}/>` + gt(0, y0 - 5, 'Rp0', { fs: fs - 1 });
  s += `<polygon points="${area}" fill="url(#${gid})"${neg ? ` clip-path="url(#${gid}u)"` : ''}/>`
    + (neg ? `<polygon points="${area}" fill="url(#${gid}n)" clip-path="url(#${gid}d)"/>` : '')
    + `<polyline points="${pts}" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${neg ? ` clip-path="url(#${gid}u)"` : ''}/>`
    + (neg ? `<polyline points="${pts}" fill="none" stroke="var(--critical)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#${gid}d)"/>` : '');
  vals.forEach((v, i) => {
    const last = i === n - 1, c = v < 0 ? 'var(--critical)' : 'var(--chart-1)';
    s += `<circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="${last ? 5 : 4}" fill="${last ? c : 'var(--surface)'}" stroke="${last ? 'var(--surface)' : c}" stroke-width="2"/>`;
  });
  vals.forEach((v, i) => {
    const last = i === n - 1, x = f1(X(i)), ym = T + ph + fs + 6;
    s += `<text x="${x}" y="${f1(ym)}" text-anchor="middle" font-size="${fs}" fill="var(--ink-2)"${last ? ' font-weight="600"' : ''}>${esc(xl[i] || '')}</text>`
      + `<text class="num" x="${x}" y="${f1(ym + fs + 5)}" text-anchor="middle" font-size="${fs}" style="fill:${v < 0 ? 'var(--critical)' : last ? 'var(--ink)' : 'var(--ink-2)'};font-weight:${last || v < 0 ? 700 : 500}">${vt[i]}</text>`
      + `<circle cx="${x}" cy="${f1(Y(v))}" r="14" fill="transparent"><title>${esc(xl[i] || '')}: ${rp(v)}</title></circle>`;
  });
  return gsvg(W_, H, o.aria || '', s, 'line');
}
