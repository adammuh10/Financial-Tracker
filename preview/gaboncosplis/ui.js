/* Gaboncosplis prototype: komponen tampilan */
'use strict';

function ic(n, s = 20, w = 1.9, extra = '') {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${ICONS[n] || ICONS.circle}</svg>`;
}
function si(n, s) { return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${SI[n]}"/></svg>`; }
function lgsvg(v, w, h) {
  const [f, vb, rc, sc] = LOGO_V[v];
  let body = LOGO_SRC[f];
  for (const a in rc) body = body.replace(new RegExp(a, 'gi'), rc[a]);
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
function tile(cat, s = 36, icon, color, solid) {
  const [, i, c] = CAT[cat] || ['', 'circle', '#6B7280'];
  const cls = { 28: ' t28', 40: ' t40', 44: ' t44', 48: ' t48', 56: ' t56', 64: ' t64' }[s] || '';
  const st = cls ? '' : `;width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px`;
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
  const wn = x.k === 'move' ? `${w ? w.name : '?'} ke ${t ? t.name : '?'}` : (w ? w.name : 'Dompet dihapus');
  return (withDay ? relDay(x.t) + ', ' : '') + hm(x.t) + ' · ' + esc(wn);
}
const txRow = (x, withDay) => `<a class="li" href="#transaksi-${x.id}">${txLead(x)}<div class="m"><b>${esc(x.n)}</b><span>${txSub(x, withDay)}</span></div><span class="v num ${amtCls(x)}">${amtTxt(x)}</span></a>`;

// ---------- grafik kecil ----------
function ring(p, top, bot, s = 76, light = true) {
  const r = s * .41, c = 2 * Math.PI * r, sw = s * .092;
  const tr = light ? 'var(--on-hero-2)' : 'var(--fill)', fg = light ? 'var(--on-brand)' : 'var(--brand-mark)';
  return `<div style="position:relative;width:${s}px;height:${s}px;flex:none;display:grid;place-items:center"><svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="position:absolute;inset:0;transform:rotate(-90deg)" aria-hidden="true"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${tr}" stroke-width="${sw}"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(1, Math.max(0, p)))).toFixed(1)}"/></svg><b style="font-size:15px;line-height:16px;text-align:center;position:relative">${top}<small style="display:block;font-weight:500;font-size:11px;opacity:.8">${bot}</small></b></div>`;
}
function pbar(p, c, plan) {
  const mk = plan != null ? `<i style="position:absolute;left:${(plan * 100).toFixed(1)}%;top:-3px;bottom:-3px;width:2px;border-radius:1px;background:var(--ink);opacity:.55"></i>` : '';
  return `<div style="position:relative;height:8px;border-radius:999px;background:var(--fill)"><i style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(100, Math.max(0, p * 100)).toFixed(1)}%;border-radius:999px;background:${c}"></i>${mk}</div>`;
}
function daybars(series, J, W_ = 640, H = 220, fs = 11) {
  const L = 40, R = 60, T = 22, Bm = 26, pw = W_ - L - R, ph = H - T - Bm;
  const max = Math.max(J * 1.5, ...series.map((x) => x.v), 1000);
  const Y = (v) => T + ph - v / max * ph, n = series.length, step = pw / n, bw = step * .62;
  let s = '';
  const tick = max > 300000 ? 100000 : 50000;
  for (let v = 0; v <= max; v += tick) s += `<line x1="${L}" x2="${W_ - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--separator)"/><text x="${L - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="var(--ink-3)">${v ? v / 1000 + 'rb' : '0'}</text>`;
  series.forEach((x, i) => {
    const xx = L + i * step + (step - bw) / 2, c = i === n - 1 ? 'var(--brand-mark)' : x.v > J ? 'var(--warning)' : 'var(--chart-muted)';
    s += `<rect x="${xx.toFixed(1)}" y="${Y(x.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(x.v)).toFixed(1)}" rx="3" fill="${c}"><title>${dm(x.d)}: ${rp(x.v)}</title></rect>`;
  });
  s += `<line x1="${L}" x2="${W_ - R + 2}" y1="${Y(J).toFixed(1)}" y2="${Y(J).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${W_ - R + 8}" y="${(Y(J) - 3).toFixed(1)}" font-size="${fs + 1}" font-weight="600" fill="var(--ink)">Jatah</text><text x="${W_ - R + 8}" y="${(Y(J) + 13).toFixed(1)}" font-size="${fs + 1}" font-weight="600" fill="var(--ink)">${rb(J)}</text>`;
  [[0, 'start'], [Math.floor(n / 2), 'middle'], [n - 1, 'end']].forEach(([i, a]) => {
    const x = L + i * step + step / 2 + (a === 'start' ? -(step - bw) / 2 : a === 'end' ? (step - bw) / 2 : 0);
    s += `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="${a}" font-size="${fs}" fill="var(--ink-3)">${i === n - 1 ? 'Hari ini' : dm(series[i].d)}</text>`;
  });
  const over = series.filter((x) => x.v > J).length;
  return `<svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="Pengeluaran harian ${n} hari terakhir dibanding jatah ${rp(J)}. ${n - over} hari aman, ${over} hari lewat.">${s}</svg>`;
}
function hbar(lead, name, v, max, col, right) {
  return `<div class="row" style="gap:10px">${lead}<div style="flex:1;min-width:0;display:grid;gap:5px"><div class="between" style="gap:8px"><b style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</b><span class="cap num" style="white-space:nowrap">${right}</span></div><div style="height:6px;border-radius:999px;background:var(--fill)"><i style="display:block;height:100%;width:${Math.max(2, Math.min(100, v / (max || 1) * 100)).toFixed(1)}%;border-radius:999px;background:${col}"></i></div></div></div>`;
}
const shortAmt = (v) => v >= 1e6 ? String(+(v / 1e6).toFixed(1)).replace('.', ',') + 'jt' : v ? Math.round(v / 1e3) + 'rb' : '0';
function cumLine(cur, prev, len, cap, W_ = 640, H = 240, fs = 11) {
  const L = 44, R = 64, T = 16, Bm = 26, pw = W_ - L - R, ph = H - T - Bm;
  const max = Math.max(cap || 0, ...cur, ...prev, 1000) * 1.08;
  const X = (i) => L + i * pw / Math.max(1, len - 1), Y = (v) => T + ph - v / max * ph;
  const tick = max > 6e6 ? 2e6 : max > 3e6 ? 1e6 : max > 1.2e6 ? 5e5 : max > 6e5 ? 2e5 : 1e5;
  let s = '';
  for (let v = 0; v <= max; v += tick) s += `<line x1="${L}" x2="${W_ - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--separator)"/><text x="${L - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="var(--ink-3)">${shortAmt(v)}</text>`;
  const pl = (a) => a.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  if (cap) s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(len - 1).toFixed(1)}" y2="${Y(cap).toFixed(1)}" stroke="var(--ink-3)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${(X(len - 1) + 6).toFixed(1)}" y="${(Y(cap) + 4).toFixed(1)}" font-size="${fs}" font-weight="600" fill="var(--ink-3)">Budget</text>`;
  if (prev.length) s += `<polyline points="${pl(prev.slice(0, len))}" fill="none" stroke="var(--ink-3)" stroke-width="2" opacity=".65" stroke-linejoin="round"/>`;
  if (cur.length) {
    const n = cur.length - 1;
    s += `<polygon points="${X(0)},${Y(0)} ${pl(cur)} ${X(n).toFixed(1)},${Y(0)}" fill="var(--brand)" opacity=".12"/><polyline points="${pl(cur)}" fill="none" stroke="var(--brand)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(n).toFixed(1)}" cy="${Y(cur[n]).toFixed(1)}" r="5" fill="var(--brand)" stroke="var(--surface)" stroke-width="2"/>`
      + `<text x="${(X(n) + 9).toFixed(1)}" y="${(Y(cur[n]) - 8).toFixed(1)}" font-size="${fs + 1}" font-weight="700" fill="var(--ink)">${rb(cur[n])}</text>`;
  }
  [[0, 'start'], [Math.floor((len - 1) / 2), 'middle'], [len - 1, 'end']].forEach(([i, a]) => { s += `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="${a}" font-size="${fs}" fill="var(--ink-3)">Hari ${i + 1}</text>`; });
  return `<svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="Pengeluaran numpuk periode ini ${rp(cur[cur.length - 1] || 0)}">${s}</svg>`;
}
function dowBars(vals, J, W_ = 330, H = 190, fs = 11) {
  const L = 4, R = 4, T = 22, Bm = 22, pw = W_ - L - R, ph = H - T - Bm, n = vals.length, step = pw / n, bw = step * .58;
  const max = Math.max(J * 1.3, ...vals, 1000), Y = (v) => T + ph - v / max * ph, top = Math.max(...vals);
  let s = '';
  vals.forEach((v, i) => { const x = L + i * step + (step - bw) / 2, c = v > J ? 'var(--warning)' : 'var(--chart-muted)';
    s += `<rect x="${x.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(v)).toFixed(1)}" rx="4" fill="${c}"><title>${rp(v)}</title></rect>`
      + `<text x="${(x + bw / 2).toFixed(1)}" y="${(Y(v) - 5).toFixed(1)}" text-anchor="middle" font-size="${fs - 1}" font-weight="${v === top ? 700 : 500}" fill="var(--ink${v === top ? '' : '-3'})">${shortAmt(v)}</text>`
      + `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="${fs}" fill="var(--ink-3)">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i]}</text>`; });
  s += `<line x1="${L}" x2="${W_ - R}" y1="${Y(J).toFixed(1)}" y2="${Y(J).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  return `<svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="Rata-rata pengeluaran per hari dalam seminggu">${s}</svg>`;
}
function weekBars(cur, prev, labels, J, W_ = 330, H = 170, fs = 11) {
  const L = 4, R = 4, T = 10, Bm = 22, pw = W_ - L - R, ph = H - T - Bm, n = cur.length, step = pw / n, bw = step * .3;
  const max = Math.max(J * 1.3, ...cur, ...prev, 1000), Y = (v) => T + ph - v / max * ph;
  let s = '';
  cur.forEach((v, i) => { const m = L + i * step + step / 2;
    s += `<rect x="${(m - bw - 1).toFixed(1)}" y="${Y(prev[i]).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(prev[i])).toFixed(1)}" rx="3" fill="color-mix(in srgb,var(--ink-3) 35%,var(--surface))"><title>Minggu lalu: ${rp(prev[i])}</title></rect>`
      + `<rect x="${(m + 1).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(v)).toFixed(1)}" rx="3" fill="${v > J ? 'var(--warning)' : 'var(--brand-mark)'}"><title>${labels[i]}: ${rp(v)}</title></rect>`
      + `<text x="${m.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="${fs}" fill="var(--ink-3)"${i === n - 1 ? ' font-weight="700"' : ''}>${labels[i]}</text>`; });
  s += `<line x1="${L}" x2="${W_ - R}" y1="${Y(J).toFixed(1)}" y2="${Y(J).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  return `<svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" role="img" aria-label="7 hari terakhir dibanding minggu lalu">${s}</svg>`;
}
const sq = (c) => `<i style="width:10px;height:10px;border-radius:3px;background:${c};display:inline-block"></i>`;
function spark(vals, goodUp = true, delta = '') {
  const W_ = 44, H = 22, mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1;
  const pts = vals.map((v, i) => [2 + i * (W_ - 4) / (vals.length - 1), H - 3 - (v - mn) / rg * (H - 6)]);
  const up = vals[vals.length - 1] >= vals[0], good = up === goodUp, c = good ? 'var(--positive)' : 'var(--warning)';
  const p = pts.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' '), [lx, ly] = pts[pts.length - 1];
  return `<span style="display:grid;justify-items:center;gap:1px;flex:none"><svg width="${W_}" height="${H}" viewBox="0 0 ${W_} ${H}" aria-hidden="true"><polygon points="2,${H} ${p} ${lx.toFixed(1)},${H}" fill="${c}" opacity=".12"/><polyline points="${p}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.4" fill="${c}"/></svg>${delta ? `<span style="font-size:10.5px;font-weight:600;color:${c}">${up ? '▲' : '▼'} ${delta}</span>` : ''}</span>`;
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
  const top = `<div style="position:relative;display:flex;align-items:center;gap:12px;padding:15px 16px 0">${logoInv(w, 38)}<div style="flex:1;min-width:0;display:grid"><b style="font-size:17px;line-height:22px">${esc(w.name)}</b><span style="font-size:12.5px;line-height:17px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.sub ?? w.sub ?? '')}</span></div><b class="num" style="font-size:18px;letter-spacing:-.01em;text-shadow:0 1px 3px rgba(0,0,0,.18)">${o.hide ? 'Rp•••••' : rp(w.bal)}</b></div>`;
  let bot = '';
  if (front) {
    let mid = '';
    if (w.brand === 'bca' && !w.custom) mid = `<span style="position:absolute;left:18px;top:88px;width:42px;height:31px;border-radius:7px;background:linear-gradient(135deg,#F6DC9A,#C8A04A);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)"><i style="position:absolute;inset:9px 0;border-top:1px solid rgba(0,0,0,.2);border-bottom:1px solid rgba(0,0,0,.2)"></i></span>`;
    if (!w.custom && IMPRINT[w.brand]) { const [v, ww, y] = IMPRINT[w.brand]; mid += `<span aria-hidden="true" style="position:absolute;right:18px;top:${y}px;opacity:.92;filter:drop-shadow(0 1px 2px rgba(0,0,0,.18))">${lgsvg(v, ww)}</span>`; }
    if (w.custom) mid += `<span aria-hidden="true" style="position:absolute;right:16px;top:62px;font-size:64px;line-height:1;font-weight:800;letter-spacing:-.04em;opacity:.16">${esc(w.init)}</span>`;
    const orn = w.brand === 'kmt' ? ic('nfc', 22, 2, ' style="opacity:.85"') : '';
    bot = `${mid}<div style="position:absolute;left:16px;right:16px;bottom:14px;display:flex;align-items:center;gap:8px"><span style="font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:var(--radius-sm);background:${chipBg}">${w.custom ? 'Kartu buatanmu' : WTYPE[w.type] || ''}</span><span style="flex:1"></span>${orn}<span style="font-size:13px;font-weight:600;opacity:.92">${pct}</span></div>`;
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
  coin: (pos, s, rot = -14, blush) => `<span aria-hidden="true" style="position:absolute;${pos};width:${s}px;height:${s}px;border-radius:50%;transform:rotate(${rot}deg);display:grid;place-items:center;background:${blush ? 'linear-gradient(145deg,#f6ddd2,#d9a993)' : 'linear-gradient(145deg,rgba(255,255,255,.55),rgba(255,255,255,.12))'};color:${blush ? '#7a4a37' : '#fff'};font-weight:800;font-size:${Math.round(s * .3)}px;letter-spacing:-.02em;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6),inset 0 -3px 0 rgba(0,0,0,.08),0 10px 22px rgba(3,30,80,.22);pointer-events:none">Rp</span>`,
  squiggle: (pos, w, col, op = .8) => `<svg aria-hidden="true" width="${w}" height="18" viewBox="0 0 120 18" style="position:absolute;${pos};opacity:${op};pointer-events:none"><path d="M2 9c8-9 12 9 20 0s12 9 20 0 12 9 20 0 12 9 20 0 12 9 20 0 12 9 16 0" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
};
function tint(c, a) { c = c.replace('#', ''); const v = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16)); return '#' + v.map((x) => Math.round(255 - (255 - x) * a).toString(16).padStart(2, '0')).join(''); }
function shade(c, a = .82) { c = c.replace('#', ''); return '#' + [0, 2, 4].map((i) => Math.round(parseInt(c.substr(i, 2), 16) * a).toString(16).padStart(2, '0')).join(''); }

// ---------- paket Pro: label kecil di tempatnya, bukan popup ----------
const planName = () => ({ trial: 'Pro, masa coba', pro: 'Pro', habis: 'Gratis, masa coba habis' }[S.user.plan] || 'Paket gratis');
const proBadge = () => '<span class="badge pro">Pro</span>';
// kartu ajakan Pro yang nempel di tempat fiturnya. o: { icon, cta, href, compact }
function proCard(title, desc, o = {}) {
  return `<div class="card pro-card" style="display:grid;gap:10px;position:relative;overflow:hidden;background:${BLUE_CARD};color:var(--on-brand);box-shadow:0 12px 26px rgba(var(--hero-rgb),.22)">`
    + `${orn.dots('right:0;top:0', 180, 110)}<div class="row" style="gap:10px;position:relative;align-items:flex-start">${o.icon ? `<span style="width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;${GLASS}">${ic(o.icon, 19, 2)}</span>` : ''}`
    + `<div style="flex:1;min-width:0"><span class="badge pro">Pro</span><b style="display:block;font-size:17px;line-height:22px;margin-top:6px">${title}</b><p style="font-size:14px;line-height:19px;color:var(--on-hero-2);margin-top:2px">${desc}</p></div></div>`
    + `<div class="row" style="gap:10px;position:relative;flex-wrap:wrap"><a class="btn sm" href="${o.href || '#pro'}" style="background:#fff;color:var(--brand-ink);min-height:38px">${o.cta || (trialOver() ? 'Lanjut Pro' : 'Coba Pro 7 hari')}</a><span style="font-size:13px;color:var(--on-hero-2)">${rb(PRICE.bulan)} sebulan, atau ${rb(PRICE.tahun)} setahun</span></div></div>`;
}
// baris kecil buat item yang lewat batas Gratis
const lockNote = (t = 'Baca-saja di paket gratis') => `<span class="badge" style="background:var(--fill);color:var(--ink-2)">${ic('lock', 12, 2.4)}${t}</span>`;
