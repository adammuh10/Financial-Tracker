/* Gaboncosplis: fitur fase 1b bagian C. Kartu & paylater (Dompet, detail kartu, + Kartu, Bayar tagihan, cocokin e-statement),
   Rencana lunas, Budget acara (+ Acara, detail acara), Tutup periode, tombol Bikin budget acara di Kalender musiman */
'use strict';

// ---------- bantuan ----------
const p9tname = (w) => (w.type === 'paylater' ? 'Paylater' : 'Kartu kredit');
const p9plain = () => S.wallets.filter((w) => !isCardW(w)); // dompet biasa (bukan kartu)
const p9DompetTotal = () => p9plain().reduce((a, w) => a + w.bal, 0);
const p9bank = () => S.wallets.find((w) => w.type === 'bank' && !w.simpan) || p9plain()[0] || S.wallets[0];
const p9box = (icon, inner, tone = 'n') => `<div class="p9-box ${tone}">${ic(icon, 18, 2)}<div>${inner}</div></div>`;
const p9k = (v) => Math.round(v / 1000) * 1000; // "sekitar": dibulatin ke ribuan
function p9rng(a, b) { // "1 sampai 20 Mar 2027"
  a = new Date(a); b = new Date(b);
  const y = b.getFullYear();
  if (a.getMonth() === b.getMonth() && a.getFullYear() === y) return `${a.getDate()} sampai ${b.getDate()} ${BLN[b.getMonth()]} ${y}`;
  return `${dm(a)}${a.getFullYear() !== y ? ' ' + a.getFullYear() : ''} sampai ${dm(b)} ${y}`;
}
function p9hero(inner, cls = '', extra = '') {
  return `<section class="p9-hero ${cls}" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 190)}${orn.rings('right:-70px;top:-64px', 200)}${orn.spark('right:70px;top:22px', 12, 'var(--blush)')}${orn.spark('right:30px;top:76px', 8, '#faf6ed', .8)}${extra}<div class="p9-hero-in">${inner}</div></section>`;
}
// logo bank pakai SVG yang id-nya sama (clipPath). Kalau muncul dua kali di satu halaman, salah satunya bisa kosong.
// Di file ini id-nya dikasih akhiran unik biar aman.
let p9n = 0;
const p9u = (h) => { const k = '-p9' + (++p9n); return h.replace(/\bid="([^"]+)"/g, `id="$1${k}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${k})`).replace(/href="#([^"]+)"/g, `href="#$1${k}"`); };
const p9bl = (b, s) => p9u(billLogo(b, s)), p9li = (w, s) => p9u(logoInv(w, s)), p9wl = (id, s, r) => p9u(wlogo(id, s, r)), p9lo = (k, s, r) => p9u(logo(k, s, r));
const p9chip = (i, t) => `<span class="p9-chip" style="${GLASS}">${ic(i, 14, 2.2, ' style="flex:none"')}<span>${t}</span></span>`;

// =====================================================================
// KARTU KREDIT & PAYLATER
// =====================================================================
// cardInfo, tapi tagihan cetak (b.stmt) nggak ikut dihitung cicilan: nominalnya udah ada di saldo minus kartu
function p9info(w) {
  const I = cardInfo(w), cic = I.cic.filter((b) => !b.stmt), cicilan = cic.reduce((a, b) => a + billSisa(b), 0), used = I.tagihan + cicilan;
  return { ...I, cic, cicilan, used, sisa: (w.limit || 0) - used, pct: w.limit ? Math.min(1, used / w.limit) : 0 };
}
function p9grad(brand) {
  if (WC[brand]) return WC[brand];
  const c = (B[brand] || {}).bg || '';
  return /^#[0-9a-f]{6}$/i.test(c) ? [`linear-gradient(135deg,${tint(c, .8)} 0%,${c} 52%,${shade(c, .76)} 100%)`, 'umum'] : ['linear-gradient(135deg,#4a4a52 0%,#1f1f24 100%)', 'umum'];
}
// kartu bergambar: nama, tagihan, bar limit. o: { h, amt, lbl, href }
function p9kvis(w, o = {}) {
  const I = p9info(w), lim = w.limit || 0, over = lim > 0 && I.used > lim, h = o.h || 200;
  const [bg0, mot] = p9grad(w.brand), [bg, ink] = inkOn(bg0);
  const amt = o.amt ?? Math.max(0, -w.bal), tag = o.href ? 'a' : 'div';
  const pct = lim ? Math.min(100, I.used / lim * 100) : 0;
  return `<${tag}${o.href ? ` href="${o.href}"` : ''} class="p9-kv" style="min-height:${h}px;color:${ink};background:${bg}" aria-label="${esc(w.name)}, tagihan ${rp(amt)}">`
    + `<svg viewBox="0 0 358 214" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" class="p9-kv-m">${(MOTIF[mot] || MOTIF.umum)()}</svg><span class="p9-kv-gl" aria-hidden="true"></span>`
    + `<div class="p9-kv-t">${p9li(w, 36)}<div style="flex:1;min-width:0;display:grid"><b>${esc(w.name || 'Nama kartu')}</b><span>${p9tname(w)}${lim ? ' · limit ' + rb(lim) : ''}</span></div>${over ? '<span class="p9-kv-w">Lewat limit</span>' : ''}</div>`
    + `<div class="p9-kv-a"><span>${o.lbl || 'Tagihan berjalan'}</span><b class="num">${rp(amt)}</b></div>`
    + `<div class="p9-kv-b"><div class="p9-kv-bar"><i style="width:${pct.toFixed(1)}%;${over ? 'background:#ffd60a' : ''}"></i></div><div class="p9-kv-l"><span>Kepake ${rb(I.used)}</span><span>Sisa limit ${rb(I.sisa)}</span></div></div></${tag}>`;
}
function p9kmini(w, s = 52) {
  const [bg0] = p9grad(w.brand), [bg] = inkOn(bg0);
  return `<span class="p9-km" style="width:${s}px;height:${Math.round(s * .66)}px;background:${bg}" aria-hidden="true">${p9li(w, Math.round(s * .36))}<i></i></span>`;
}
// belanja minus refund di kartu (tanpa cicilan, tanpa pindah saldo)
function p9net(w, from, to) {
  return S.tx.filter((x) => x.w === w.id && !x.cicil && x.k !== 'move' && new Date(x.t) >= from && (!to || new Date(x.t) < to)).reduce((a, x) => a + (x.k === 'out' ? x.a + (x.fee || 0) : -x.a), 0);
}
// status tagihan cetak terakhir: perlu dicocokin sama e-statement atau udah
function p9Stmt(w) {
  const last = cetakDate(w, today(), -1), prev = cetakDate(w, addD(last, -1), -1), key = ymd(last);
  const bill = S.bills.find((b) => b.card === w.id && b.stmt && b.cetak === key);
  const amt = Math.max(0, -w.bal - p9net(w, last));
  return { last, prev, key, bill, amt, need: !bill && w.stmtAt !== key && amt > 0, tempo: tempoFor(w, last) };
}
// tagihan berjalan (belum kecetak) vs yang udah kecetak
function p9split(w) {
  const I = p9info(w), s = p9Stmt(w), owed = Math.max(0, -w.bal);
  const printed = I.stmt ? Math.min(owed, I.stmt.amt) : s.need ? s.amt : 0;
  return { I, s, owed, printed, run: Math.max(0, owed - printed) };
}
const p9AddKartu = (cls = 's sm') => `<a class="btn ${cls}" href="#dompet-kartu">${ic('plus', 16, 2)}Kartu${canAdd('dompet') ? '' : ' ' + proBadge()}</a>`;
function p9cic(b) {
  const sub = b.revolve ? `Utang lama dicicil · ${rb(b.amt)}/bulan` : `ke-${(b.paid || 0) + 1} dari ${b.total} · ${rb(b.amt)}/bulan`;
  return lia(`#kewajiban-${b.id}`, p9bl(b, 34), esc(b.note && b.revolve ? 'Sisa tagihan lama' : b.name), sub, `<span class="v num">${rb(billSisa(b))}<small>sisa</small></span>`);
}

// ---------- bagian Kartu & paylater di halaman Dompet ----------
function p9KartuRow(w) {
  const { I, s, run } = p9split(w), lim = w.limit || 0, over = lim > 0 && I.used > lim;
  const strow = I.stmt ? `<a class="p9-strow" href="#bayar-${w.id}">${ic('receipt-text', 17, 2)}<span>Tagihan cetak ${dm(s.last)} <b class="num">${rp(I.stmt.amt)}</b>, jatuh tempo ${dm(I.stmt.next)}</span><b class="brand">Bayar</b></a>`
    : s.need ? `<a class="p9-strow w" href="#dompet-${w.id}">${ic('receipt-text', 17, 2)}<span>Tagihan ${dm(s.last)} udah kecetak. <b>Cocokin sama e-statement</b></span>${ic('chevron-right', 16, 2)}</a>` : '';
  const cic = I.cic.length ? `<div style="display:grid;gap:2px"><p class="lbl" style="margin:0">Cicilan di kartu ini</p>${lst(I.cic.map(p9cic).join(''))}</div>` : '';
  return `<div class="p9-kr">${p9kvis(w, { h: 196, amt: run, href: `#dompet-${w.id}` })}`
    + `<div class="p9-kr-i"><div class="p9-kd"><div><span class="cap">Cetak berikutnya</span><b>${dm(I.cetak)}</b><span class="cap">${inDays(I.cetak)}</span></div><div><span class="cap">Jatuh tempo</span><b>${dm(I.tempo)}</b><span class="cap">buat tagihan ${dm(I.cetak)}</span></div></div>`
    + (over ? p9box('triangle-alert', `<b>Lewat limit ${rb(-I.sisa)}.</b> Belanjanya tetap kecatat. Cek lagi sebelum gesek, biar nggak ditolak atau kena biaya.`, 'w') : '')
    + strow + cic
    + (!strow && !cic ? `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Belum ada cicilan di kartu ini. Tanggal ${dm(I.cetak)}, app nanya total di e-statement buat dicocokin, abis itu tagihannya masuk Kewajiban.</span></p>` : '')
    + `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:auto">${btn('Bayar tagihan', 'p sm', { href: '#bayar-' + w.id, icon: 'credit-card', is: 16 })}${btn('Detail kartu', 's sm', { href: '#dompet-' + w.id })}</div></div></div>`;
}
function p9KartuDompet() {
  const cs = cards(), tot = cs.reduce((a, w) => a + Math.max(0, -w.bal), 0);
  const top = `<div class="between" style="gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="min-width:0;flex:1 1 240px"><h2 class="h3">Kartu &amp; paylater</h2><p class="cap" style="margin-top:2px">${cs.length ? 'Tagihannya udah dikurangin dari jatah harianmu, jadi pas bayar nanti jatahmu nggak berubah.' : 'Belum ada kartu kredit atau paylater di sini.'}</p></div>${p9AddKartu('s sm')}</div>`;
  if (!cs.length) return card(top + `<div class="row" style="gap:12px;padding:12px 14px;border-radius:16px;background:var(--surface-2)">${itile('credit-card', '#4B5563', 40)}<p class="cap" style="flex:1">Tambahin kartunya biar tiap gesek langsung kerasa di jatah harian, dan tagihan bulan depan nggak bikin kaget.</p></div>`, 'c12 p9-kart');
  return card(top + cs.map(p9KartuRow).join('')
    + (cs.length > 1 ? `<div class="between" style="border-top:1px solid var(--separator);padding-top:12px"><span class="sub">Total tagihan semua kartu</span><b class="num" style="font-size:18px">${rp(tot)}</b></div>` : ''), 'c12 p9-kart');
}

// ---------- + Kartu ----------
PAGES.kartuTambah = () => {
  const back = ['Dompet', '#dompet'], hd = head('Tambah kartu', 'Kartu kredit atau paylater. Tiap belanja pakai kartu langsung motong jatah hari itu.', '', back);
  const t = val('k9.t', 'kredit'), list = CARD_BRANDS[t] || CARD_BRANDS.kredit, br = val('k9.b', list[0][0]);
  const bn = (list.find((x) => x[0] === br) || list[0])[1];
  const draft = () => ({ id: 'pv9', brand: val('k9.b', list[0][0]), name: val('k9.n', '').trim() || (t === 'kredit' ? bn + ' cc' : bn), type: t, limit: numIn(val('k9.l')), cetak: +val('k9.c', 5), tempo: +val('k9.d', 20), bal: -numIn(val('k9.bal')) });
  if (!canAdd('dompet')) {
    return hd + `<div class="g12"><div class="c6" style="display:grid;gap:14px">${p9kvis(draft(), { h: 196 })}${proCard('Kartu & dompet tanpa batas', `Kartu kredit sama paylater ikut batas ${LIMIT.dompet} dompet di paket gratis, sekarang udah ${countOf('dompet')}. Pakai Pro, semua kartu sama rekeningmu muat.`, { icon: 'credit-card' })}</div>`
      + card(`<h2 class="h3">Atau rapihin yang lama</h2><p class="cap">Hapus dompet yang udah nggak kepake di halaman detailnya, slotnya kebuka lagi. Transaksinya tetap ada.</p>${lst(S.wallets.map((w) => lia(`#dompet-${w.id}`, p9wl(w.id, 34), esc(w.name), isCardW(w) ? p9tname(w) : WTYPE[w.type] || '', `<span class="v num">${isCardW(w) ? rb(Math.max(0, -w.bal)) : rp(w.bal)}${isCardW(w) ? '<small>tagihan</small>' : ''}</span>`)).join(''))}`, 'c6') + '</div>';
  }
  const days = Array.from({ length: 31 }, (_, i) => [String(i + 1), 'Tanggal ' + (i + 1)]);
  const types = [['kredit', 'credit-card', 'Kartu kredit', 'Dari bank, ada limit'], ['paylater', 'smartphone', 'Paylater', 'SPayLater, Kredivo, dll']]
    .map(([k, i, n, s]) => `<button type="button" class="p9-tt${t === k ? ' on' : ''}" data-act="p9kType" data-v="${k}" aria-pressed="${t === k}">${itile(i, t === k ? '#257de0' : '#6B7280', 40)}<span><b>${n}</b><span class="cap">${s}</span></span></button>`).join('');
  const brands = `<div class="p9-lg">${list.map(([k, n]) => `<button type="button" class="lgpick${br === k ? ' on' : ''}" data-act="p9kBrand" data-b="${k}" data-n="${esc(n)}" aria-pressed="${br === k}">${p9lo(k, 48, 14)}<span class="tiny" style="color:var(--ink);font-weight:600">${esc(n)}</span></button>`).join('')}</div>`;
  const right = () => {
    const d = draft(), nx = cetakDate(d), tp = tempoFor(d, nx), run = -d.bal;
    return p9kvis(d, { h: 196 })
      + `<div class="st3">${stat('Cetak berikutnya', dm(nx), inDays(nx))}${stat('Jatuh tempo', dm(tp), 'buat tagihan ' + dm(nx))}</div>`
      + p9box('wallet', `<b>Tiap belanja pakai kartu ini, jatahmu langsung turun hari itu.</b> Pas bayar tagihannya nanti, jatahmu nggak berubah lagi.${run ? ` Tagihan ${rb(run)} yang udah ada langsung dikurangin dari jatahmu.` : ''}`, 'b')
      + btn(`Tambah ${esc(d.name)}`, 'p', { act: 'p9kSave' });
  };
  return hd + `<div class="p9-2c r">` + card(`<div><h2 class="h3">Jenisnya apa?</h2></div><div class="grid2" style="gap:8px">${types}</div>`
      + fld(t === 'kredit' ? 'Bank penerbit' : 'Paylater-nya', brands)
      + fld('Namanya', textIn('k9.n', t === 'kredit' ? `misal: ${bn} cc` : `misal: ${bn}`, 'Nama kartu', { max: 22 }) + `<p class="cap">Nama ini yang dibaca pas nyatet, misal <b style="color:var(--ink)">kopi 25rb ${esc((t === 'kredit' ? bn.split(' ')[0].toLowerCase() + ' cc' : bn.toLowerCase()))}</b>.</p>`)
      + fld('Limit', moneyIn('k9.l', '0', true, 'Limit kartu'))
      + `<div class="g2" style="gap:14px">${fld('Tanggal cetak', `<label class="inp fsel-w">${selectBox('k9.c', days, val('k9.c', '5'), 'Tanggal cetak tagihan')}</label>`)}${fld('Jatuh tempo', `<label class="inp fsel-w">${selectBox('k9.d', days, val('k9.d', '20'), 'Tanggal jatuh tempo')}</label>`)}</div>`
      + `<p class="cap" style="margin-top:-6px">Liat di e-statement atau aplikasinya. Biasanya jatuh tempo sekitar 2 minggu setelah tanggal cetak.</p>`
      + fld('Tagihan yang udah jalan sekarang (boleh kosong)', moneyIn('k9.bal', '0', false, 'Tagihan berjalan sekarang') + '<p class="cap">Belanja yang belum kecetak. Kalau kartunya baru, kosongin aja.</p>'))
    + card(live('k9r', right, 'div', ' style="display:grid;gap:14px"'), 'p9-stk') + '</div>';
};
ACT.p9kType = (el) => { UI['k9.t'] = el.dataset.v; delete UI['k9.b']; return 'render'; };
ACT.p9kBrand = (el) => { UI['k9.b'] = el.dataset.b; return 'render'; };
ACT.p9kSave = () => {
  if (!canAdd('dompet')) return 'render';
  const t = val('k9.t', 'kredit'), list = CARD_BRANDS[t], br = val('k9.b', list[0][0]), bn = (list.find((x) => x[0] === br) || list[0])[1];
  const name = val('k9.n', '').trim() || (t === 'kredit' ? bn + ' cc' : bn), limit = numIn(val('k9.l'));
  if (!limit) { toast('Limitnya diisi dulu ya', null, 'circle-alert'); document.querySelector('[data-in="k9.l"]')?.focus(); return; }
  let id = br + (t === 'kredit' ? 'cc' : 'pl'), i = 2; while (W(id)) id = br + (t === 'kredit' ? 'cc' : 'pl') + i++;
  const w = { id, brand: br, name, type: t, sub: 'Limit ' + rb(limit), bal: -numIn(val('k9.bal')), limit, cetak: +val('k9.c', 5), tempo: +val('k9.d', 20) };
  w.stmtAt = ymd(cetakDate(w, today(), -1)); // tagihan cetak sebelum kartu ditambah nggak ditanyain
  S.wallets.push(w); save(); go('dompet-' + id);
  toast(`${esc(name)} ditambah. Tiap belanja pakai kartu ini langsung motong jatah`, () => { S.wallets = S.wallets.filter((x) => x.id !== id); }, 'credit-card');
};

// ---------- detail kartu (dipanggil dari PAGES.dompetDetail) ----------
function p9StmtCheck(w, s) {
  const n = S.tx.filter((x) => x.w === w.id && x.k === 'out' && !x.cicil && new Date(x.t) >= s.prev && new Date(x.t) < s.last).length;
  const res = () => {
    const E = numIn(val('st.a', ''));
    if (!E) return btn('Cocokin', 'p', { disabled: true });
    const d = E - s.amt;
    if (!d) return p9box('circle-check', `<b>Pas sama catatanmu.</b> Tagihan ${rp(E)} masuk Kewajiban dengan jatuh tempo ${dm(s.tempo)}, dan muncul di Beranda seminggu sebelumnya.`, 'ok') + btn('Masukin ke Kewajiban', 'p', { act: 'p9StOk', data: { id: w.id } });
    return p9box('scale', `<b>Beda ${rp(Math.abs(d))} dari catatanmu.</b> ${d > 0 ? 'Di e-statement lebih gede. Mungkin ada belanja yang belum kecatat.' : 'Di e-statement lebih kecil. Mungkin ada refund, atau ada yang kecatat dobel.'}`, 'w')
      + `<div class="grid2" style="gap:8px">${btn('Cari dulu', 's', { act: 'p9StFind' })}${btn('Samain', 'p', { act: 'p9StSame', data: { id: w.id } })}</div>`
      + `<p class="cap">Samain bikin satu transaksi penyesuaian ${rp(Math.abs(d))} di ${esc(w.name)}, terus tagihannya masuk Kewajiban.</p>`;
  };
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('receipt-text', '#B45309', 40)}<div style="flex:1;min-width:0"><span class="badge w">Tagihan ${dm(s.last)} udah kecetak</span><h2 class="h3" style="margin-top:6px">Tagihan ${esc(w.name)} di e-statement berapa?</h2><p class="cap" style="margin-top:2px">Buka e-statement atau aplikasinya, terus isi total tagihannya di sini.</p></div></div>`
    + `<div class="p9-mine"><div class="between"><span class="sub">Di catatanmu</span><b class="num" style="font-size:20px">${rp(s.amt)}</b></div><span class="cap">${n} transaksi, ${dm(s.prev)} sampai ${dm(addD(s.last, -1))}</span></div>`
    + fld('Total di e-statement', moneyIn('st.a', '0', true, 'Total tagihan di e-statement'))
    + live('st', res, 'div', ' style="display:grid;gap:10px"'), 'p9-stc');
}
function p9StmtOpen(w, b) {
  const k = diffD(b.next, today());
  return card(`<div class="between" style="align-items:flex-start;gap:10px"><div><p class="sub">Tagihan cetak ${dm(new Date(b.cetak + 'T00:00'))}</p><p class="num" style="font-weight:700;font-size:30px;line-height:36px;letter-spacing:-.02em">${rp(b.amt)}</p></div>${badge(`Jatuh tempo ${k === 0 ? 'hari ini' : k === 1 ? 'besok' : dm(b.next)}`, k <= 3 ? 'w' : 'n', 'clock')}</div>`
    + `<p class="cap">Udah masuk Kewajiban. Uangnya udah disisihin dari jatahmu sejak kamu belanja, jadi pas bayar nanti jatahmu nggak berubah.</p>`
    + btn(`Bayar tagihan ${rb(b.amt)}`, 'p', { href: '#bayar-' + w.id, icon: 'credit-card', is: 18 }));
}
function p9KartuDetail(w) {
  const { I, s, owed, run, printed } = p9split(w), lk = lockedIds('dompet').has(w.id), lim = w.limit || 0;
  const rows = (from, to) => S.tx.filter((x) => (x.w === w.id || x.to === w.id) && new Date(x.t) >= from && (!to || new Date(x.t) < to));
  const since = rows(s.last), cyc = rows(s.prev, s.last);
  const paid = s.bill && s.bill.done ? p9box('circle-check', `<b>Tagihan cetak ${dm(s.last)} udah lunas.</b> ${rp(s.bill.amt)}, dibayar ${s.bill.paidAt ? dm(s.bill.paidAt) : 'sebelum jatuh tempo'}.`, 'ok') : '';
  const stmt = s.need ? p9StmtCheck(w, s) : I.stmt ? p9StmtOpen(w, I.stmt) : '';
  const dates = card(`<div class="st3">${stat('Cetak berikutnya', dm(I.cetak), inDays(I.cetak))}${stat('Jatuh tempo', dm(I.tempo), 'buat tagihan ' + dm(I.cetak))}</div>${paid}`
    + `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Di tanggal cetak, app nanya total di e-statement buat dicocokin. Abis itu tagihannya masuk Kewajiban.</span></p>`);
  const cic = card(ct('Cicilan di kartu ini', I.cic.length ? `<span class="cap num">${rb(I.cicilan)} sisa</span>` : '')
    + (I.cic.length ? lst(I.cic.map(p9cic).join('')) + `<p class="cap">Sisa cicilan ikut makan limit. Yang dikunci dari jatah cuma cicilan periode ini.</p>`
      : `<p class="cap">Belum ada. Belanja dicicil, misal <b style="color:var(--ink)">hp 6jt ${esc(w.name.toLowerCase())} cicil 12x</b>, bakal muncul di sini.</p>`));
  const tsum = (L) => L.filter((x) => x.w === w.id && x.k === 'out' && !x.cicil).reduce((a, x) => a + x.a, 0);
  const txc = card(ct('Belum kecetak', `<span class="cap">sejak ${dm(s.last)}</span>`) + (since.length ? lst(since.slice(0, 10).map((x) => txRow(x, true)).join('')) : '<p class="cap">Belum ada belanja di siklus ini.</p>')
    + `<div class="between" style="border-top:1px solid var(--separator);padding-top:10px"><span class="sub">Masuk tagihan ${dm(I.cetak)}</span><b class="num">${rp(run)}</b></div>`
    + (s.need || cyc.length ? `<div id="p9-cyc" style="display:grid;gap:10px;scroll-margin-top:80px"><p class="sec-t" style="padding:6px 0 0">Tagihan ${dm(s.last)} · ${dm(s.prev)} sampai ${dm(addD(s.last, -1))}</p>${cyc.length ? lst(cyc.slice(0, 10).map((x) => txRow(x, true)).join('')) : '<p class="cap">Nggak ada transaksi di siklus ini.</p>'}${cyc.length ? `<div class="between"><span class="cap">Total belanja siklus ini</span><b class="num">${rp(tsum(cyc))}</b></div>` : ''}</div>` : ''));
  const days = Array.from({ length: 31 }, (_, i) => [String(i + 1), 'Tanggal ' + (i + 1)]);
  const set = lk ? dompetLockedDetail(w) : card(`<h2 class="h3">Pengaturan kartu</h2><div class="g2" style="gap:14px">${fld('Nama', textIn('k9e.n', w.name, 'Nama kartu', { def: w.name, max: 22 }))}${fld('Limit', moneyIn('k9e.l', nf.format(lim), false, 'Limit'))}</div>`
    + `<div class="g2" style="gap:14px">${fld('Tanggal cetak', `<label class="inp fsel-w">${selectBox('k9e.c', days, val('k9e.c', String(w.cetak || 1)), 'Tanggal cetak')}</label>`)}${fld('Jatuh tempo', `<label class="inp fsel-w">${selectBox('k9e.d', days, val('k9e.d', String(w.tempo || 20)), 'Jatuh tempo')}</label>`)}</div>`
    + `<div class="grid2" style="gap:8px">${btn('Simpan', 's', { act: 'p9kEdit', data: { id: w.id } })}${btn('Hapus kartu', 's', { act: owed ? 'p9kDelNo' : 'wDel', data: { id: w.id }, style: 'color:var(--critical)' })}</div>`);
  return head(esc(w.name), `${p9tname(w)}${lim ? ' · limit ' + rb(lim) : ''}`, owed ? btn('Bayar tagihan', 'p sm', { href: '#bayar-' + w.id, icon: 'credit-card', is: 16 }) : '', ['Dompet', '#dompet'])
    + `<div class="g12"><div class="c5" style="display:grid;gap:20px;align-content:start;min-width:0">${p9kvis(w, printed ? { h: 214, amt: printed, lbl: `Tagihan cetak ${dm(s.last)}` } : { h: 214, amt: run })}${stmt}${dates}${cic}</div>`
    + `<div class="c7" style="display:grid;gap:20px;align-content:start;min-width:0">${txc}${set}</div></div>`;
}
function p9MakeStmt(w, s, E) {
  const pw = S.bills.find((b) => b.card === w.id && b.stmt)?.w;
  const b = { id: 'st' + uid(), brand: w.brand, icon: 'credit-card', name: 'Tagihan ' + w.name, note: `Tagihan kartu, cetak ${dm(s.last)}`, kind: 'cicilan', amt: E, next: iso(s.tempo), card: w.id, stmt: true, cetak: s.key, w: pw && W(pw) ? pw : p9bank().id };
  S.bills.unshift(b); w.stmtAt = s.key; return b;
}
ACT.p9StOk = (el) => {
  const w = W(el.dataset.id), s = p9Stmt(w), E = numIn(val('st.a'));
  if (!s.need || E !== s.amt) return 'render';
  const b = p9MakeStmt(w, s, E); save(); UI['st.a'] = '';
  toast(`Tagihan ${esc(w.name)} ${rp(E)} masuk Kewajiban, jatuh tempo ${dm(s.tempo)}`, () => { S.bills = S.bills.filter((x) => x !== b); delete w.stmtAt; }, 'receipt-text');
  return 'render';
};
ACT.p9StSame = (el) => {
  const w = W(el.dataset.id), s = p9Stmt(w), E = numIn(val('st.a')), d = E - s.amt;
  if (!s.need || !E || !d) return 'render';
  const x = addTx({ k: d > 0 ? 'out' : 'in', a: Math.abs(d), cat: 'penyesuaian', w: w.id, n: 'Penyesuaian e-statement', adj: true, t: iso(new Date(s.last.getTime() - 60000)) });
  const b = p9MakeStmt(w, s, E); save(); UI['st.a'] = '';
  toast(`Disamain jadi ${rp(E)}. Tagihannya masuk Kewajiban, jatuh tempo ${dm(s.tempo)}`, () => { removeTx(x.id); S.bills = S.bills.filter((z) => z !== b); delete w.stmtAt; }, 'scale');
  return 'render';
};
ACT.p9StFind = () => { document.getElementById('p9-cyc')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
ACT.p9kDelNo = () => { toast('Bayar tagihannya dulu sampai Rp0, baru kartunya bisa dihapus', null, 'circle-alert'); };
ACT.p9kEdit = (el) => {
  const w = W(el.dataset.id); if (!w || lockedIds('dompet').has(w.id)) return;
  w.name = val('k9e.n', w.name).trim() || w.name; const l = numIn(val('k9e.l', '')); if (UI['k9e.l'] != null && l) { w.limit = l; w.sub = 'Limit ' + rb(l); }
  w.cetak = +val('k9e.c', w.cetak); w.tempo = +val('k9e.d', w.tempo); save(); toast('Kartu kesimpen'); return 'render';
};

// ---------- Bayar tagihan ----------
PAGES.bayarKartu = (id) => {
  const w = W(id), back = ['Kartu', '#dompet-' + id];
  if (!w || !isCardW(w)) return head('Bayar tagihan', '', '', ['Dompet', '#dompet']) + `<div class="g12"><div class="c6">${card('<p class="h3">Kartunya udah nggak ada</p><a class="brand" href="#dompet">Balik ke Dompet</a>')}</div></div>`;
  const { I, owed } = p9split(w), b = I.stmt;
  const hd = head(`Bayar tagihan ${esc(w.name)}`, 'Kecatat sebagai pindah saldo dari rekeningmu ke kartu', '', back);
  if (!owed) return hd + `<div class="g12"><div class="c5">${p9kvis(w, { h: 196, amt: 0 })}</div>${card(`${itile('circle-check', '#1a7a3a', 48)}<p class="h3">Nggak ada tagihan</p><p class="cap">Tagihan ${esc(w.name)} sekarang Rp0. Belanja berikutnya dicetak ${dm(I.cetak)}.</p>${btn('Balik ke kartu', 's', { href: '#dompet-' + id })}`, 'c7')}</div>`;
  const opts = (b ? [['stmt', `Tagihan cetak ${dm(new Date(b.cetak + 'T00:00'))}`, Math.min(owed, b.amt), `Jatuh tempo ${dm(b.next)}`]] : [])
    .concat([['all', b ? 'Semua, plus yang belum kecetak' : 'Semua tagihan berjalan', owed, b ? `Termasuk ${rb(Math.max(0, owed - b.amt))} belanja sejak ${dm(new Date(b.cetak + 'T00:00'))}` : `Bayar sebelum dicetak ${dm(I.cetak)} juga bisa`], ['lain', 'Nominal lain', 0, 'Misal bayar minimum dulu']]);
  const pick = val('by.p', opts[0][0]);
  const banks = p9plain(), defW = b && W(b.w) && !isCardW(W(b.w)) ? b.w : p9bank().id, from = W(val('by.w', defW)) ? val('by.w', defW) : defW;
  const A = () => { const o = opts.find((x) => x[0] === val('by.p', opts[0][0])) || opts[0]; return o[0] === 'lain' ? numIn(val('by.a')) : o[2]; };
  const tiles = opts.map(([k, t, a, s]) => `<button type="button" class="p9-opt${pick === k ? ' on' : ''}" data-act="setr" data-k="by.p" data-v="${k}" aria-pressed="${pick === k}"><span class="p9-rad"></span><span style="flex:1;min-width:0;display:grid;gap:1px"><b>${t}</b><span class="cap">${s}</span></span>${k === 'lain' ? '' : `<b class="num">${rp(a)}</b>`}</button>`).join('');
  const fw = W(from);
  const src = `<label class="p9-src-s">${p9wl(from, 40)}<span style="flex:1;display:grid;min-width:0"><b>${esc(fw.name)}</b><span class="cap num">Saldo ${rp(fw.bal)}</span></span>${ic('chevron-down', 20, 2, ' style="color:var(--ink-3)"')}<select class="cover" data-act="setr" data-k="by.w" aria-label="Bayar dari dompet">${banks.map((x) => `<option value="${x.id}"${x.id === from ? ' selected' : ''}>${esc(x.name)} · ${rp(x.bal)}</option>`).join('')}</select></label>`;
  const res = () => {
    const a = A(), f = W(from), after = (lead, n, v0, v1) => `<div class="row" style="gap:10px">${lead}<b style="flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</b><span class="cap num">${rp(v0)}</span>${ic('arrow-right', 14, 2.2, ' style="color:var(--ink-3)"')}<b class="num">${rp(v1)}</b></div>`;
    if (!a) return btn('Bayar', 'p', { disabled: true });
    const over = a > owed, kurang = a > f.bal;
    return `<div class="p9-big"><span class="cap">Yang dibayar</span><b class="num">${rp(a)}</b></div>`
      + `<div style="display:grid;gap:10px;padding:12px 14px;border-radius:16px;background:var(--surface-2)"><p style="font-weight:600;font-size:15px">Setelah dibayar</p>${after(p9wl(from, 28), esc(f.name), f.bal, f.bal - a)}${after(p9kmini(w, 28), 'Tagihan ' + esc(w.name), owed, Math.max(0, owed - a))}</div>`
      + (over ? p9box('circle-alert', `Lebih gede dari tagihannya (${rp(owed)}). Bayar segitu aja, sisanya tetap di ${esc(f.name)}.`, 'w')
        : kurang ? p9box('circle-alert', `Saldo ${esc(f.name)} cuma ${rp(f.bal)}. Pilih rekening lain, atau pindahin saldo dulu.`, 'w')
          : p9box('wallet', `<b>Jatahmu nggak berubah.</b> Uang buat tagihan ini udah disisihin tiap kali kamu belanja pakai kartu.${b && a < b.amt ? ` Sisa ${rp(b.amt - a)} kebawa ke tagihan berikutnya. Bunganya dicatat pas muncul di e-statement, app nggak nebak.` : ''}`, 'n'))
      + btn(`Bayar ${rp(a)}`, 'p', { act: 'p9Bayar', data: { id }, disabled: over || kurang });
  };
  return hd + `<div class="p9-2c"><div style="display:grid;gap:20px;align-content:start;min-width:0">${p9kvis(w, { h: 196, amt: owed, lbl: 'Total tagihan sekarang' })}`
    + card(`<h2 class="h3">Bayar dari</h2>${src}<p class="cap row" style="gap:8px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Gaboncosplis nggak narik uangmu. Bayar dulu di aplikasi bank, terus catat di sini.</span></p>`) + '</div>'
    + card(`<div style="display:grid;gap:8px"><span class="lbl" style="margin:0">Bayar berapa?</span>${tiles}</div>`
      + (pick === 'lain' ? fld('Nominal', moneyIn('by.a', '0', true, 'Nominal bayar')) : '')
      + live('by', res, 'div', ' style="display:grid;gap:12px"')) + '</div>';
};
ACT.p9Bayar = (el) => {
  const w = W(el.dataset.id); if (!w) return;
  const { I, owed } = p9split(w), b = I.stmt;
  const pick = val('by.p', b ? 'stmt' : 'all'), a = pick === 'lain' ? numIn(val('by.a')) : pick === 'stmt' && b ? Math.min(owed, b.amt) : owed;
  const defW = b && W(b.w) && !isCardW(W(b.w)) ? b.w : p9bank().id, from = W(val('by.w', defW)) ? val('by.w', defW) : defW;
  if (!a || a > owed || a > W(from).bal) return 'render';
  const x = addTx({ k: 'move', a, cat: 'move', w: from, to: w.id, n: 'Bayar tagihan ' + w.name, ...(b ? { bill: b.id } : {}) });
  const before = b ? { done: b.done, paidAt: b.paidAt, paidAmt: b.paidAmt, w: b.w } : null;
  if (b) { b.done = true; b.paidAt = x.t; b.paidAmt = a; b.w = from; }
  save(); go('dompet-' + w.id);
  toast(`Tagihan ${esc(w.name)} ${rp(a)} dibayar dari ${esc(W(from).name)}. Jatahmu nggak berubah`, () => { removeTx(x.id); if (b) Object.assign(b, before); }, 'credit-card');
};
// tombol bayar buat tagihan kartu di Kewajiban (nggak lewat payBill biasa, karena tagihannya udah ada di saldo minus kartu)
// detail tagihan cetak (b.stmt) di Kewajiban: sekali bayar, bukan bulanan
function p9StmtDetail(b) {
  const w = W(b.card), k = diffD(b.next, today()), ct0 = b.cetak ? new Date(b.cetak + 'T00:00') : null, I = w ? p9info(w) : null;
  const due = b.done ? badge('Lunas', 'ok', 'check') : badge(`Jatuh tempo ${k < 0 ? 'lewat, ' : k === 0 ? 'hari ini, ' : k === 1 ? 'besok, ' : ''}${dm(b.next)}`, k <= 1 ? 'w' : 'n', 'clock');
  const pv = w && ct0 ? cetakDate(w, addD(ct0, -1), -1) : null;
  const txs = pv ? S.tx.filter((x) => (x.w === w.id || x.to === w.id) && new Date(x.t) < ct0 && new Date(x.t) >= pv) : [];
  return card(`<div class="row" style="gap:14px">${p9bl(b, 56)}<div style="flex:1;min-width:0"><p class="h2">${esc(b.name)}</p><p class="sub">Tagihan kartu${ct0 ? `, cetak ${dm(ct0)}` : ''}</p></div>${w ? btn('Liat kartu', 's sm', { icon: 'credit-card', is: 15, href: '#dompet-' + w.id, style: 'width:auto' }) : ''}</div>`
    + `<div class="between" style="align-items:flex-end;flex-wrap:wrap;gap:8px"><p class="num" style="font-weight:700;font-size:36px;line-height:42px;letter-spacing:-.03em">${rp(b.amt)}</p>${due}</div>`
    + `<div class="st3">${stat('Dicetak', ct0 ? dm(ct0) : '-')}${stat('Jatuh tempo', dm(b.next))}${I && w.limit ? stat('Sisa limit', rb(Math.max(0, I.sisa))) : ''}</div>`
    + (b.done ? p9box('circle-check', `<b>Udah dibayar${b.paidAt ? ' ' + dm(b.paidAt) : ''}.</b> ${rp(b.paidAmt || b.amt)} dari ${esc(W(b.w)?.name || 'rekeningmu')}.`, 'ok') : '')
    + (txs.length ? `<p class="sec-t" style="padding:4px 0 0">Isi tagihannya · ${p9rng(pv, addD(ct0, -1))}</p>${lst(txs.slice(0, 6).map((x) => lia(`#transaksi-${x.id}`, p9u(txLead(x, 36)), esc(x.n), dm(x.t), `<span class="v num ${amtCls(x)}">${amtTxt(x)}</span>`)).join(''))}${txs.length > 6 ? `<a class="brand cap" href="#dompet-${w.id}">Liat ${txs.length - 6} transaksi lain di halaman kartu</a>` : ''}` : '')
    + (b.done ? '' : p9StmtPay(b)));
}
function p9StmtPay(b) {
  const w = W(b.card);
  return `<div style="display:grid;gap:10px;border-top:1px solid var(--separator);padding-top:14px">${p9box('info', `Tagihan kartu ${esc(w ? w.name : '')}. Pas dibayar, kecatat sebagai pindah saldo dari rekening ke kartu, jadi jatahmu nggak berubah.`, 'n')}${btn(`Bayar tagihan ${rb(b.amt)}`, 'p', { href: '#bayar-' + b.card, icon: 'credit-card', is: 18 })}</div>`;
}

// =====================================================================
// RENCANA LUNAS
// =====================================================================
function p9Sim(b, X) { // bulan sampai lunas, bunga yang masih kebayar, tanggal lunas
  if (b.revolve) {
    const r = (b.rate || 0) / 100, P = b.amt + X; let B0 = b.sisa || 0, m = 0, I = 0;
    while (B0 > 0.5 && m < 240) { const i = B0 * r; I += i; B0 += i - P; m++; }
    return { m, I, end: addM(new Date(b.next), Math.max(0, m - 1)), never: m >= 240 };
  }
  const C = lunasCalc(b, X, b.rate || 0);
  return { m: C.m2, I: C.I * C.m2, end: C.end2, never: false };
}
function p9Debts() {
  return S.bills.filter((b) => !b.done && !b.stmt && (b.revolve ? (b.sisa || 0) > 0 : b.total && b.total > (b.paid || 0))).map((b) => {
    const rate = b.rate == null || b.rate === '' || isNaN(+b.rate) ? null : +b.rate;
    return { b, rate, sisa: billSisa(b), min: b.amt, ...p9Sim(b, b.extra || 0) };
  });
}
function p9Order(D) {
  const unk = D.filter((d) => d.rate == null), small = unk.length > 0;
  const nz = D.filter((d) => d.rate !== 0), z = D.filter((d) => d.rate === 0).sort((a, b) => a.sisa - b.sisa);
  nz.sort(small ? (a, b) => a.sisa - b.sisa : (a, b) => b.rate - a.rate || a.sisa - b.sisa);
  return { list: nz.concat(z), small, ask: unk.find((d) => !d.b.rateSkip) };
}
const p9pct = (r) => String(r).replace('.', ',') + '%';
const p9lnHref = (b) => (b.total ? '#lunas-' + b.id : '#kewajiban-' + b.id);
function p9LnRow(d, i, maxM) {
  const b = d.b, tagR = d.rate == null ? 'Bunga belum diisi' : d.rate === 0 ? 'Cicilan 0%' : `Bunga ${p9pct(d.rate)} sebulan${b.flat ? ', flat' : ''}`;
  const note = d.rate === 0 ? '<span class="p9-note">0%, jadi paling akhir. Bayar lebih cepat nggak ngurangin biaya.</span>'
    : b.flat ? '<span class="p9-note">Bunga flat: pelunasan dipercepat belum tentu hemat. Cek aturan dan biaya penalti leasingnya.</span>' : '';
  return `<a class="p9-ln" href="${p9lnHref(b)}"><span class="p9-no${i ? '' : ' one'}">${i + 1}</span><div class="p9-ln-m"><div class="row" style="gap:10px;align-items:flex-start">${p9bl(b, 36)}<div style="flex:1;min-width:0;display:grid;gap:2px"><div class="between" style="gap:10px;align-items:flex-start"><b class="p9-ln-n">${esc(b.name)}</b><b class="num" style="font-size:15px;flex:none">${my(d.end)}</b></div><div class="between" style="gap:10px;align-items:flex-start"><span class="cap">${tagR} · sisa ${rb(d.sisa)}</span><span class="cap" style="flex:none">${d.m} bulan lagi</span></div></div></div>`
    + `<div class="p9-ln-bar"><i style="width:${Math.max(4, d.m / maxM * 100).toFixed(1)}%"></i></div>${note}${b.extra ? `<span class="p9-note b">${ic('bookmark', 13, 2.2)}Rencanamu: bayar ${rb(b.amt + b.extra)} sebulan</span>` : ''}</div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3);flex:none;align-self:center"')}</a>`;
}
function p9LnSim(f) {
  const b = f.b, base = p9Sim(b, 0), maxX = Math.max(500000, Math.min(5000000, Math.ceil(Math.max(0, f.sisa - f.min) / 50000) * 50000));
  if (UI['ln9.x'] == null) UI['ln9.x'] = String(Math.min(maxX, b.extra || 500000));
  const X = () => Math.min(maxX, Math.max(0, +val('ln9.x', 0) || 0));
  const res = () => {
    const x = X(), sim = p9Sim(b, x), faster = base.m - sim.m, saved = Math.max(0, base.I - sim.I), J = jatah(), dJ = Math.round(x / Math.max(1, J.p.len) / 500) * 500;
    const bars = [['Bayar minimal', base.m, base.end, 'var(--fill)', 'var(--ink-3)'], [x ? `Bayar ${rb(b.amt + x)} sebulan` : 'Sama', sim.m, sim.end, 'var(--fill)', 'var(--brand-bar,var(--brand-mark))']]
      .map(([l, m, e, tr, c]) => `<div style="display:grid;gap:6px"><div class="between" style="font-size:14px"><span>${l}</span><b class="num">${m} bulan · ${my(e)}</b></div><div style="height:10px;border-radius:999px;background:${tr}"><i style="display:block;height:100%;width:${(m / Math.max(1, base.m) * 100).toFixed(1)}%;border-radius:999px;background:${c}"></i></div></div>`).join('');
    const head1 = x ? (faster > 0 ? `${esc(b.name)} lunas ${myLong(sim.end)}, ${faster} bulan lebih cepat.` : `${esc(b.name)} masih lunas di bulan yang sama.`) : 'Geser buat liat bedanya.';
    return `<div class="p9-simr"><p class="p9-simh">${head1}</p>${x && b.flat ? '<p class="sub">Hematnya tergantung aturan pelunasan leasingnya.</p>' : x && f.rate ? `<p class="sub">Bunga yang kehemat sekitar <b class="num in">${rb(p9k(saved))}</b>.</p>` : !f.rate ? '<p class="sub">Isi bunganya dulu biar hematnya kehitung.</p>' : ''}</div>`
      + `<div style="display:grid;gap:12px">${bars}</div>`
      + (x ? `<div class="st3">${stat('Lebih cepat', `${Math.max(0, faster)} bulan`)}${b.flat ? stat('Bayar per bulan', rb(b.amt + x), `tadinya ${rb(b.amt)}`) : stat('Bunga yang kebayar', rb(p9k(sim.I)), `tadinya ${rb(p9k(base.I))}`)}</div>` : '')
      + (b.flat ? p9box('info', 'Ini cicilan bunga flat. Pelunasan dipercepat belum tentu hemat, cek dulu aturan dan biaya penalti leasingnya.', 'w') : '')
      + (x ? p9box('lock', `Mulai periode ini, ${rb(b.amt + x)} buat ${esc(b.name)} dikunci dari jatah tiap bulan. Jatah harianmu jadi sekitar ${rb(dJ)} lebih kecil sehari.`, 'b')
        + `<p class="cap">Pas lunas ${my(sim.end)}, nanti ditanya ${rb(b.amt + x)} itu mau ke mana: ke utang berikutnya, masuk target, atau balik ke jatah.</p>` : '')
      + `<div class="row" style="gap:10px;justify-content:flex-end;flex-wrap:wrap">${b.extra ? btn('Hapus rencana', 's', { act: 'p9LnSave', data: { id: b.id, x: 0 }, style: 'width:auto;padding:0 20px' }) : ''}${btn(x ? `Simpan, bayar ${rb(b.amt + x)} sebulan` : 'Simpan', 'p', { act: 'p9LnSave', data: { id: b.id, x }, disabled: !x || x === b.extra, style: 'width:auto;padding:0 20px' })}</div>`;
  };
  const chips = () => [[250000, '+250rb'], [500000, '+500rb'], [1000000, '+1jt']].filter(([v]) => v <= maxX).map(([v, t]) => `<button type="button" class="pill${X() === v ? ' on' : ''}" data-act="p9LnPick" data-v="${v}" aria-pressed="${X() === v}">${t}</button>`).join('');
  LIVE.ln9c = chips;
  return card(`<div><span class="badge pro">Pro</span><h2 class="h3" style="margin-top:8px">Kalau bayar lebih tiap bulan, lunasnya kapan?</h2><p class="cap" style="margin-top:2px">Tambahannya masuk ke nomor 1, ${esc(b.name)}. Sekarang bayar ${rp(b.amt)} sebulan.</p></div>`
    + live('ln9v', () => `<div class="between"><span class="sub">Bayar lebih</span><b class="num" style="font-size:22px">+${rp(X())}</b></div>`)
    + `<input type="range" class="p6-range" min="0" max="${maxX}" step="50000" value="${X()}" data-in="ln9.x" aria-label="Bayar lebih per bulan">`
    + `<div class="row" style="gap:6px;flex-wrap:wrap" data-live="ln9c">${chips()}</div>`
    + live('ln9r', res, 'div', ' style="display:grid;gap:14px"'), 'p9-sim');
}
ACT.p9LnPick = (el) => { UI['ln9.x'] = el.dataset.v; const r = document.querySelector('[data-in="ln9.x"]'); if (r) r.value = el.dataset.v; refreshLive(); };
ACT.p9LnSave = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), x = +el.dataset.x, old = [b.extra, b.extraEnd];
  if (x) { b.extra = x; b.extraEnd = iso(p9Sim(b, x).end); } else { delete b.extra; delete b.extraEnd; }
  save(); UI['ln9.x'] = x ? String(x) : null;
  toast(x ? `Rencana kesimpen. Mulai periode ini ${rb(b.amt + x)} buat ${esc(b.name)} dikunci tiap bulan` : 'Rencananya dihapus', () => { b.extra = old[0]; b.extraEnd = old[1]; }, 'bookmark');
  return 'render';
};
ACT.p9LnRate = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), v = parseFloat(String(val('ln9.r', '')).replace(',', '.'));
  if (!(v >= 0 && v < 20)) { toast('Isi bunganya dalam persen per bulan, misal 1,75', null, 'circle-alert'); return; }
  const old = b.rate; b.rate = v; delete b.rateSkip; save(); delete UI['ln9.r'];
  toast(`Bunga ${esc(b.name)} ${p9pct(v)} sebulan kesimpen`, () => { b.rate = old; }); return 'render';
};
ACT.p9LnSkip = (el) => { const b = S.bills.find((x) => x.id === el.dataset.id); b.rateSkip = true; save(); toast('Oke, urutannya pakai sisa utang paling kecil dulu', () => { delete b.rateSkip; }, 'info'); return 'render'; };
// utang yang udah lunas padahal ada tambahan bayar: tambahannya mau ke mana
const p9RollPending = () => S.bills.find((b) => b.extra && !b.rolled && (b.done || (b.revolve && (b.sisa || 0) <= 0)));
function p9Roll(rb0, D) {
  const v = rb0.amt + rb0.extra, nx = D[0], pick = val('rl.p', nx ? 'next' : 'jatah');
  const tg = S.targets.find((t) => t.id === val('rl.t')) || S.targets[0];
  const opts = (nx ? [['next', `Bayar lebih ${esc(nx.b.name)}`]] : []).concat(S.targets.length ? [['target', 'Masuk target']] : [], [['jatah', 'Balik ke jatah']]);
  return card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('party-popper', '#1a7a3a', 44)}<div style="flex:1;min-width:0"><span class="badge ok">${esc(rb0.name)} lunas</span><h2 class="h2" style="margin-top:6px">${rb(v)} tiap bulan itu mau ke mana?</h2><p class="sub" style="margin-top:2px">Selama ini uangnya dikunci buat ${esc(rb0.name)}. Sekarang kamu yang pilih.</p></div></div>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap">${opts.map(([k, t]) => `<button type="button" class="pill${pick === k ? ' on' : ''}" data-act="setr" data-k="rl.p" data-v="${k}" aria-pressed="${pick === k}">${t}</button>`).join('')}</div>`
    + (pick === 'target' && tg ? fld('Target', `<label class="inp fsel-w">${selectBox('rl.t', S.targets.map((t) => [t.id, t.name]), tg.id, 'Target', 'setr')}</label>`) : '')
    + p9box(pick === 'next' ? 'flag' : pick === 'target' ? 'target' : 'wallet', pick === 'next' ? `${esc(nx.b.name)} jadi dibayar <b>${rb(nx.min + (nx.b.extra || 0) + v)}</b> sebulan.` : pick === 'target' ? `Setoran ${esc(tg.name)} nambah <b>${rb(v)}</b> tiap gajian.` : `Jatah harianmu naik sekitar <b>${rb(Math.round(v / 30 / 500) * 500)}</b> sehari mulai periode depan.`, 'ok')
    + `<div class="row" style="justify-content:flex-end">${btn('Simpan pilihan', 'p', { act: 'p9Roll', data: { id: rb0.id }, style: 'width:auto;padding:0 22px' })}</div>`, 'c12 p9-roll');
}
ACT.p9Roll = (el) => {
  const b = S.bills.find((x) => x.id === el.dataset.id), D = p9Order(p9Debts()).list, nx = D[0], v = b.amt + b.extra;
  const pick = val('rl.p', nx ? 'next' : 'jatah'), tg = S.targets.find((t) => t.id === val('rl.t')) || S.targets[0];
  if (pick === 'next' && nx) nx.b.extra = (nx.b.extra || 0) + v;
  if (pick === 'target' && tg) tg.monthly = (tg.monthly || 0) + v;
  b.rolled = pick; save();
  toast(pick === 'next' ? `${rb(v)} pindah ke ${esc(nx.b.name)}` : pick === 'target' ? `${rb(v)} masuk ${esc(tg.name)} tiap gajian` : `${rb(v)} balik ke jatah mulai periode depan`, null, 'circle-check');
  return 'render';
};
PAGES.rencanaLunas = () => {
  const D = p9Debts(), O = p9Order(D), J = jatah(), roll = p9RollPending();
  const hd = head('Rencana lunas', 'Semua utang sekaligus: urutan bayar, kapan beres, dan untungnya bayar lebih', '', ['Kewajiban', '#kewajiban']);
  const friends = talByPerson().filter((p) => p.dout > 0);
  const tal = friends.length ? card(ct('Utang ke temen', more('Patungan', '#patungan')) + `<p class="cap">Nggak berbunga, jadi nggak masuk urutan. Tetap dikunci dari jatahmu sampai kamu bayar.</p>`
    + lst(friends.map((p) => lia(`#patungan-${p.key}`, `<span class="p9-av">${esc(p.who[0].toUpperCase())}</span>`, esc(p.who), p.items.filter((t) => t.dir === 'out' && talSisa(t) > 0).map((t) => esc(t.n)).join(', ') || 'Patungan', `<span class="v num">${rp(p.dout)}</span>`)).join(''))) : '';
  const raw = J.total + J.spentToday - J.locked - J.reserved - J.fun;
  const short = raw < 0 ? card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('hand-heart', '#B45309', 40)}<div style="flex:1;min-width:0"><h2 class="h3">Uang sampai ${gjWord()} kurang ${rb(-raw)} buat bayar minimal semua kewajiban</h2><p class="cap" style="margin-top:4px">Yang bisa dicoba: ngobrol sama bank atau leasing soal keringanan, misal tenornya diperpanjang biar cicilannya lebih kecil. Kabarin sebelum jatuh tempo, biasanya lebih gampang diurus.</p></div></div>`
    + (D.length ? lst(D.slice().sort((a, b) => a.b.next.localeCompare(b.b.next)).slice(0, 3).map((d) => lia(`#kewajiban-${d.b.id}`, p9bl(d.b, 34), esc(d.b.name), `Jatuh tempo ${relDay(d.b.next)}`, `<span class="v num">${rp(d.min)}</span>`)).join('')) : ''), 'c12 p9-short') : '';
  if (!D.length) {
    const hero = p9hero(`<p class="p9-hl">Rencana lunas</p><p class="p9-hbig">Kamu bebas utang</p><p class="p9-hs">Nggak ada cicilan atau utang kartu yang lagi jalan. Kalau nanti ada, urutan bayarnya muncul di sini.</p>`, 'c12');
    return hd + `<div class="g12">${roll ? p9Roll(roll, D) : ''}${roll ? '' : hero}${short}${tal ? `<div class="c7">${tal}</div>` : ''}</div>`;
  }
  const end = D.reduce((a, d) => (d.end > a ? d.end : a), D[0].end), tot = D.reduce((a, d) => a + d.sisa, 0), mins = D.reduce((a, d) => a + d.min + (d.b.extra || 0), 0);
  const first = O.list.slice().sort((a, b) => a.end - b.end)[0];
  const hero = p9hero(`<p class="p9-hl">Bebas utang</p><p class="p9-hbig">${myLong(end)}</p><p class="p9-hs">${D.length} utang, sisa ${rb(tot)}. Bayar ${rb(mins)} sebulan${monthsTo(end) ? `, ${monthsTo(end)} bulan lagi` : ''}.</p>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap">${D.length > 1 ? p9chip('flag', `Paling cepet beres: ${esc(first.b.name)}, ${my(first.end)}`) + p9chip('list', `${O.small ? 'Sisa paling kecil' : 'Bunga paling gede'} dibayar duluan`) : p9chip('flag', `Tinggal ${esc(first.b.name)}`)}</div>`
    + `<div class="p9-tl" style="${GLASS}">${O.list.slice().sort((a, b) => a.end - b.end).map((d) => `<div class="p9-tl-r"><div class="between" style="gap:8px"><span>${esc(d.b.name)}</span><b>${my(d.end)}</b></div><div class="p9-tl-b"><i style="width:${Math.max(5, monthsTo(d.end) / Math.max(1, monthsTo(end)) * 100).toFixed(1)}%"></i></div></div>`).join('')}<div class="p9-tl-x"><span>Sekarang</span><span>${my(end)}</span></div></div>`, 'c12 p9-lnh');
  const ask = O.ask ? card(`<div class="row" style="gap:12px;align-items:flex-start">${stile('percent', '#2563EB', 40)}<div style="flex:1;min-width:0"><h2 class="h3">Bunga ${esc(O.ask.b.name)} berapa persen sebulan?</h2><p class="cap" style="margin-top:2px">Liat di e-statement atau rincian tagihannya. Tanpa ini, urutannya pakai sisa utang paling kecil dulu.</p></div></div>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap"><label class="inp" style="flex:1 1 160px;min-height:48px"><input class="fi" inputmode="decimal" data-in="ln9.r" value="${esc(val('ln9.r', ''))}" placeholder="misal 1,75" aria-label="Bunga per bulan dalam persen" style="font-size:17px;font-weight:600"><span style="color:var(--ink-3);font-weight:600">% sebulan</span></label>${btn('Simpan', 'p sm', { act: 'p9LnRate', data: { id: O.ask.b.id } })}${btn('Lewatin', 's sm', { act: 'p9LnSkip', data: { id: O.ask.b.id } })}</div>`, 'p9-ask') : '';
  const maxM = Math.max(...O.list.map((d) => d.m), 1);
  const order = card((D.length > 1 ? `<div><h2 class="h3">Urutan bayar yang disaranin</h2><p class="cap" style="margin-top:2px">${O.small ? 'Sisa paling kecil dulu, biar ada yang cepet beres.' : 'Bunga paling gede dulu, biar bunga yang kebayar paling sedikit.'}</p></div>`
    + p9box('list-ordered', '<b>Semua tetap dibayar minimal.</b> Kalau ada uang lebih, masukin ke nomor 1 dulu. Pas nomor 1 lunas, uangnya pindah ke nomor 2.', 'b')
    : `<div><h2 class="h3">Utang yang lagi jalan</h2><p class="cap" style="margin-top:2px">Tinggal satu. Kalau ada uang lebih, masukin ke sini biar cepet beres.</p></div>`)
    + `<div class="p9-lns">${O.list.map((d, i) => p9LnRow(d, i, maxM)).join('')}</div>`
    + `<p class="cap">Klik utangnya buat liat simulasi per cicilan. Tanggal lunas dihitung dari bayar minimal${D.some((d) => d.b.extra) ? ' plus rencana tambahanmu' : ''}.</p>`, 'p9-ord');
  const f = O.list[0];
  const pk = p9Sim(f.b, 500000), pk0 = p9Sim(f.b, 0);
  const peek = `<div class="p9-peek" aria-hidden="true">${[['Bayar minimal', pk0.m, pk0.end, .35], ['Bayar lebih', pk.m, pk.end, 1]].map(([l, m, e, o]) => `<div style="display:grid;gap:5px"><div class="between" style="font-size:13px"><span>${l}</span><b>${m} bulan · ${my(e)}</b></div><div style="height:9px;border-radius:999px;background:rgba(255,255,255,.16)"><i style="display:block;height:100%;width:${(m / Math.max(1, pk0.m) * 100).toFixed(1)}%;border-radius:999px;background:rgba(255,255,255,${o})"></i></div></div>`).join('')}</div>`;
  const sim = isPro() ? p9LnSim(f) : proCard('Simulasi bayar lebih', `Kalau bayar lebih tiap bulan, ${esc(f.b.name)} lunas kapan? Liat bulan yang kepangkas sama bunga yang kehemat, terus simpan jadi rencana.`, { icon: 'calculator', mid: peek });
  return hd + `<div class="g12">${roll ? p9Roll(roll, D) : ''}${hero}${short}</div>`
    + `<div class="p9-2c r"><div style="display:grid;gap:20px;align-content:start;min-width:0">${ask}${order}</div>`
    + `<div style="display:grid;gap:20px;align-content:start;min-width:0">${sim}${tal}</div></div>`;
};

// =====================================================================
// BUDGET ACARA
// =====================================================================
let P9_AC = null; // musim yang dibawa dari Kalender musiman ke form acara baru
const P9_AC_NAME = { lebaran: 'Mudik Lebaran', natal: 'Liburan akhir tahun', ramadan: 'Ramadan', syawal: 'Kondangan Syawal', besar: 'Kondangan bulan Besar', sekolah: 'Tahun ajaran baru', iduladha: 'Iduladha', libur: 'Liburan sekolah', agustus: '17 Agustusan' };
function p9Tag(name, from) {
  const w = String(name || '').toLowerCase().match(/[a-z0-9]+/g) || ['acara'], y = new Date(from).getFullYear();
  const t = /^\d+$/.test(w[0]) && w[1] ? w[1] : w[0];
  return (t + (isNaN(y) ? '' : y)).slice(0, 20);
}
function p9AcSt(a) {
  const T = today(), f = d0(a.from), t = d0(a.to);
  if (a.st === 'selesai') return ['Selesai', 'n'];
  if (T > t) return ['Udah lewat', 'n'];
  if (T >= f) { const k = diffD(t, T); return [k ? `Lagi jalan, ${k} hari lagi` : 'Hari terakhir', 'ok']; }
  const k = diffD(f, T); return [k < 45 ? `${k} hari lagi` : `${Math.round(k / 30.4)} bulan lagi`, 'n'];
}
function p9AcSrc(a) {
  const tg = a.src === 'target' && S.targets.find((t) => t.id === a.target);
  return tg ? [`Dari target ${tg.name}`, 'piggy-bank', tg] : a.src === 'target' ? ['Dari target dana', 'piggy-bank', null] : ['Dari jatah', 'wallet', null];
}
const p9AcIcon = (a) => itile(a.icon || 'calendar-heart', a.color || '#E8590C', 40);
function p9AcCard(a) {
  const spent = acaraSpent(a), sisa = a.budget - spent, [st, sc] = p9AcSt(a), [src, si] = p9AcSrc(a);
  return `<a class="p9-acc" href="#acara-${a.id}"><div class="row" style="gap:12px">${p9AcIcon(a)}<div style="flex:1;min-width:0;display:grid"><b>${esc(a.name)}</b><span class="cap">#${esc(a.tag)} · ${p9rng(a.from, a.to)}</span></div>${badge(st, sc)}</div>`
    + `<div class="between" style="align-items:baseline;flex-wrap:wrap;gap:4px 10px"><span><b class="num" style="font-size:20px">${rb(spent)}</b> <span class="cap">kepake dari ${rb(a.budget)}</span></span><span class="cap num">${sisa >= 0 ? 'sisa ' + rb(sisa) : 'lewat ' + rb(-sisa)}</span></div>`
    + `${pbar(a.budget ? spent / a.budget : 0, sisa < 0 ? 'var(--warning)' : '')}<span class="p9-src">${ic(si, 14, 2.2)}${esc(src)}</span></a>`;
}
function p9AcaraBudget() {
  const L = S.acara || [], act = L.filter((a) => a.st !== 'selesai'), done = L.filter((a) => a.st === 'selesai');
  const lim = !isPro() && acaraAktif().length >= 1;
  const add = `<a class="btn s sm" href="#acara-baru">${ic('plus', 16, 2)}Acara${lim ? ' ' + proBadge() : ''}</a>`;
  const top = `<div class="between" style="gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="min-width:0;flex:1 1 220px"><h2 class="h3">Budget acara</h2><p class="cap" style="margin-top:2px">Mudik, kondangan, liburan. Dihitung dari tag, terpisah dari budget bulanan.</p></div>${add}</div>`;
  if (!act.length) {
    const ms = typeof musimList === 'function' ? musimList().find((m) => m.big && m.days >= 21) : null;
    return card(top + `<div class="row" style="gap:12px;padding:12px 14px;border-radius:16px;background:var(--surface-2);flex-wrap:wrap">${itile('calendar-heart', '#E8590C', 40)}<p class="cap" style="flex:1 1 200px">${ms ? `${esc(ms.n)} ${p5when(ms.days)}. Bikin budget acaranya dari sekarang, biar belanjanya nggak nyampur sama budget bulanan.` : 'Belum ada acara. Bikin budget sendiri buat acara besar, biar belanjanya nggak nyampur sama budget bulanan.'}</p>${ms ? `<button type="button" class="btn s sm" data-act="p9AcMusim" data-id="${ms.id}">Bikin buat ${esc(ms.sh)}</button>` : ''}</div>`
      + (done.length ? `<p class="cap">${done.length} acara udah selesai. ${done.map((a) => `<a class="brand" href="#acara-${a.id}" style="font-weight:600">${esc(a.name)}</a>`).join(', ')}</p>` : ''), 'p9-acb');
  }
  return card(top + `<div class="p9-acg">${act.map(p9AcCard).join('')}</div>`
    + (done.length ? `<p class="cap">Udah selesai: ${done.map((a) => `<a class="brand" href="#acara-${a.id}" style="font-weight:600">${esc(a.name)}</a>`).join(', ')}</p>` : ''), 'p9-acb');
}
ACT.p9AcMusim = (el) => { P9_AC = el.dataset.id; go('acara-baru'); };
// tombol di kartu Kalender musiman
function p9MusimAcara(x) {
  const a = (S.acara || []).find((y) => y.musim === x.id && y.st !== 'selesai');
  if (a) return `<a class="p5-tgt" href="#acara-${a.id}">${itile(a.icon || 'calendar-heart', a.color || '#E8590C', 32)}<span style="flex:1;min-width:0"><b>Budget acara jalan</b><span class="cap">${esc(a.name)} · ${rb(acaraSpent(a))} dari ${rb(a.budget)}</span></span>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3);flex:none"')}</a>`;
  return `<button type="button" class="btn s sm p5-mk" data-act="p9AcMusim" data-id="${x.id}">${ic('calendar-heart', 16, 2)}Bikin budget acara</button>`;
}
function p9Setoran(from, amt) {
  const f = d0(from), p = period(), out = [];
  for (let k = 0; k < 24; k++) { const d = payOn(p.next.getFullYear(), p.next.getMonth() + k, S.user.payday); if (d >= f) break; out.push(d); }
  const n = out.length + 1;
  return { n, per: Math.ceil(amt / n / 1000) * 1000, dates: out };
}
PAGES.acaraBaru = () => {
  const ML = typeof musimList === 'function' ? musimList() : [];
  if (P9_AC != null) {
    const x = ML.find((m) => m.id === P9_AC); P9_AC = null;
    if (x) { UI['ac.m'] = x.id; UI['ac.n'] = P9_AC_NAME[x.id] || x.n; UI['ac.f'] = ymd(addD(x.d, -8)); UI['ac.t'] = ymd(addD(x.d, 11)); if (x.est.v) UI['ac.b'] = String(x.est.v); }
  }
  const back = ['Budget', '#budget'], hd = head('Acara baru', 'Budget sendiri buat mudik, kondangan, atau liburan', '', back);
  if (!isPro() && acaraAktif().length >= 1) {
    const a = acaraAktif()[0];
    return hd + `<div class="g12"><div class="c6">${proCard('Budget acara tanpa batas', `Paket gratis bisa jalanin 1 acara aktif, sekarang udah ada ${esc(a.name)}. Pakai Pro, mudik, kondangan, sama liburan bisa jalan bareng, plus target dana otomatis per acara.`, { icon: 'calendar-heart' })}</div>`
      + card(`<h2 class="h3">Acara yang lagi jalan</h2>${p9AcCard(a)}<p class="cap">Kalau ${esc(a.name)} udah selesai, slotnya kebuka lagi.</p>`, 'c6') + '</div>';
  }
  const mx = ML.find((m) => m.id === val('ac.m'));
  const D = () => {
    const n = val('ac.n', '').trim(), f = val('ac.f', ymd(addD(today(), 30))), t = val('ac.t', ymd(addD(today(), 33)));
    return { n, f, t, tag: tagOf(val('ac.tag', '').trim()) || p9Tag(n || 'acara', f + 'T00:00'), b: numIn(val('ac.b')), src: isPro() ? val('ac.src', 'target') : 'jatah', icon: mx ? mx.i : 'calendar-heart', color: mx ? mx.c : '#E8590C' };
  };
  const right = () => {
    const d = D(), from = new Date(d.f + 'T00:00'), to = new Date(d.t + 'T00:00'), P = p9Setoran(from, d.b);
    const pv = { id: 'pv', name: d.n || 'Nama acara', tag: d.tag, budget: d.b, from: iso(from), to: iso(to), src: d.src, icon: d.icon, color: d.color };
    const plan = d.src === 'target' && !d.b ? p9box('piggy-bank', '<b>Dicicil lewat target dana.</b> Isi budgetnya dulu, nanti kelihatan berapa yang disisihin tiap gajian.', 'n')
      : d.src === 'target' ? p9box('piggy-bank', `<b>Sisihin ${rb(P.per)} tiap ${gjWord()}, ${P.n} kali:</b> sekarang${P.dates.length ? ', ' + (P.dates.length > 4 ? `sampai ${dm(P.dates[P.dates.length - 1])}` : P.dates.map(dm).join(', ')) : ''}. Setorannya dikunci dari jatah tiap periode, jadi uangnya udah siap pas acaranya.`, 'ok')
      : p9box('wallet', `<b>Dananya dari jatah.</b> Belanja #${esc(d.tag)} motong jatah kayak biasa, tapi keitung di budget acara, bukan budget bulanan.`, 'n');
    const bad = to < from;
    return `<p class="lbl" style="margin:0">Pratinjau di Budget</p><div class="p9-acc">${p9AcCard(pv).replace(/^<a[^>]*>|<\/a>$/g, '')}</div>${plan}`
      + (bad ? p9box('circle-alert', 'Tanggal selesainya sebelum tanggal mulai.', 'w') : '')
      + `<p class="cap row" style="gap:8px;align-items:flex-start">${ic('tag', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Pas nyatet, tulis <b style="color:var(--ink)">tiket kereta 450rb bca #${esc(d.tag)}</b>. Yang ber-tag masuk acara ini, tanggal berapa pun.</span></p>`
      + btn('Bikin acara', 'p', { act: 'p9AcSave', disabled: bad });
  };
  const mopt = [['', 'Nggak terkait musim']].concat(ML.map((m) => [m.id, `${m.n} · ${dm(m.d)}`]));
  const src = isPro() ? fld('Dananya dari mana?', `<div class="grid2" style="gap:8px">${[['target', 'piggy-bank', 'Target dana', 'Dicicil tiap gajian'], ['jatah', 'wallet', 'Dari jatah', 'Motong jatah pas belanja']].map(([k, i, t, s]) => `<button type="button" class="p9-tt${val('ac.src', 'target') === k ? ' on' : ''}" data-act="setr" data-k="ac.src" data-v="${k}" aria-pressed="${val('ac.src', 'target') === k}">${itile(i, val('ac.src', 'target') === k ? '#257de0' : '#6B7280', 36)}<span><b>${t}</b><span class="cap">${s}</span></span></button>`).join('')}</div>`) : '';
  return hd + `<div class="p9-2c r">` + card(fld('Musimnya (boleh kosong)', `<label class="inp fsel-w">${selectBox('ac.m', mopt, val('ac.m', ''), 'Musim terkait', 'p9AcM')}</label>`)
      + fld('Nama acara', textIn('ac.n', 'misal: Mudik Lebaran', 'Nama acara', { max: 28 }))
      + fld('Tag', textIn('ac.tag', p9Tag(val('ac.n', '') || 'acara', val('ac.f', ymd(addD(today(), 30))) + 'T00:00'), 'Tag acara', { icon: 'tag', max: 20 }) + '<p class="cap">Otomatis dari nama sama tahunnya. Boleh diganti.</p>')
      + fld('Budget', moneyIn('ac.b', '0', true, 'Budget acara'))
      + `<div class="g2" style="gap:14px">${fld('Mulai', `<label class="inp"><input class="fi" type="date" data-in="ac.f" value="${esc(val('ac.f', ymd(addD(today(), 30))))}" aria-label="Tanggal mulai"></label>`)}${fld('Selesai', `<label class="inp"><input class="fi" type="date" data-in="ac.t" value="${esc(val('ac.t', ymd(addD(today(), 33))))}" aria-label="Tanggal selesai"></label>`)}</div>`
      + `<p class="cap" style="margin-top:-6px">Tanggalnya buat pengingat aja. Yang nentuin masuk acara tetap tag-nya.</p>` + src)
    + card(live('acr', right, 'div', ' style="display:grid;gap:14px"'), 'p9-stk') + '</div>';
};
ACT.p9AcM = (el) => {
  const x = (typeof musimList === 'function' ? musimList() : []).find((m) => m.id === el.value); UI['ac.m'] = el.value;
  if (x) { if (!val('ac.n', '').trim()) UI['ac.n'] = P9_AC_NAME[x.id] || x.n; UI['ac.f'] = ymd(addD(x.d, -8)); UI['ac.t'] = ymd(addD(x.d, 11)); if (x.est.v && !numIn(val('ac.b'))) UI['ac.b'] = String(x.est.v); }
  return 'render';
};
ACT.p9AcSave = () => {
  if (!isPro() && acaraAktif().length >= 1) return 'render';
  const ML = typeof musimList === 'function' ? musimList() : [], mx = ML.find((m) => m.id === val('ac.m'));
  const n = val('ac.n', '').trim(), b = numIn(val('ac.b')), f = val('ac.f', ymd(addD(today(), 30))), t = val('ac.t', ymd(addD(today(), 33)));
  if (!n || !b) { toast(!n ? 'Nama acaranya diisi dulu ya' : 'Budgetnya diisi dulu ya', null, 'circle-alert'); return; }
  const from = new Date(f + 'T00:00'), to = new Date(t + 'T00:00'); if (isNaN(from) || isNaN(to) || to < from) return;
  const tag = tagOf(val('ac.tag', '').trim()) || p9Tag(n, from), id = 'a' + uid();
  const a = { id, name: n, tag, budget: b, from: iso(from), to: iso(to), src: 'jatah', musim: mx ? mx.id : '', icon: mx ? mx.i : 'calendar-heart', color: mx ? mx.c : '#E8590C', st: 'aktif' };
  let tg = null;
  if (isPro() && val('ac.src', 'target') === 'target') {
    const P = p9Setoran(from, b);
    tg = { id: 't' + uid(), name: 'Dana ' + n, icon: a.icon, color: a.color, price: b, saved: 0, start: iso(today()), due: iso(from), monthly: P.per, reserved: P.per, place: '', deps: [], acara: id, auto: true };
    S.targets.push(tg); a.src = 'target'; a.target = tg.id;
  }
  S.acara = S.acara || []; S.acara.push(a); save(); go('acara-' + id);
  toast(`Acara ${esc(n)} jadi. Tulis #${esc(tag)} pas nyatet`, () => { S.acara = S.acara.filter((x) => x.id !== id); if (tg) S.targets = S.targets.filter((x) => x.id !== tg.id); }, 'calendar-heart');
};
PAGES.acara = (id) => {
  const a = (S.acara || []).find((x) => x.id === id), back = ['Budget', '#budget'];
  if (!a) return head('Acaranya udah nggak ada', '', '', back) + `<div class="g12"><div class="c6">${card('<a class="brand" href="#budget">Balik ke Budget</a>')}</div></div>`;
  const R = acaraTx(a).sort((x, y) => y.x.t.localeCompare(x.x.t)), spent = acaraSpent(a), sisa = a.budget - spent, T = today();
  const past = T > d0(a.to) || a.st === 'selesai', [st] = p9AcSt(a), [src, si, tg] = p9AcSrc(a);
  const hero = p9hero(`<div class="row" style="gap:12px">${stile(a.icon || 'calendar-heart', a.color || '#E8590C', 44)}<div style="flex:1;min-width:0"><p class="p9-hl" style="margin:0">${esc(a.name)}</p><p class="p9-hs">#${esc(a.tag)} · ${p9rng(a.from, a.to)}</p></div></div>`
    + `<div><p class="p9-hbig">${rp(spent)}</p><p class="p9-hs">kepake dari budget ${rp(a.budget)}</p></div>`
    + `<div class="p9-hbar"><i style="width:${Math.min(100, a.budget ? spent / a.budget * 100 : 0).toFixed(1)}%;${sisa < 0 ? 'background:#ffd60a' : ''}"></i></div>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap">${p9chip(sisa >= 0 ? 'wallet' : 'triangle-alert', sisa >= 0 ? `Sisa ${rb(sisa)}` : `Lewat ${rb(-sisa)}`)}${p9chip('calendar', st)}${p9chip(si, esc(src))}</div>`, 'p9-ach');
  let sum = '';
  if (past) {
    if (a.st === 'selesai' && a.close) sum = card(p9box('circle-check', `<b>Acaranya udah ditutup.</b> ${a.close.a ? (a.close.pick === 'target' ? `Sisa ${rb(a.close.a)} masuk ${esc(S.targets.find((t) => t.id === a.close.t)?.name || 'target')}.` : `Sisa ${rb(a.close.a)} balik ke jatah.`) : sisa < 0 ? `Lewat ${rb(-sisa)}, udah motong jatah pas kejadian.` : ''}`, 'ok') + `<p class="cap">Ringkasannya masuk Laporan per acara.</p>`);
    else if (sisa < 0) sum = card(`<h2 class="h3">${esc(a.name)} udah lewat</h2>${p9box('info', `<b>Lewat ${rb(-sisa)} dari budget.</b> Lebihnya udah motong jatah pas kejadian, jadi nggak ada yang perlu dibayar lagi.`, 'n')}${btn('Tutup acara', 'p', { act: 'p9AcClose', data: { id } })}`);
    else {
      const pick = val('acs.p', 'jatah'), others = S.targets.filter((t) => t.id !== a.target), tt = others.find((t) => t.id === val('acs.t')) || others[0];
      sum = card(`<div><h2 class="h3">${esc(a.name)} udah lewat. Sisa ${rb(sisa)}</h2><p class="cap" style="margin-top:2px">Kepake ${rb(spent)} dari ${rb(a.budget)}. Sisanya mau ke mana?</p></div>`
        + `<div class="row" style="gap:6px;flex-wrap:wrap">${pill('Balik ke jatah', pick === 'jatah', 'setr', { k: 'acs.p', v: 'jatah' })}${others.length ? pill('Masuk target', pick === 'target', 'setr', { k: 'acs.p', v: 'target' }) : ''}</div>`
        + (pick === 'target' && tt ? `<label class="inp fsel-w">${selectBox('acs.t', others.map((t) => [t.id, t.name]), tt.id, 'Target', 'setr')}</label>` : '')
        + `<p class="cap">${pick === 'target' ? `${rb(sisa)} jadi setoran ${esc(tt.name)}.` : a.src === 'target' ? `${rb(sisa)} dari ${esc(tg ? tg.name : 'target dana')} balik ke saldo, jatahmu naik.` : 'Uangnya udah di saldo, tinggal dipakai kayak biasa.'}</p>`
        + btn('Tutup acara', 'p', { act: 'p9AcClose', data: { id } }));
    }
  }
  const rows = R.length ? lst(R.slice(0, 14).map((r) => `<a class="li" href="#transaksi-${r.x.id}">${tile(r.cat, 36)}<div class="m"><b>${esc(r.n)}</b><span>${dm(r.x.t)} · ${esc(W(r.x.w)?.name || 'Dibayarin temen')}${r.line ? ' · rincian dari ' + esc(r.x.n) : ''}</span></div><span class="v num out">-${rp(r.a)}</span></a>`).join(''))
    : `<p class="cap">Belum ada transaksi #${esc(a.tag)}.</p>`;
  const txc = card(ct(`Transaksi #${esc(a.tag)}`, `<span class="cap">${R.length} catatan</span>`) + rows
    + p9box('tag', `Pas nyatet, tulis <b>#${esc(a.tag)}</b>, misal <code>oleh-oleh 300rb bca #${esc(a.tag)}</code>. Satu baris rincian juga bisa: <code>superindo 850rb bca: oleh-oleh 600rb #${esc(a.tag)}, sisanya dapur</code>.`, 'n'));
  const cats = {}; R.forEach((r) => { cats[r.cat] = (cats[r.cat] || 0) + r.a; });
  const cl = Object.entries(cats).sort((x, y) => y[1] - x[1]);
  const catc = cl.length ? card(ct('Per kategori') + `<div style="display:grid;gap:12px">${cl.map(([c, v]) => hbar(tile(c, 32), esc(CAT[c]?.[0] || c), v, cl[0][1], '', rb(v))).join('')}</div>`) : '';
  const fund = card(ct('Dananya') + (tg ? `<a href="#target-${tg.id}" class="row" style="gap:12px">${itile(tg.icon, tg.color, 40)}<div style="flex:1;min-width:0"><b>${esc(tg.name)}</b><p class="cap num">${rb(tg.saved)} dari ${rb(tg.price)} · ${rb(tg.monthly)} tiap ${gjWord()}</p></div>${ic('chevron-right', 18, 2, ' style="color:var(--ink-3)"')}</a>${pbar(tg.price ? tg.saved / tg.price : 0, tg.color)}<p class="cap">Setorannya disisihin dari jatah tiap ${gjWord()} sampai ${dm(new Date(a.from))}, jadi uangnya udah siap pas acaranya.</p>`
    : `${p9box('wallet', `<b>Dari jatah.</b> Belanja #${esc(a.tag)} motong jatah kayak biasa, tapi keitung di sini, bukan di budget bulanan.`, 'n')}`)
    + `<div class="row" style="gap:8px;flex-wrap:wrap;border-top:1px solid var(--separator);padding-top:12px">${!past ? btn('Selesaiin sekarang', 's sm', { act: 'p9AcEnd', data: { id } }) : ''}${btn('Hapus acara', 's sm', { act: 'p9AcDel', data: { id }, style: 'color:var(--critical)' })}</div>`);
  return head(esc(a.name), `Budget acara · ${p9rng(a.from, a.to)}`, '', back)
    + `<div class="p9-2c"><div style="display:grid;gap:20px;align-content:start;min-width:0">${hero}${sum}${fund}</div><div style="display:grid;gap:20px;align-content:start;min-width:0">${txc}${catc}</div></div>`;
};
ACT.p9AcEnd = (el) => { const a = S.acara.find((x) => x.id === el.dataset.id); const old = a.to; a.to = iso(addD(today(), -1)); save(); toast(`${esc(a.name)} dianggap udah selesai`, () => { a.to = old; }, 'flag'); return 'render'; };
ACT.p9AcDel = (el) => { const i = S.acara.findIndex((x) => x.id === el.dataset.id); const [a] = S.acara.splice(i, 1); save(); go('budget'); toast(`Acara ${esc(a.name)} dihapus. Transaksinya tetap ada`, () => S.acara.splice(i, 0, a)); };
ACT.p9AcClose = (el) => {
  const a = S.acara.find((x) => x.id === el.dataset.id), sisa = a.budget - acaraSpent(a), pick = sisa > 0 ? val('acs.p', 'jatah') : 'jatah';
  const tg = a.src === 'target' && S.targets.find((t) => t.id === a.target);
  const others = S.targets.filter((t) => t.id !== a.target), tt = others.find((t) => t.id === val('acs.t')) || others[0];
  const amt = Math.max(0, sisa); let x = null;
  if (amt && pick === 'target' && tt) {
    if (tg) { const v = Math.min(amt, tg.saved); tg.saved -= v; tt.saved += v; }
    else { const w = p9bank(); x = addTx({ k: 'out', a: amt, cat: 'save', w: w.id, n: `Sisa ${a.name} ke ${tt.name}`, target: tt.id }); tt.saved += amt; tt.deps = tt.deps || []; tt.deps.unshift({ t: x.t, a: amt, w: w.id, tx: x.id, note: 'Sisa budget acara' }); }
  } else if (amt && tg && tg.saved) { const v = Math.min(amt, tg.saved), w = p9bank(); x = addTx({ k: 'in', a: v, cat: 'save', w: w.id, n: 'Ambil dari ' + tg.name, target: tg.id, wd: true }); tg.saved -= v; }
  a.st = 'selesai'; a.close = { pick, a: amt, t: pick === 'target' && tt ? tt.id : '' }; save();
  toast(`${esc(a.name)} ditutup${amt ? (pick === 'target' && tt ? `. ${rb(amt)} masuk ${esc(tt.name)}` : `. ${rb(amt)} balik ke jatah`) : ''}`, null, 'circle-check');
  return 'render';
};

// =====================================================================
// TUTUP PERIODE
// =====================================================================
function p9TpInfo() {
  const p = period(), pp = prevPeriod(), k = diffD(today(), p.start), key = iso(pp.start), rec = S.periode?.done?.[key];
  const gaji = isVar() || txIn(p.start, addD(today(), 1)).some((x) => isIncome(x) && x.cat === 'gaji');
  const label = isVar() ? `${BULAN[pp.start.getMonth()]}` : `${dm(pp.start)} sampai ${dm(addD(pp.next, -1))}`;
  return { p, pp, k, key, rec, gaji, label, edit: k <= 7, autoAt: addD(p.start, 3), until: addD(p.start, 7) };
}
// sisa per kategori ber-budget di periode lalu. Bagianmu aja (patungan), per baris rincian, tanpa belanja acara (#tag)
function p9Sisa(I) {
  const tags = new Set((S.acara || []).map((a) => a.tag)), m = {};
  txIn(I.pp.start, I.pp.next).filter((x) => x.k === 'out' && !x.target && !x.bill && !x.cicil).forEach((x) => {
    if (x.split) x.split.forEach((l) => { if (!tags.has(tagOf(l.tag))) m[l.cat] = (m[l.cat] || 0) + l.a; });
    else if (!tags.has(tagOf(x.tag))) m[x.cat] = (m[x.cat] || 0) + own(x);
  });
  const mine = {}; (I.rec?.rows || []).forEach((r) => { if (r.pick === 'bawa') r.cats.forEach((c) => { mine[c.cat] = (mine[c.cat] || 0) + c.a; }); });
  return Object.entries(S.budget).filter(([, v]) => v > 0).map(([cat, b]) => { const bb = b + Math.max(0, (S.bawa?.[cat] || 0) - (mine[cat] || 0)); return { cat, b: bb, used: m[cat] || 0, sisa: bb - (m[cat] || 0) }; });
}
function p9TpRows(I) {
  const R = p9Sisa(I), left = R.filter((r) => r.sisa > 0).sort((a, b) => b.sisa - a.sisa), over = R.filter((r) => r.sisa < 0).sort((a, b) => a.sisa - b.sisa);
  const big = left.filter((r) => r.sisa >= 10000), small = left.filter((r) => r.sisa < 10000);
  const groups = big.map((r) => ({ key: r.cat, name: CAT[r.cat][0], cats: [{ cat: r.cat, a: r.sisa }], a: r.sisa, b: r.b, used: r.used }));
  if (small.length) groups.push({ key: '_r', name: 'Recehan', cats: small.map((r) => ({ cat: r.cat, a: r.sisa })), a: small.reduce((s, r) => s + r.sisa, 0), small: true });
  return { groups, over, total: left.reduce((s, r) => s + r.sisa, 0), overSum: over.reduce((s, r) => s - r.sisa, 0) };
}
function p9TpPick(g, I) {
  const fromRec = I.rec?.rows?.find((r) => r.key === g.key);
  const def = fromRec ? fromRec.pick : g.small ? 'jatah' : (S.periode?.aturan?.[g.key] || 'jatah');
  const pick = val('tp.' + g.key, def), tdef = fromRec?.t || S.periode?.tgt?.[g.key] || S.targets[0]?.id;
  const t = S.targets.find((x) => x.id === val('tp.t.' + g.key, tdef)) || S.targets[0];
  return { pick: pick === 'target' && !t ? 'jatah' : pick, t };
}
function p9TpSummary(G, I) {
  let up = 0; const bawa = [], tg = {};
  G.forEach((g) => { const { pick, t } = p9TpPick(g, I); if (pick === 'jatah') up += g.a; else if (pick === 'bawa') g.cats.forEach((c) => bawa.push(c)); else if (t) tg[t.id] = (tg[t.id] || 0) + g.a; });
  const lines = [];
  const perDay = Math.round(up / Math.max(1, I.p.left) / 500) * 500;
  if (up) lines.push(['trending-up', perDay ? `Jatahmu periode ini naik ${rb(perDay)} sehari.` : `${rb(up)} balik ke jatah.`]);
  const prevRec = {}; (I.rec?.rows || []).forEach((r) => { if (r.pick === 'bawa') r.cats.forEach((c) => { prevRec[c.cat] = (prevRec[c.cat] || 0) + c.a; }); });
  bawa.forEach((c) => lines.push(['calendar-range', `Budget ${CAT[c.cat][0]} ${I.p.name} jadi ${rb((S.budget[c.cat] || 0) + Math.max(0, (S.bawa?.[c.cat] || 0) - (prevRec[c.cat] || 0)) + c.a)}.`]));
  Object.entries(tg).forEach(([id, v]) => lines.push(['piggy-bank', `${S.targets.find((t) => t.id === id).name} nambah ${rb(v)}.`]));
  return lines;
}
function p9TutupBanner() {
  const I = p9TpInfo(); if (!I.edit || !I.gaji) return '';
  const T = p9TpRows(I); if (!T.groups.length && !T.over.length) return '';
  const done = !!I.rec, allOver = !T.groups.length;
  const t = done ? `Periode ${I.label} udah ditutup.` : allOver ? `Periode ${I.label} lewat ${rb(T.overSum)}.` : I.k >= 3 ? 'Sisa periode lalu udah balik ke jatah.' : `Periode ${I.label} udah selesai. Ada sisa ${rb(T.total)} di ${T.groups.reduce((s, g) => s + g.cats.length, 0)} kategori.`;
  const s = done || I.k >= 3 ? `Pilihannya masih bisa diubah sampai ${dm(I.until)}.` : allOver ? 'Nggak ada sisa yang perlu dipilih.' : `Pilih ke mana larinya. Kalau nggak dipilih, semuanya balik ke jatah ${dm(I.autoAt)}.`;
  return `<a class="p9-tpb" href="#budget-tutup">${stile('calendar-check', 'var(--brand)', 40)}<div style="flex:1;min-width:0"><b>${t}</b><p class="cap">${s}</p></div><span class="btn ${done ? 's' : 'p'} sm" style="flex:none">${done ? 'Liat' : allOver ? 'Liat ringkasan' : I.k >= 3 ? 'Atur sisanya' : 'Tutup periode'}</span></a>`;
}
PAGES.tutup = () => {
  const I = p9TpInfo(), back = ['Budget', '#budget'];
  const hd = head('Tutup periode', isVar() ? `Bulan ${I.label}` : `Periode ${I.label}`, '', back);
  if (!I.gaji && !isVar()) return hd + `<div class="g12"><div class="c7">${card(`${itile('hourglass', '#6B7280', 48)}<p class="h3">Nunggu gaji kecatat dulu</p><p class="cap">Begitu gaji ${dm(I.p.start)} dicatat, sisa periode lalu bisa dipilih di sini.</p>${btn('Balik ke Budget', 's', { href: '#budget' })}`)}</div></div>`;
  if (!I.edit && !I.rec) return hd + `<div class="g12"><div class="c7">${card(`${itile('calendar-check', '#6B7280', 48)}<p class="h3">Belum ada periode yang perlu ditutup</p><p class="cap">Tutup periode muncul sehari setelah ${gjWord()}, buat milih sisa budget mau ke mana. Sisa periode lalu udah balik ke jatah.</p>${btn('Balik ke Budget', 's', { href: '#budget' })}`)}</div></div>`;
  const T = p9TpRows(I), G = T.groups;
  const overC = T.over.length ? card(ct(G.length ? 'Yang lewat' : 'Rinciannya') + lst(T.over.map((r) => li(tile(r.cat, 36), esc(CAT[r.cat][0]), `Kepake ${rb(r.used)} dari ${rb(r.b)}`, `<span class="v num" style="color:var(--ink-2)">lewat ${rb(-r.sisa)}</span>`)).join(''))
    + `<p class="cap">Udah kebayar dari jatah periode lalu. Nggak perlu diapa-apain, periode baru mulai dari saldo sekarang.</p>`) : '';
  if (!G.length) {
    if (!T.over.length) return hd + `<div class="g12"><div class="c7">${card(`${itile('calendar-check', '#6B7280', 48)}<p class="h3">Belum ada periode yang perlu ditutup</p><p class="cap">Tutup periode muncul sehari setelah ${gjWord()}, buat milih sisa budget mau ke mana.</p>${btn('Balik ke Budget', 's', { href: '#budget' })}`)}</div></div>`;
    const hero = p9hero(`<p class="p9-hl">${isVar() ? `Bulan ${I.label}` : 'Periode kemarin'}</p><p class="p9-hbig">Lewat ${rb(T.overSum)}</p><p class="p9-hs">Nggak ada sisa yang perlu dipilih. Lebihnya udah kebayar dari jatah, periode ini mulai dari saldo sekarang.</p>`
      + (I.rec ? '' : `<button type="button" class="btn" data-act="p9TpOk" style="background:#fff;color:var(--brand-ink);min-height:44px;width:auto;justify-self:start;padding:0 22px">Oke, lanjut</button>`), 'c7');
    return hd + `<div class="p9-2c r"><div style="display:grid;gap:20px;min-width:0">${hero}</div><div style="display:grid;gap:20px;min-width:0">${overC}</div></div>`;
  }
  if (I.rec && !UI['tp.edit']) { // udah ditutup: ringkasan
    const r = I.rec, lines = r.lines || [];
    const hero = p9hero(`<p class="p9-hl">Periode ${I.label}</p><p class="p9-hbig">Udah ditutup</p><p class="p9-hs">Sisa ${rb(r.total)} udah kamu atur ${dm(r.at)}.</p>`
      + `<div class="p9-sum">${lines.map(([i, t]) => `<p>${ic(i, 16, 2.2)}<span>${esc(t)}</span></p>`).join('')}</div>`
      + `<div class="row" style="gap:8px;flex-wrap:wrap">${I.edit ? `<button type="button" class="btn" data-act="setr" data-k="tp.edit" data-v="1" style="background:#fff;color:var(--brand-ink);min-height:44px;width:auto;padding:0 22px">Ubah pilihan</button>` : ''}<a class="btn" href="#budget" style="${GLASS};color:#fff;min-height:44px;width:auto;padding:0 22px">Balik ke Budget</a></div>`, 'c7');
    const det = card(ct('Pilihanmu') + lst(r.rows.map((x) => li(x.key === '_r' ? itile('coins', '#B45309', 36) : tile(x.key, 36), esc(x.name), x.pick === 'jatah' ? 'Balik ke jatah' : x.pick === 'bawa' ? `Kebawa ke ${I.p.name}` : `Masuk ${esc(S.targets.find((t) => t.id === x.t)?.name || 'target')}`, `<span class="v num">${rp(x.a)}</span>`)).join(''))
      + `<p class="cap">${I.edit ? `Masih bisa diubah sampai ${dm(I.until)}.` : 'Udah lewat 7 hari setelah gajian, pilihannya dikunci.'}</p>`);
    return hd + `<div class="g12">${hero.replace('p9-hero c7', 'p9-hero c12')}</div><div class="p9-2c r"><div style="display:grid;gap:20px;min-width:0">${det}</div><div style="display:grid;gap:20px;min-width:0">${overC}</div></div>`;
  }
  const auto = !I.rec && I.k >= 3;
  const hero = p9hero(`<p class="p9-hl">Sisa ${isVar() ? "bulan" : "periode"} ${I.label}</p><p class="p9-hbig">${rp(T.total)}</p><p class="p9-hs">Di ${G.reduce((s, g) => s + g.cats.length, 0)} kategori. Pilih ke mana larinya, cukup semenit.</p>`
    + `<div class="row" style="gap:8px;flex-wrap:wrap">${p9chip('clock', auto ? `Udah balik ke jatah ${dm(I.autoAt)}` : `Nggak dipilih? Balik ke jatah ${dm(I.autoAt)}`)}${p9chip('pencil', `Bisa diubah sampai ${dm(I.until)}`)}</div>`, 'c12');
  const row = (g) => {
    const { pick, t } = p9TpPick(g, I), rem = val('tp.i.' + g.key, g.small ? false : !!S.periode?.aturan?.[g.key]);
    const lead = g.small ? itile('coins', '#B45309', 40) : tile(g.key, 40);
    const sub = g.small ? `${g.cats.length} kategori di bawah Rp10rb: ${g.cats.map((c) => CAT[c.cat][0].split(/ & | /)[0]).join(', ')}` : `Kepake ${rb(g.used)} dari ${rb(g.b)}`;
    return `<div class="p9-tpr"><div class="row" style="gap:12px">${lead}<div style="flex:1;min-width:0;display:grid"><b>${esc(g.name)}</b><span class="cap">${sub}</span></div><b class="num in" style="font-size:17px">${rp(g.a)}</b></div>`
      + `<div class="p9-seg" role="group" aria-label="Sisa ${esc(g.name)} mau ke mana">${[['jatah', 'Balik ke jatah'], ['bawa', 'Kebawa'], ['target', 'Masuk target']].filter(([k]) => k !== 'target' || S.targets.length).map(([k, l]) => `<button type="button" class="${pick === k ? 'on' : ''}" data-act="setr" data-k="tp.${g.key}" data-v="${k}" aria-pressed="${pick === k}">${l}</button>`).join('')}</div>`
      + (pick === 'target' && t ? `<label class="inp fsel-w" style="min-height:46px">${selectBox('tp.t.' + g.key, S.targets.map((x) => [x.id, x.name]), t.id, 'Target', 'set')}</label>` : '')
      + (pick === 'bawa' ? `<p class="cap">Budget ${esc(CAT[g.cats[0].cat]?.[0] || '')} ${I.p.name} nambah ${rb(g.a)}. Uangnya dikunci, nggak ikut jatah jajan.</p>` : '')
      + (g.small ? '' : `<label class="p9-chk"><input type="checkbox" data-act="set" data-k="tp.i.${g.key}"${rem ? ' checked' : ''}><span>Inget pilihan ini buat ${esc(CAT[g.key][0])}</span></label>`) + '</div>';
  };
  const list = card(`<div><h2 class="h3">Sisanya mau ke mana?</h2><p class="cap" style="margin-top:2px">Kategori tanpa budget sama budget acara nggak ikut ditanyain.</p></div><div class="p9-tps">${G.map(row).join('')}</div>`);
  const sum = card(`<h2 class="h3">Kalau disimpen kayak gini</h2>` + live('tps', () => `<div class="p9-sum dk9">${p9TpSummary(G, I).map(([i, t]) => `<p>${ic(i, 16, 2.2)}<span>${esc(t)}</span></p>`).join('') || '<p><span>Pilih dulu tiap sisanya.</span></p>'}</div>`)
    + btn('Simpan', 'p', { act: 'p9TpSave' }) + `<p class="cap">Kalau 3 hari nggak dibuka, semua sisa otomatis balik ke jatah. Pilihannya masih bisa diubah sampai 7 hari setelah ${gjWord()}.</p>`, 'p9-tpsum');
  return hd + `<div class="g12">${hero}</div><div class="p9-2c r"><div style="display:grid;gap:20px;align-content:start;min-width:0">${list}</div><div class="p9-stk" style="display:grid;gap:20px;align-content:start;min-width:0">${sum}${overC}</div></div>`;
};
// balikin efek pilihan sebelumnya (pas diubah)
function p9TpUndo(rec) {
  (rec.rows || []).forEach((r) => {
    if (r.pick === 'bawa') r.cats.forEach((c) => { S.bawa[c.cat] = Math.max(0, (S.bawa[c.cat] || 0) - c.a); if (!S.bawa[c.cat]) delete S.bawa[c.cat]; });
    if (r.pick === 'target' && r.tx) removeTx(r.tx);
  });
}
ACT.p9TpSave = () => {
  const I = p9TpInfo(); if (!I.edit) return 'render';
  const G = p9TpRows(I).groups, lines = p9TpSummary(G, I);
  if (I.rec) p9TpUndo(I.rec);
  S.bawa = S.bawa || {}; S.periode = S.periode || { aturan: {}, done: {} }; S.periode.aturan = S.periode.aturan || {}; S.periode.tgt = S.periode.tgt || {}; S.periode.done = S.periode.done || {};
  const rows = G.map((g) => {
    const { pick, t } = p9TpPick(g, I), r = { key: g.key, name: g.name, a: g.a, pick, cats: g.cats };
    if (pick === 'bawa') g.cats.forEach((c) => { S.bawa[c.cat] = (S.bawa[c.cat] || 0) + c.a; });
    if (pick === 'target' && t) {
      const w = p9bank(), x = addTx({ k: 'out', a: g.a, cat: 'save', w: w.id, n: `Sisa budget ${g.name} ke ${t.name}`, target: t.id });
      t.saved += g.a; t.deps = t.deps || []; t.deps.unshift({ t: x.t, a: g.a, w: w.id, tx: x.id, note: 'Sisa budget' }); r.t = t.id; r.tx = x.id;
    }
    if (!g.small) { if (val('tp.i.' + g.key, !!S.periode.aturan[g.key])) { S.periode.aturan[g.key] = pick; if (t && pick === 'target') S.periode.tgt[g.key] = t.id; } else { delete S.periode.aturan[g.key]; } }
    return r;
  });
  S.periode.done[I.key] = { at: iso(new Date()), total: G.reduce((s, g) => s + g.a, 0), rows, lines };
  save(); UI = {};
  toast(lines[0] ? lines[0][1] : 'Periode ditutup', null, 'calendar-check');
  return 'render';
};
ACT.p9TpOk = () => { const I = p9TpInfo(); S.periode = S.periode || { aturan: {}, done: {} }; S.periode.done = S.periode.done || {}; S.periode.done[I.key] = { at: iso(new Date()), total: 0, rows: [], lines: [] }; save(); go('budget'); toast('Oke, periode kemarin udah ditutup', null, 'calendar-check'); };
