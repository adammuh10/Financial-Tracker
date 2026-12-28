/* Gaboncosplis: Akun (Situasi kamu, Privasi & data, Hapus akun), Pro, Impor & ekspor, Langganan bocor, Kalender musiman, Mode berdua, Menu HP */
'use strict';

// ---------- bantuan bersama ----------
// sisa hari masa coba Pro (kalau belum ada tanggalnya, anggap lagi di tengah masa coba)
function trialLeft() { const e = S.user.trialEnd; return e ? Math.max(0, diffD(e, today())) : 5; }
// isian bawaan buat pengaturan yang dipakai halaman-halaman ini
// nama perangkat dari browser: "Chrome di Android", "Safari di iPhone", dst
function devName() {
  const u = navigator.userAgent;
  const b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Browser';
  const o = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac OS X/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : '';
  return o ? `${b} di ${o}` : b;
}
function p5init() {
  if (!S.notif) S.notif = { tagihan: true, nyatet: true, jam: '20.00', musim: true, email: true };
  if (!S.consent) S.consent = { promo: false, analitik: true };
  if (!S.security) S.security = { passkey: false };
  if (!S.devices && isDemo()) S.devices = [{ id: 'd1', n: 'Browser ini', i: 'monitor-smartphone', sub: 'Lagi dipakai sekarang', me: true }, { id: 'd2', n: 'Safari di iPhone', i: 'smartphone', sub: 'Terakhir aktif kemarin' }, { id: 'd3', n: 'Chrome di laptop kantor', i: 'laptop', sub: 'Terakhir aktif 12 hari lalu' }]; // data contoh: perangkat contoh
  if (!S.devices) S.devices = [{ id: 'd1', n: devName(), i: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'smartphone' : 'monitor-smartphone', sub: 'Lagi dipakai sekarang', me: true }];
  if (!S.musim) S.musim = {};
  if (!S.imports) S.imports = [];
  if (!S.subsOff) S.subsOff = [];
  if (!S.catOff) S.catOff = [];
  if (!S.duo) S.duo = { status: 'none', email: '', name: '', share: { dompet: true, budget: true, target: true }, wallets: [], targets: [] };
  if (!S.user.extra) S.user.extra = prof().inc === 'campur' ? [{ id: uid(), n: 'Proyek sampingan', a: 0 }] : [];
}
const dmy5 = (d) => { d = new Date(d); return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };
const chev5 = () => ic('chevron-right', 18, 2, ' style="color:var(--ink-3);flex:none"');
// kartu biru gamager dengan ornamen
function p5blue(inner, o = {}) {
  const ornH = o.orn ?? (orn.dots('right:0;top:0', 230, 190) + orn.rings('right:-60px;top:-56px', 190) + orn.spark('right:74px;top:22px', 12, BLUSH) + orn.spark('right:30px;top:86px', 9, CREAM, .8));
  return `<div class="p5-blue ${o.cls || ''}" style="background:${BLUE_CARD}${o.style ? ';' + o.style : ''}">${ornH}<div class="p5-blue-in">${inner}</div></div>`;
}
const p5glass = (inner, st = '') => `<div class="p5-glass" style="${GLASS};${st}">${inner}</div>`;
// baris pengaturan: ikon, judul, keterangan, kontrol di kanan
function row5(i, c, t, sub, right = '', href) {
  const tag = href ? `a href="${href}"` : 'div';
  return `<${tag} class="li p5-row">${stile(i, c, 34)}<div class="m"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${right}</${href ? 'a' : 'div'}>`;
}
// baris yang kontrolnya di bawah judul (biar tetap muat di HP)
function rowB5(i, c, t, sub, below, right = '') {
  return `<div class="li p5-row p5-rowb">${stile(i, c, 34)}<div class="m"><div class="between" style="gap:10px;align-items:center"><div style="display:grid;gap:1px;min-width:0"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${right}</div>${below ? `<div class="p5-below">${below}</div>` : ''}</div></div>`;
}
const grp5 = (t, inner, right = '', pad) => `<div class="stack" style="gap:8px"><div class="between" style="padding-right:4px"><p class="sec-t">${t}</p>${right}</div><div class="card p5-grp${pad ? ' pad' : ''}">${inner}</div></div>`;
// isian yang langsung kesimpen pas selesai diketik (event change)
function in5(key, cur, act, o = {}) {
  if (UI[key] == null) UI[key] = String(cur ?? '');
  return `<label class="inp p5-inp"><input class="fi" data-in="${key}" data-act="${act}" data-enter="p5blur"${o.f ? ` data-f="${o.f}"` : ''} value="${esc(val(key))}" placeholder="${esc(o.ph || '')}" aria-label="${esc(o.label || '')}" autocomplete="off"${o.type ? ` type="${o.type}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}></label>`;
}
function mon5(key, cur, act, o = {}) {
  if (UI[key] == null || o.force) UI[key] = cur ? String(cur) : '';
  return `<label class="inp p5-inp p5-money"><span style="color:var(--ink-3)">Rp</span><input class="fi num" inputmode="numeric" autocomplete="off" data-in="${key}" data-money="1" data-act="${act}" data-enter="${o.enter || 'p5blur'}"${o.f ? ` data-f="${o.f}"` : ''}${o.id ? ` data-id="${o.id}"` : ''} value="${esc(fmtIn(numIn(val(key))))}" placeholder="${esc(o.ph || '0')}" aria-label="${esc(o.label || 'Nominal')}"></label>`;
}
ACT.p5blur = (el) => { el.blur(); };
// render ulang setelah fokus pindah, terus balikin fokus ke isian yang lagi dipegang
function p5later() {
  setTimeout(() => {
    const a = document.activeElement, k = a && a.dataset ? a.dataset.in : null;
    rerender();
    if (k) { const i = document.querySelector(`[data-in="${k}"]`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* bukan teks */ } } }
  }, 0);
}
async function p5copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg, null, 'clipboard-check'); }
  catch (e) { toast('Browser nggak ngizinin nyalin otomatis. Coba buka langsung di browser', null, 'circle-alert'); }
}
const p5q = (v) => { v = String(v ?? ''); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function p5csvOut(list) {
  const rows = [['Tanggal', 'Jam', 'Jenis', 'Kategori', 'Catatan', 'Dompet', 'Ke dompet', 'Nominal']]
    .concat(list.map((x) => [ymd(x.t), hm(x.t), { out: 'Keluar', in: 'Masuk', move: 'Pindah' }[x.k], CAT[x.cat]?.[0] || '', x.n, W(x.w)?.name || '', W(x.to)?.name || '', x.a]));
  return rows.map((r) => r.map(p5q).join(',')).join('\n');
}
function p5json() {
  const { tx, wallets, bills, targets, assets, budget, profile, user } = S;
  return JSON.stringify({ dibuat: new Date().toISOString(), akun: { nama: user.name, email: user.email, gajian: user.payday, paket: user.plan }, situasi: profile, dompet: wallets, transaksi: tx, kewajiban: bills, target: targets, aset: assets, budget }, null, 2);
}
// file unduhan beneran (Blob), nama file ada tanggalnya
const unduh = (name, text) => unduhFile(name, name.endsWith('.csv') ? '\ufeff' + text : text); // BOM biar Excel kebaca UTF-8
const fileTgl = () => iso(today()).slice(0, 10);
ACT.p5dl = async (el) => {
  p5init();
  const csv = el.dataset.f === 'csv';
  const r = await unduh(csv ? `gaboncosplis-transaksi-${fileTgl()}.csv` : `gaboncosplis-data-${fileTgl()}.json`, csv ? p5csvOut(S.tx) : p5json());
  if (r === 'na') unduhNa();
  else if (r === 'ok') toast(csv ? `${nf.format(S.tx.length)} transaksi diunduh sebagai CSV` : 'Semua data diunduh sebagai JSON', null, 'download');
};

// ---------- profil (jawaban onboarding) ----------
const P5_INC = { tetap: ['Gaji tetap', 'Masuk tiap bulan, nominalnya kurang lebih sama', 'banknote', '#2B8A3E'], nggak: ['Nggak tentu', 'Freelance, proyekan, komisi', 'briefcase', '#0F8BA0'], campur: ['Campur', 'Gaji tetap plus sampingan', 'layers', '#6741D9'] };
const P5_PUSING = { paylater: ['Paylater & cicilan', 'credit-card', '#6741D9'], ortu: ['Kiriman ke ortu', 'hand-heart', '#C2255C'], tagihan: ['Tagihan rumah', 'receipt', '#E8590C'], nabung: ['Susah nabung', 'piggy-bank', '#D9447E'] };
function tangText(p) { const a = p.anak || 0; const b = p.tang === 'pasangan' ? 'Ada pasangan' : 'Sendiri'; return a ? `${b}, ${a >= 3 ? '3 anak atau lebih' : a + ' anak'}` : b; }
function p5catOn(c) { if (S.catOff.includes(c)) return false; if (c === 'anak') return (prof().anak || 0) > 0 || (S.catOn || []).includes('anak'); return true; }

// ---------- Akun ----------
PAGES.akun = () => {
  p5init();
  const u = S.user, pf = prof(), J = jatah(), plan = u.plan;
  const days = Math.max(1, diffD(today(), u.since || today()) + 1);
  const safe = dailySeries(Math.min(days, 30)).filter((x) => x.v <= J.daily).length;
  const gst = (v, l) => `<div class="p5-gstat" style="${GLASS}"><b class="num">${v}</b><span>${l}</span></div>`;
  const strip = plan === 'pro' ? '' : `<a href="#pro" class="p5-strip">${ic('sparkles', 16, 2)}<span style="flex:1">${plan === 'trial' ? `Masa coba Pro sisa ${trialLeft()} hari. Liat pilihan paket` : plan === 'habis' ? 'Masa coba habis. Datamu aman, lanjut Pro kapan aja' : 'Coba Pro 7 hari, tanpa kartu'}</span>${ic('chevron-right', 16, 2.4)}</a>`;
  const hero = p5blue(`<div class="row" style="gap:14px"><span class="p5-av" style="width:64px;height:64px;font-size:28px">${esc(u.name[0] || '?')}</span><div style="flex:1;min-width:0"><p class="p5-name">${esc(u.name)}</p>${u.email ? `<p class="p5-mute">${esc(u.email)}</p>` : ''}<span class="p5-chip" style="${GLASS}">${ic(isPro() ? 'sparkles' : 'leaf', 13, 2.2)}${planName()}${plan === 'trial' ? `, sisa ${trialLeft()} hari` : ''}</span></div></div>`
    + `<div class="p5-g3">${gst(days, 'hari nyatet')}${gst(safe, 'hari aman')}${gst(S.targets.length, 'target jalan')}</div>${strip}`,
  { orn: orn.dots('right:0;top:0', 230, 190) + orn.rings('right:-60px;top:-56px', 190) + orn.coin('right:20px;top:20px', 40, 16) + orn.spark('right:74px;top:64px', 12, BLUSH) + orn.spark('left:150px;top:14px', 10, CREAM, .8) });

  // situasi kamu
  const I = P5_INC[pf.inc] || P5_INC.tetap, Pz = P5_PUSING[pf.pusing] || P5_PUSING.nabung;
  const sit = card(ct('Situasi kamu', more('Ubah', '#situasi'))
    + `<div class="p5-sit">${[[I[2], I[3], 'Pemasukan', I[0]], [pf.tang === 'pasangan' || pf.anak ? 'users' : 'user-round', '#C2255C', 'Tanggungan', tangText(pf)], [Pz[1], Pz[2], 'Paling bikin pusing', Pz[0]]]
      .map(([i, c, l, v]) => `<a href="#situasi" class="p5-sit-i">${stile(i, c, 32)}<div style="min-width:0"><span class="cap">${l}</span><b>${v}</b></div></a>`).join('')}</div>`
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:1px"')}<span>Dari jawabanmu, nggak ditebak dari transaksi.</span></p>`);

  // mode berdua
  const D = S.duo;
  const duo = `<a href="#berdua" class="card p5-duo"><span class="p5-pair"><span class="p5-av" style="width:40px;height:40px;font-size:16px">${esc(u.name[0] || '?')}</span><span class="p5-av b" style="width:40px;height:40px;font-size:16px">${D.status === 'on' ? esc(D.name[0] || '?') : ic('plus', 18, 2.4)}</span></span>`
    + `<div style="flex:1;min-width:0"><div class="row" style="gap:8px"><b style="font-size:17px">Mode berdua</b>${proBadge()}</div><p class="cap">${D.status === 'on' ? `Aktif sama ${esc(D.name)}. Dompet pribadi tetap privat.` : D.status === 'pending' ? `Nunggu ${esc(D.email || 'pasanganmu')} nerima undangan` : 'Budgeting bareng pasangan. Dompet pribadi tetap privat.'}</p></div>${chev5()}</a>`;

  // paket
  const pk = plan === 'trial' ? `Sisa ${trialLeft()} hari. Kalau nggak lanjut, balik ke Gratis` : plan === 'pro' ? `Aktif sampai ${dmy5(u.proUntil || addM(today(), 12))}` : plan === 'habis' ? 'Yang lewat batas Gratis jadi baca-saja' : 'Sampai 5 dompet, 5 kewajiban, 1 target';
  const paket = grp5('Paket', row5(isPro() ? 'sparkles' : 'leaf', isPro() ? 'var(--brand-text)' : '#2B8A3E', planName(), pk, chev5(), '#pro'));

  // sesi: keluar dari akun; kalau lagi liat data contoh, bisa ganti contoh atau balik ke akun sendiri
  const who = S.persona || 'raka';
  const PS = [['raka', 'Raka', 'Lajang, paylater'], ['dinda', 'Dinda', 'Nanggung ortu'], ['sekar', 'Sekar', 'Freelance'], ['fajar', 'Fajar', 'Nikah, 1 anak']];
  const sesi = isDemo()
    ? `<section class="card p5-proto"><div class="between" style="flex-wrap:wrap;gap:6px"><b class="row" style="gap:8px;font-size:16px">${ic('flask-conical', 18, 2)}Lagi liat data contoh</b><span class="badge n">Nggak kesimpen ke akun</span></div>`
      + `<p class="lbl" style="margin:0">Ganti contoh</p><div class="p5-pers">${PS.map(([k, n, s]) => `<button type="button" class="p5-per${who === k ? ' on' : ''}" data-act="p5persona" data-who="${k}" aria-pressed="${who === k}"><span class="p5-av" style="width:32px;height:32px;font-size:14px;box-shadow:none">${n[0]}</span><span style="display:grid;text-align:left;min-width:0"><b>${n}</b><span class="cap">${s}</span></span></button>`).join('')}</div>`
      + `<p class="lbl" style="margin:0">Coba paket</p><div class="p5-seg4">${[['gratis', 'Gratis'], ['trial', 'Coba Pro'], ['pro', 'Pro'], ['habis', 'Masa coba habis']].map(([v, t]) => `<button type="button" aria-pressed="${plan === v}" data-act="p5plan" data-v="${v}">${t}</button>`).join('')}</div>`
      + `<div class="between" style="gap:10px;border-top:1px solid var(--separator);padding-top:12px"><div style="min-width:0"><b>${SESI.back ? 'Balik ke akunku' : 'Bikin akun sendiri'}</b><p class="cap">${SESI.back ? 'Data contoh dibuang, catatanmu sendiri nggak kesentuh.' : 'Mulai dari nol, cuma semenit.'}</p></div>${btn(SESI.back ? 'Balik' : 'Daftar', 's sm', { act: 'demoUdah' })}</div></section>`
    : grp5('Sesi', lst(row5('log-out', '#6B7280', 'Keluar', 'Datamu tetap aman. Masuk lagi pakai email sama kata sandi', btn('Keluar', 's sm', { act: 'keluar' }))));

  // kanan: pengaturan
  const profil = grp5('Profil', `<div class="p5-form">${fld('Nama panggilan', in5('ak.name', u.name, 'p5prof', { f: 'name', label: 'Nama panggilan', ph: 'misal: Raka', max: 20 }))}${fld('Email', in5('ak.email', u.email || '', 'p5prof', { f: 'email', label: 'Email', ph: 'nama@email.com', type: 'email' }))}</div><p class="cap">Perubahan langsung kesimpen. Email dipakai buat masuk sama nerima bukti penting.</p>`, '', true);
  const paySel = `<label class="pill fpill">${u.payday}${ic('chevron-down', 14, 2.2)}${selectBox('payday', Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1)]), u.payday, 'Tanggal gajian', 'payday')}</label>`;
  const incRows = isVar()
    ? row5('calendar-range', '#0F8BA0', 'Periode bulan kalender', 'Tanggal 1 sampai akhir bulan. Jatah dihitung dari uang yang udah masuk', '')
      + rowB5('trending-down', '#E8590C', 'Bulan sepi, kira-kira', 'Jadi patokan aman', mon5('ak.low', u.low, 'p5money', { f: 'low', label: 'Pemasukan bulan sepi', force: 1 }))
      + rowB5('trending-up', '#2B8A3E', 'Bulan ramai, kira-kira', 'Buat ngitung saran nyisihin pas lagi rame', mon5('ak.high', u.high, 'p5money', { f: 'high', label: 'Pemasukan bulan ramai', force: 1 }))
    : row5('calendar-heart', '#2B8A3E', 'Gajian tiap tanggal', 'Jatahmu dihitung dari gajian ke gajian', paySel)
      + rowB5('banknote', '#2F855A', 'Gaji sebulan', 'Yang masuk ke rekening, setelah potongan', mon5('ak.inc', u.income, 'p5money', { f: 'income', label: 'Gaji sebulan', force: 1 }));
  const extra = u.extra.map((x) => row5('briefcase', '#6741D9', esc(x.n), x.a ? `Kira-kira ${rp(x.a)} sebulan` : 'Nggak tentu, dicatat pas masuk', `<button type="button" class="x" data-act="p5xDel" data-id="${x.id}" aria-label="Hapus ${esc(x.n)}">${ic('x', 16, 2.2)}</button>`)).join('');
  const addX = `<div class="p5-addx">${in5('ak.xn', '', 'p5nop', { label: 'Nama pemasukan lain', ph: 'Pemasukan lain, misal jualan', max: 30 })}${mon5('ak.xa', 0, 'p5nop', { label: 'Kira-kira sebulan', ph: 'Sebulan' })}${btn('Tambah', 's sm', { act: 'p5xAdd', icon: 'plus', is: 16 })}</div>`;
  const gajian = grp5('Gajian & pemasukan rutin', lst(incRows + extra) + `<div style="padding:4px 0 14px;display:grid;gap:8px">${addX}<p class="cap">Pemasukan lebih dari satu sumber tetap gratis.</p></div>`);

  const nOn = OUT_CATS.filter(p5catOn).length;
  const offer = !p5catOn('anak') && S.tx.some((x) => x.cat === 'anak') ? `<div class="p5-note">${tile('anak', 32)}<div style="flex:1;min-width:0;display:grid"><b>Ada catatan buat anak</b><p class="cap">Aktifin kategori Anak?</p>${btn('Aktifin', 's sm', { act: 'p5cat', data: { c: 'anak' }, style: 'margin-top:8px;justify-self:end' })}</div></div>` : '';
  const cats = grp5('Kategori yang dipantau', `<div class="p5-cats">${OUT_CATS.map((c) => { const on = p5catOn(c); return `<button type="button" class="p5-cat${on ? ' on' : ''}" data-act="p5cat" data-c="${c}" aria-pressed="${on}" style="--c:${CAT[c][2]}">${tile(c, 24)}<span>${CAT[c][0]}</span></button>`; }).join('')}</div>${offer}<p class="cap">Yang dimatiin nggak muncul di Catat sama Budget. Catatan lamanya tetap aman.</p>`, `<span class="cap">${nOn} dari ${OUT_CATS.length} dipantau</span>`, true);

  const N = S.notif;
  const jamSel = `<label class="pill fpill">${N.jam}${ic('chevron-down', 14, 2.2)}${selectBox('nj', ['19.00', '20.00', '21.00', '22.00'].map((j) => [j, j]), N.jam, 'Jam pengingat nyatet', 'p5jam')}</label>`;
  const peng = grp5('Pengingat', lst(row5('calendar-clock', '#6741D9', 'Tagihan & cicilan', 'H-3 sama pas hari jatuh tempo', sw(N.tagihan, 'p5notif', 'Pengingat tagihan dan cicilan', { k: 'tagihan' }))
    + rowB5('pencil-line', '#257de0', 'Belum nyatet hari ini', 'Kalau sampai jam segini belum ada catatan', `<span class="row" style="gap:8px"><span class="cap">Jam</span>${jamSel}</span>`, sw(N.nyatet, 'p5notif', 'Pengingat belum nyatet', { k: 'nyatet' }))
    + row5('calendar-heart', '#E8590C', 'Musim pengeluaran', `2 bulan sebelum Lebaran, kondangan, akhir tahun. <a class="brand" href="#musim" style="font-weight:600">Atur</a>`, sw(N.musim, 'p5notif', 'Pengingat musiman', { k: 'musim' }))
    + row5('mail', '#0F8BA0', 'Kirim juga lewat email', u.email ? esc(u.email) : 'Isi email dulu di Profil', sw(N.email, 'p5notif', 'Pengingat lewat email', { k: 'email' })))
    + `<div class="p5-note" style="margin:2px 0 14px">${itile('smartphone', '#257de0', 32)}<div style="flex:1;min-width:0;display:grid"><b>Pakai iPhone?</b><p class="cap">Notifikasi muncul kalau udah dipasang ke Layar Utama lewat Safari.</p>${btn('Nyalain notifikasi', 's sm', { act: 'p5push', icon: 'bell-ring', is: 16, style: 'margin-top:8px;justify-self:end' })}</div></div>`);

  const theme = `<div class="gb-seg p5-theme" role="group" aria-label="Tampilan">${[['light', 'Terang'], ['dark', 'Gelap'], ['auto', 'Ikut HP']].map(([v, t]) => `<button type="button" aria-pressed="${S.theme === v}" data-act="theme" data-v="${v}">${t}</button>`).join('')}</div>`;
  const jamOn = pf.jam !== false;
  const jamBelow = jamOn ? `<div class="row" style="gap:10px;flex-wrap:wrap"><label class="inp p5-inp" style="width:110px"><input class="fi num" inputmode="numeric" data-in="ak.jb" data-act="p5jamBulan" data-enter="p5blur" value="${esc(val('ak.jb', String(pf.jamBulan || 173)))}" aria-label="Jam kerja sebulan" maxlength="3"></label><span class="cap">jam kerja sebulan</span></div>`
    + `<p class="cap" style="margin-top:8px">Contoh: kopi Rp25.000 <b style="color:var(--ink)">${jamKerja(25000) || 'belum kebaca, isi pemasukan dulu'}</b>. 173 jam = 40 jam seminggu.</p>` : '';
  // warna utama (DS: radio group, bulatan warna + nama + satu baris deskripsi, nama selalu ditulis)
  const pal = `<p class="cap p5-palsub">Ganti kapan aja. Angka dan isi kamu nggak berubah.</p><div class="p5-pal" role="radiogroup" aria-label="Warna utama">${Object.entries(PALS).map(([k, [t, c, d]]) => { const on = (S.pal || 'biru') === k; return `<button type="button" role="radio" aria-checked="${on}" aria-describedby="pal-d-${k}" class="p5-sw${on ? ' on' : ''}" data-act="palet" data-v="${k}"><i class="p5-dot" style="--sw:${c}" aria-hidden="true"></i><span class="p5-swt"><b>${t}</b><small id="pal-d-${k}">${d}</small></span><span class="p5-swc" aria-hidden="true">${on ? ic('check', 18, 2.6) : ''}</span></button>`; }).join('')}</div>`;
  const tampil = grp5('Tampilan & hitungan', lst(rowB5('sun-moon', '#6B7280', 'Tampilan', 'Terang, gelap, atau ngikutin HP', theme)
    + rowB5('palette', 'var(--brand)', 'Warna utama', 'Tombol, kartu utama, grafik, ilustrasi, sama latar ikut warna ini', pal)
    + rowB5('clock', '#B45309', 'Setara jam kerja', 'Nominal ditampilin juga dalam jam kerja', jamBelow, sw(jamOn, 'p5jamOn', 'Setara jam kerja'))));

  const kunci = grp5('Keamanan', lst(row5('fingerprint', 'var(--brand)', 'Masuk pakai passkey', S.security.passkey ? 'Nyala di perangkat ini. Nggak perlu password' : 'Sidik jari, wajah, atau PIN HP, tanpa password', sw(S.security.passkey, 'p5passkey', 'Masuk pakai passkey'))
    + row5('monitor-smartphone', '#4B5563', 'Perangkat yang login', `${S.devices.length} perangkat`, chev5(), '#privasi-data')));
  const priv = grp5('Privasi & data', lst(row5('download', '#0F8BA0', 'Unduh semua data', 'JSON atau CSV, kapan aja', chev5(), '#privasi-data')
    + (typeof p12akunRows === 'function' ? p12akunRows() : '') // pindahan + backup Drive (pages12.js)
    + row5('shield-check', '#2B8A3E', 'Persetujuan', `Email promo ${S.consent.promo ? 'nyala' : 'mati'}, analitik ${S.consent.analitik ? 'nyala' : 'mati'}`, chev5(), '#privasi-data')
    + row5('scroll-text', '#6B7280', 'Kebijakan privasi', 'Data apa aja yang disimpen, buat apa', chev5(), '#privasi')
    + row5('trash-2', '#C0352B', 'Hapus akun', 'Ditawarin simpen data dulu sebelum dihapus', chev5(), '#hapus-akun')));

  const o5 = (n, h) => `<div class="p5-o" style="--o:${n}">${h}</div>`; // urutan di HP
  return head('Akun', 'Pengaturan sama data kamu')
    // "Gajian" di kolom kiri (nyambung sama Situasi kamu) biar dua kolom laptop seimbang; urutan HP tetap dari --o
    // Pasang di HP (pages7.js) abis Mode berdua; Keamanan pindah ke kanan biar dua kolom tetap seimbang
    + `<div class="g12 p5-akun"><div class="c5 p5-col">${o5(1, hero)}${o5(2, sit)}${o5(4, gajian)}${o5(8, duo)}${typeof pwaAkun === 'function' ? o5(9, pwaAkun()) : ''}${o5(10, paket)}${o5(12, priv)}${o5(13, sesi)}</div>`
    + `<div class="c7 p5-col">${o5(3, profil)}${o5(5, peng)}${o5(6, tampil)}${o5(7, cats)}${o5(11, kunci)}${typeof p12akunTanya === 'function' ? o5(11, p12akunTanya()) : ''}</div></div>`;
};
ACT.theme = (el) => { if (S.theme === el.dataset.v) return; palAnim(); S.theme = el.dataset.v; save(); return 'render'; };
// ganti palet: warna crossfade 240ms (DS gerak: Ganti palet), tanpa reload
const palAnim = () => { const h = document.documentElement; h.classList.add('gb-pal-anim'); clearTimeout(palAnim.t); palAnim.t = setTimeout(() => h.classList.remove('gb-pal-anim'), 320); };
ACT.palet = (el) => { const lama = S.pal || 'biru'; if (el.dataset.v === lama) return; palAnim(); S.pal = el.dataset.v; save(); toast(`Warna utama diganti ke ${PALS[S.pal][0]}.`, () => { palAnim(); S.pal = lama; }, 'palette'); return 'render'; };
ACT.payday = (el) => { S.user.payday = +el.value; save(); toast(`Gajian diubah ke tanggal ${el.value}. Jatahmu dihitung ulang`); return 'render'; };
ACT.p5nop = () => {};
ACT.p5prof = (el) => {
  const f = el.dataset.f, v = el.value.trim();
  if (f === 'name') { if (!v) { toast('Namanya jangan kosong ya', null, 'circle-alert'); return; } if (v === S.user.name) return; S.user.name = v; }
  if (f === 'email') {
    if (v === (S.user.email || '')) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast(v ? 'Format emailnya kayak belum pas' : 'Emailnya dipakai buat masuk, jangan dikosongin ya', null, 'circle-alert'); return; }
    if (!akunGanti('email', v)) { toast('Email itu udah dipakai akun lain di browser ini', null, 'circle-alert'); return; }
    S.user.email = normEmail(v);
  }
  if (f === 'name') akunGanti('name', v);
  save(); toast(f === 'name' ? 'Nama kesimpen' : 'Email kesimpen'); p5later();
};
ACT.p5money = (el) => {
  const f = el.dataset.f, n = numIn(el.value); if (S.user[f] === n) return;
  S.user[f] = n; save(); toast({ income: 'Gaji sebulan kesimpen', low: 'Pemasukan bulan sepi kesimpen', high: 'Pemasukan bulan ramai kesimpen' }[f] || 'Kesimpen'); p5later();
};
ACT.p5xAdd = () => {
  const n = String(val('ak.xn', '')).trim(); if (!n) { toast('Isi nama pemasukannya dulu', null, 'circle-alert'); return; }
  S.user.extra.push({ id: uid(), n, a: numIn(val('ak.xa')) }); delete UI['ak.xn']; delete UI['ak.xa']; save(); toast(`${esc(n)} ditambah ke pemasukan rutin`); return 'render';
};
ACT.p5xDel = (el) => { const i = S.user.extra.findIndex((x) => x.id === el.dataset.id); if (i < 0) return; const [x] = S.user.extra.splice(i, 1); save(); toast(`${esc(x.n)} dihapus`, () => S.user.extra.splice(i, 0, x)); return 'render'; };
ACT.p5cat = (el) => {
  const c = el.dataset.c, on = p5catOn(c);
  if (on) { S.catOff.push(c); S.catOn = (S.catOn || []).filter((x) => x !== c); }
  else { S.catOff = S.catOff.filter((x) => x !== c); if (c === 'anak') S.catOn = [...(S.catOn || []), 'anak']; }
  save(); toast(`Kategori ${CAT[c][0]} ${on ? 'dimatiin' : 'dipantau lagi'}`); return 'render';
};
ACT.p5notif = (el) => { S.notif[el.dataset.k] = el.checked; save(); toast(el.checked ? 'Pengingat dinyalain' : 'Pengingat dimatiin', null, 'bell'); };
ACT.p5jam = (el) => { S.notif.jam = el.value; save(); toast(`Diingetin jam ${el.value} kalau belum nyatet`, null, 'bell'); return 'render'; };
ACT.p5push = async () => {
  if (diClaude()) { toast('Notifikasi belum bisa di sini. Buka websitenya langsung ya', null, 'circle-alert'); return; }
  if (!('Notification' in window)) { toast('Browser ini belum bisa nampilin notifikasi', null, 'circle-alert'); return; }
  const r = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (r !== 'granted') { toast('Izin notifikasinya ditolak. Bisa dinyalain lagi dari pengaturan browser', null, 'bell-off'); return; }
  try { new Notification('Gaboncosplis', { body: 'Notifikasi nyala. Pengingat muncul di sini selama Gaboncosplis kebuka.', icon: 'logo.svg' }); } catch (e) { /* HP: cuma lewat service worker */ }
  toast('Notifikasi nyala di browser ini', null, 'bell');
};
ACT.p5jamOn = (el) => { S.profile.jam = el.checked; save(); toast(el.checked ? 'Setara jam kerja dinyalain' : 'Setara jam kerja dimatiin', null, 'clock'); return 'render'; };
ACT.p5jamBulan = (el) => { const n = Math.min(320, Math.max(20, parseInt(el.value, 10) || 173)); S.profile.jamBulan = n; UI['ak.jb'] = String(n); save(); toast(`Dihitung ${n} jam kerja sebulan`, null, 'clock'); p5later(); };
ACT.p5passkey = (el) => {
  if (isDemo()) { S.security.passkey = el.checked; save(); return 'render'; }
  el.checked = false; toast('Passkey nyusul pas akun online. Sekarang masuk pakai email sama kata sandi', null, 'fingerprint'); return 'render';
};
ACT.p5persona = (el) => {
  const old = JSON.stringify(S), th = S.theme, pl = S.pal, plan = S.user.plan, te = S.user.trialEnd, who = el.dataset.who;
  resetAll(false, who); S.theme = th; S.pal = pl; S.user.plan = plan; if (te) S.user.trialEnd = te; save();
  toast(`Data contoh ${PERSONA[who].name} kepasang`, () => { S = JSON.parse(old); }); return 'render';
};
ACT.p5plan = (el) => {
  const v = el.dataset.v; S.user.plan = v;
  if (v === 'trial') S.user.trialEnd = iso(addD(today(), 5));
  if (v === 'pro' && !S.user.proUntil) { S.user.proUntil = iso(addM(today(), 12)); S.user.cycle = 'y'; }
  save(); toast(`Simulasi paket: ${planName()}`, null, 'sparkles'); return 'render';
};
ACT.keluar = () => { const th = S.theme, pl = S.pal; closeCatat(); akunKeluar(); load(); S.theme = th; S.pal = pl; save(); TOAST = null; go('landing'); toast('Kamu udah keluar. Sampai ketemu lagi', null, 'log-out'); };
ACT.demoUdah = () => { const back = demoBalik(); if (back) { go(S.onboarded ? 'beranda' : 'mulai-1'); toast('Balik ke akunmu'); } else { AUTH_TAB = 'daftar'; go('masuk'); } };
ACT.resetSample = () => { const old = JSON.stringify(S); const th = S.theme, pl = S.pal; resetAll(false); S.theme = th; S.pal = pl; save(); toast('Data contoh dipasang lagi', () => { S = JSON.parse(old); }); return 'render'; };
ACT.resetOnb = () => {
  const old = JSON.stringify(S); S.onboarded = false; save();
  if (typeof ONB === 'object' && ONB) { ONB.name = ''; ONB.bills = []; ONB.bal = {}; }
  go('mulai-1'); toast('Mulai dari nol. Data lama masih bisa dibalikin', () => { S = JSON.parse(old); go('beranda'); });
};

// ---------- Situasi kamu ----------
function p5draft() {
  const pf = prof();
  return { inc: val('si.inc', pf.inc || 'tetap'), tang: val('si.tang', pf.tang || 'sendiri'), anak: +val('si.anak', pf.anak || 0), pasKerja: String(val('si.pasKerja', pf.pasKerja ? '1' : '0')) === '1', pusing: val('si.pusing', pf.pusing || 'nabung') };
}
// yang bakal kebaca beda di app, cuma dari jawaban user
function p5effects(d, pf) {
  const ch = (k) => String(d[k]) !== String(k === 'pasKerja' ? !!pf[k] : (pf[k] ?? ''));
  const fam = d.tang === 'pasangan' || d.anak > 0;
  const hero = d.inc === 'nggak' ? 'Aman jajan hari ini, dari uang yang udah masuk' : fam ? 'Aman belanja hari ini buat sekeluarga' : 'Aman jajan hari ini';
  const out = [['house', `Beranda: "${hero}"`, ch('inc') || ((pf.tang === 'pasangan' || pf.anak > 0) !== fam)]];
  if (d.inc === 'nggak') out.push(['calendar-range', 'Periode bulan kalender, bulan sepi jadi patokan aman', ch('inc')]);
  else if (d.inc === 'campur') out.push(['layers', 'Gaji jadi patokan, sampingan dihitung pas udah cair', ch('inc')]);
  else out.push(['calendar-heart', 'Periode dari gajian ke gajian', ch('inc')]);
  if (d.anak > 0) out.push(['baby', 'Kategori Anak aktif, plus saran target dana pendidikan', ch('anak') && !(pf.anak > 0)]);
  else if (pf.anak > 0) out.push(['baby', 'Kategori Anak dimatiin. Catatan lamanya tetap ada', true]);
  if (d.tang === 'pasangan') out.push(['users', d.pasKerja ? 'Budget keluarga ngitung pemasukan kalian berdua' : 'Budget keluarga muncul di Beranda', ch('tang') || ch('pasKerja')]);
  const PZ = { paylater: 'Kewajiban sama tanggal bebas cicilan di atas Beranda', ortu: 'Kiriman ortu dikunci duluan, kartunya di atas Beranda', tagihan: 'Kartu kewajiban bulan ini di atas Beranda', nabung: 'Kartu target sama saran nyisihin di atas Beranda' };
  out.push([P5_PUSING[d.pusing][1], PZ[d.pusing], ch('pusing')]);
  return out;
}
PAGES.situasi = () => {
  p5init();
  const pf = prof(), d = p5draft();
  const opt = (k, v, i, c, t, s) => { const on = String(d[k]) === String(v); return `<button type="button" class="p5-opt${on ? ' on' : ''}" data-act="p5si" data-k="${k}" data-v="${v}" aria-pressed="${on}">${stile(i, c, 38)}<div style="flex:1;min-width:0;text-align:left"><b>${t}</b>${s ? `<p class="cap">${s}</p>` : ''}</div><span class="radio${on ? ' on' : ''}"></span></button>`; };
  const cur = (k) => k === 'pasKerja' ? (d.pasKerja ? '1' : '0') : String(d[k]);
  const pills = (k, list) => `<div class="p5-pills">${list.map(([v, t]) => pill(t, cur(k) === String(v), 'p5si', { k, v })).join('')}</div>`;
  const q = (n, t, s, inner) => card(`<div class="row" style="gap:10px;align-items:flex-start"><span class="p5-num">${n}</span><div style="min-width:0"><h2 class="h3">${t}</h2>${s ? `<p class="cap">${s}</p>` : ''}</div></div>${inner}`);
  const q1 = q(1, 'Pemasukanmu kayak gimana?', 'Nentuin periode sama cara ngitung jatah aman.', `<div class="p5-opts">${Object.entries(P5_INC).map(([k, [t, s, i, c]]) => opt('inc', k, i, c, t, s)).join('')}</div>`);
  const q2 = q(2, 'Siapa aja yang kamu tanggung?', 'Buat ngatur isi Beranda, kategori, sama saran.', `<div class="p5-opts">${opt('tang', 'sendiri', 'user-round', '#0F8BA0', 'Diri sendiri', 'Termasuk kalau masih bantu ortu')}${opt('tang', 'pasangan', 'users', '#C2255C', 'Aku sama pasangan', 'Udah nikah atau tinggal bareng')}</div>`
    + `<p class="lbl" style="margin:4px 4px -2px">Punya anak?</p>${pills('anak', [[0, 'Belum'], [1, '1 anak'], [2, '2 anak'], [3, '3 atau lebih']])}`
    + (d.tang === 'pasangan' ? `<p class="lbl" style="margin:4px 4px -2px">Pasangan punya pemasukan sendiri?</p>${pills('pasKerja', [['1', 'Punya'], ['0', 'Nggak']])}` : '')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('lock', 14, 2.2, ' style="flex:none;margin-top:2px"')}<span>Soal anak, yang disimpen cuma jumlahnya. Nggak perlu nama atau tanggal lahir.</span></p>`);
  const q3 = q(3, 'Yang paling bikin pusing sekarang?', 'Pilih satu. Kartunya bakal naik ke atas Beranda.', `<div class="p5-opts g2x">${Object.entries(P5_PUSING).map(([k, [t, i, c]]) => opt('pusing', k, i, c, t, '')).join('')}</div>`);
  const fx = p5effects(d, pf), nCh = fx.filter((x) => x[2]).length;
  const prev = `<section class="card p5-prev"><div class="between"><h2 class="h3">${nCh ? 'Yang berubah kalau disimpen' : 'Yang kamu liat sekarang'}</h2>${nCh ? badge(`${nCh} berubah`, 'w') : badge('Belum berubah', 'n')}</div>`
    + `<div class="p5-fx">${fx.map(([i, t, c]) => `<div class="p5-fx-i${c ? ' on' : ''}">${itile(i, c ? 'var(--brand-text)' : '#6B7280', 34)}<p>${t}</p>${c ? '<span class="badge pro">Baru</span>' : ''}</div>`).join('')}</div>`
    + `<div class="p5-rule">${ic('shield-check', 18, 2)}<p>Profil cuma dari jawabanmu. Nggak ditebak diam-diam dari transaksi.</p></div>`
    + `<div class="p5-btns">${btn('Simpan situasi', 'p', { act: 'p5siSave', disabled: !nCh })}${btn('Batal', 's', { href: '#akun' })}</div></section>`;
  return head('Situasi kamu', 'Bisa diubah kapan aja, isi aplikasinya ikut nyesuaiin.', '', ['Akun', '#akun'])
    + `<div class="g12"><div class="c7 p5-col">${q1}${q2}${q3}</div><div class="c5 p5-sticky">${prev}</div></div>`;
};
ACT.p5si = (el) => { UI['si.' + el.dataset.k] = el.dataset.v; return 'render'; };
ACT.p5siSave = () => {
  const d = p5draft(), wasVar = isVar(), wasKid = (prof().anak || 0) > 0;
  S.profile = { ...S.profile, ...d }; S.user.variable = d.inc === 'nggak';
  if (S.user.variable && !wasVar) { S.user.paydayOld = S.user.payday; S.user.payday = 1; }
  if (!S.user.variable && wasVar) S.user.payday = S.user.paydayOld || S.user.payday;
  if (d.anak > 0 && !wasKid) S.catOff = (S.catOff || []).filter((c) => c !== 'anak');
  if (d.inc === 'campur' && !(S.user.extra || []).length) S.user.extra = [{ id: uid(), n: 'Proyek sampingan', a: 0 }];
  save(); go('akun'); toast('Situasi kamu kesimpen. Beranda udah nyesuaiin');
};

// ---------- Privasi & data ----------
function p5devices(withAll) {
  const rows = S.devices.map((d) => `<div class="li">${itile(d.i, d.me ? 'var(--brand-text)' : '#6B7280', 40)}<div class="m"><b>${esc(d.n)}</b><span>${esc(d.sub)}</span></div>${d.me ? badge('Perangkat ini', 'ok') : btn('Keluarin', 's sm', { act: 'p5dev', data: { id: d.id } })}</div>`).join('');
  return lst(rows) + (withAll && S.devices.length > 1 ? btn('Keluarin semua perangkat lain', 's sm', { act: 'p5devAll', icon: 'log-out', is: 16, style: 'justify-self:end' }) : '');
}
PAGES.privasiData = () => {
  p5init();
  const C = S.consent;
  const gst = (v, l) => `<div class="p5-gstat" style="${GLASS}"><b class="num">${v}</b><span>${l}</span></div>`;
  const hero = p5blue(`<div class="row" style="gap:12px;align-items:flex-start"><span class="p5-ico" style="${GLASS}">${ic('shield-check', 22, 2)}</span><div style="min-width:0"><p class="p5-h">Datamu, kamu yang pegang</p><p class="p5-mute">Bisa diunduh, persetujuannya bisa ditarik, akunnya bisa dihapus kapan aja.</p></div></div>`
    + `<div class="p5-g4">${gst(nf.format(S.tx.length), 'catatan')}${gst(S.wallets.length, 'dompet')}${gst(S.bills.filter((b) => !b.done).length, 'kewajiban')}${gst(S.targets.length, 'target')}</div>`, { cls: 'c12' });
  const unduh = card(ct('Unduh semua data', badge('Gratis', 'ok')) + '<p class="cap">Semua catatan, dompet, kewajiban, target, aset, budget, sama profil situasimu.</p>'
    + `<div class="p5-dl"><button type="button" class="p5-dlb" data-act="p5dl" data-f="json">${itile('file-json', '#6741D9', 40)}<span><b>JSON</b><span class="cap">Lengkap, buat pindahan</span></span></button><button type="button" class="p5-dlb" data-act="p5dl" data-f="csv">${itile('file-spreadsheet', '#2B8A3E', 40)}<span><b>CSV transaksi</b><span class="cap">Buat Excel atau Google Sheets</span></span></button></div>`
    + '<p class="cap">Langsung jadi file di folder Unduhan.</p>', 'c7');
  const setuju = card(ct('Persetujuan') + lst(
    row5('scroll-text', '#6B7280', 'Syarat & kebijakan privasi', 'Wajib buat punya akun. Buat narik ini, hapus akun', badge('Disetujui', 'ok'))
    + row5('mail', '#C2255C', 'Email promo & info fitur baru', 'Dari awal mati, nyala kalau kamu mau', sw(C.promo, 'p5consent', 'Email promo', { k: 'promo' }))
    + row5('chart-column', '#257de0', 'Analitik anonim', 'Cara aplikasi dipakai, tanpa isi transaksimu', sw(C.analitik, 'p5consent', 'Analitik anonim', { k: 'analitik' })))
    + '<p class="cap">Mau dinyalain lagi juga bisa kapan aja dari sini.</p>', 'c5');
  const dev = card(ct('Perangkat yang login', `<span class="cap">${S.devices.length} perangkat</span>`) + p5devices(true), 'c7');
  const hapus = card(`<div class="row" style="gap:12px;align-items:flex-start">${itile('trash-2', '#C0352B', 40)}<div style="min-width:0"><b style="font-size:17px">Hapus akun</b><p class="cap">Akun sama semua datanya dihapus permanen.</p></div></div>${btn('Hapus akun', 's sm', { href: '#hapus-akun', style: 'justify-self:end;color:var(--critical)' })}`, 'c5');
  const legal = `<div class="c12 p5-legal">${ic('info', 16, 2)}<p>Kalau ada kebocoran data, kami kabarin paling lambat 3x24 jam. ${more('Baca kebijakan privasi', '#privasi')}</p></div>`;
  const f12 = typeof backupCard === 'function' ? backupCard('c12') + pindahCard('c12') : ''; // backup Drive + pindahan (pages12.js)
  return head('Privasi & data', 'Unduh, atur persetujuan, keluarin perangkat, atau hapus akun', '', ['Akun', '#akun']) + `<div class="g12">${hero}${unduh}${setuju}${f12}${dev}${hapus}${legal}</div>`;
};
ACT.p5consent = (el) => { S.consent[el.dataset.k] = el.checked; save(); toast(el.checked ? 'Persetujuan dinyalain' : 'Persetujuan ditarik. Berlaku mulai sekarang', null, 'shield-check'); return 'render'; };
ACT.p5dev = (el) => { const i = S.devices.findIndex((d) => d.id === el.dataset.id); if (i < 0) return; const [d] = S.devices.splice(i, 1); save(); toast(`${esc(d.n)} dikeluarin`, () => S.devices.splice(i, 0, d), 'log-out'); return 'render'; };
ACT.p5devAll = () => { const old = S.devices.slice(); S.devices = S.devices.filter((d) => d.me); save(); toast('Semua perangkat lain dikeluarin', () => { S.devices = old; }, 'log-out'); return 'render'; };

// ---------- Hapus akun ----------
PAGES.hapusAkun = () => {
  p5init();
  if (UI['hp.done']) {
    return `<div class="p5-done">${p5blue(`<span class="p5-ico big" style="${GLASS}">${ic('circle-check', 34, 2)}</span><h1 class="p5-h" style="font-size:28px;line-height:34px">Akunmu udah dihapus</h1><p class="p5-mute">Akun <b style="color:var(--on-brand)">${esc(UI['hp.email'] || 'kamu')}</b> udah kehapus. Makasih udah nyobain Gaboncosplis.</p>`
      + btn('Balik ke halaman utama', 'p', { act: 'p5hapusDone', style: 'background:#fff;color:var(--brand-ink)' }), { cls: 'p5-done-c' })}</div>`;
  }
  const step = (n, t, inner) => card(`<div class="row" style="gap:10px;align-items:flex-start"><span class="p5-num">${n}</span><h2 class="h3" style="padding-top:2px">${t}</h2></div>${inner}`);
  const what = [['receipt-text', '#257de0', `${nf.format(S.tx.length)} catatan transaksi`], ['wallet', '#0B8A80', `${S.wallets.length} dompet sama saldonya`], ['calendar-clock', '#6741D9', `${S.bills.length} kewajiban sama pengingatnya`], ['target', '#D9447E', `${S.targets.length} target sama setorannya`], ['gem', '#00a37a', 'Aset, budget, profil situasi, sama pengaturan']];
  const s1 = step(1, 'Simpen datamu dulu?', `<p class="cap">Kalau akunnya udah dihapus, datanya nggak bisa diambil lagi.</p><div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${btn('Unduh semua data (JSON)', 's sm', { act: 'p5dl', data: { f: 'json' }, icon: 'file-json', is: 16 })}${btn('Unduh transaksi (CSV)', 's sm', { act: 'p5dl', data: { f: 'csv' }, icon: 'file-spreadsheet', is: 16 })}</div>`);
  const s2 = step(2, 'Yang dihapus, dan kapan', `<div class="p5-what">${what.map(([i, c, t]) => `<div class="row" style="gap:10px">${itile(i, c, 32)}<span>${t}</span></div>`).join('')}</div>`
    + `<div class="p5-note">${itile('clock', '#6B7280', 32)}<div style="flex:1;min-width:0;display:grid;gap:6px"><p class="cap" style="color:var(--ink)">Akun langsung ditutup, semua perangkat keluar.</p><p class="cap" style="color:var(--ink)">Data dan cadangannya dihapus paling lambat <b>[JUMLAH HARI]</b> hari.</p><p class="cap" style="color:var(--ink)">Bukti penghapusan dikirim ke <b>${esc(S.user.email || 'email kamu')}</b>.</p>${isPro() ? '<p class="cap">Paket Pro kamu ikut berhenti. [KEBIJAKAN SISA MASA PRO]</p>' : ''}</div></div>`);
  LIVE.hpb = () => { const v = String(val('hp.k', '')).trim(), ok = v === 'HAPUS'; return `${btn('Hapus akun permanen', 'p p5-danger', { act: 'p5hapus', disabled: !ok, icon: 'trash-2', is: 18 })}${v && !ok ? '<p class="cap">Ketik persis HAPUS, huruf besar semua.</p>' : ''}`; };
  const s3 = step(3, 'Ketik HAPUS buat lanjut', `<label class="inp" style="font-size:17px;font-weight:700;letter-spacing:.06em"><input class="fi" data-in="hp.k" value="${esc(val('hp.k', ''))}" placeholder="Ketik di sini" autocomplete="off" autocapitalize="characters" aria-label="Ketik HAPUS buat konfirmasi" maxlength="10"></label><div data-live="hpb" style="display:grid;gap:8px">${LIVE.hpb()}</div>${btn('Nggak jadi', 'g', { href: '#privasi-data', style: 'justify-self:end' })}`);
  const side = card(`<div class="p5-cat-ill">${G(56)}</div><b style="font-size:17px">Mau rehat aja?</b><p class="cap">Kalau cuma mau berhenti sebentar, keluar aja. Datanya tetap aman.</p>${isPro() ? '<p class="cap">Mau berhenti bayar Pro? Nggak usah diperpanjang, akun balik ke Gratis.</p>' : ''}${btn('Balik ke Akun', 's sm', { href: '#akun', style: 'justify-self:end' })}`, 'c5', 'background:linear-gradient(160deg,color-mix(in srgb,var(--blush) 45%,var(--surface)),var(--surface) 70%)');
  return head('Hapus akun', 'Pelan-pelan dulu, ini nggak bisa dibalikin', '', ['Privasi & data', '#privasi-data'])
    + `<div class="g12"><div class="c7 p5-col">${s1}${s2}${s3}</div>${side}</div>`;
};
ACT.p5hapus = () => {
  if (String(val('hp.k', '')).trim() !== 'HAPUS') return;
  UI['hp.email'] = S.user.email || ''; UI['hp.done'] = true;
  akunHapus(); TOAST = null; // tampilan "udah dihapus" tetap kebuka sampai tombolnya dipencet
  return 'render';
};
ACT.p5hapusDone = () => { load(); go('landing'); };

// ---------- Pro ----------
// Gratis vs Pro: cuma yang beda, fitur harian digabung satu baris
const P5_TBL = [
  ['', [['Fitur harian', 1, 1], ['Dompet', 'Sampai 5', 'Tanpa batas'], ['Kewajiban', 'Sampai 5', 'Tanpa batas'], ['Target', '1 target', 'Tanpa batas'], ['Cek keputusan besar', '1x sebulan', 'Tanpa batas'],
    ['Biaya asli paylater', 0, 1], ['Simulasi pelunasan', 0, 1], ['Budget naik-turun', 0, 1], ['Tabungan musiman', 0, 1], ['Tren 12 bulan & PDF', 0, 1], ['Kekayaan bersih', 0, 1], ['Mode berdua', 0, 1]]],
];
function p5cmp() {
  const cell = (v, pro) => v === 1 ? `<span class="p5-ok${pro ? ' p' : ''}" role="img" aria-label="Ada">${ic('check', 14, 3)}</span>` : v === 0 ? `<span class="p5-no" role="img" aria-label="Nggak ada">${ic('minus', 14, 2.4)}</span>` : `<span>${v}</span>`;
  let h = `<div class="p5-cmp" role="table" aria-label="Perbandingan Gratis dan Pro"><div role="row" class="p5-r"><div class="hd" role="columnheader">Fitur</div><div class="hd g" role="columnheader">Gratis</div><div class="hd p" role="columnheader"><span class="row" style="gap:5px">${ic('sparkles', 14, 2.2)}Pro</span></div></div>`;
  for (const [sec, rows] of P5_TBL) {
    if (sec) h += `<div role="row" class="p5-r"><div class="sec" role="rowheader">${sec}</div><div class="sec g" role="cell"></div><div class="sec p" role="cell"></div></div>`;
    for (const [t, g, p, s] of rows) h += `<div role="row" class="p5-r"><div class="f" role="rowheader"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></div><div class="g" role="cell">${cell(g)}</div><div class="p" role="cell">${cell(p, true)}</div></div>`;
  }
  return h + '<div class="ft" aria-hidden="true"></div><div class="ft g" aria-hidden="true"></div><div class="ft p" aria-hidden="true"></div></div>';
}
PAGES.pro = () => {
  p5init();
  const st = S.user.plan, pl = val('pro.p', S.user.cycle || 'y'), price = pl === 'y' ? PRICE.tahun : PRICE.bulan;
  const plan = (k, t, p, s, b = '') => { const on = pl === k; return `<button type="button" class="p5-plan${on ? ' on' : ''}" data-act="setr" data-k="pro.p" data-v="${k}" aria-pressed="${on}">`
    + (on ? '<span class="p5-rd on"><i></i></span>' : '<span class="p5-rd"></span>')
    + `<div style="flex:1;text-align:left;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:16px">${t}</b>${b}</div><p style="font-size:13px;color:var(--on-hero-2)">${s}</p></div><b class="num" style="font-size:17px">${p}</b></button>`; };
  const picker = plan('y', 'Tahunan', rp(PRICE.tahun), 'Sekitar Rp16.600 sebulan', '<span class="badge pro">Hemat 34%</span>') + plan('m', 'Bulanan', rp(PRICE.bulan), 'Bayar tiap bulan');
  const wbtn = (label, act) => btn(label, 'p', { act, style: 'background:#fff;color:var(--brand-ink)' });
  const note = (t) => `<p style="font-size:13px;line-height:18px;color:var(--on-hero-2);text-align:center">${t}</p>`;
  let panel;
  if (st === 'trial') {
    const n = trialLeft(), end = S.user.trialEnd || addD(today(), n);
    panel = p5glass(`<div class="between"><b style="font-size:16px">Lagi masa coba Pro</b><span class="badge pro">Sisa ${n} hari</span></div><div class="p5-tbar"><i style="width:${Math.round((7 - Math.min(7, n)) / 7 * 100)}%"></i></div><p style="font-size:13px;line-height:18px;color:var(--on-hero-2)">Selesai ${dmy5(end)}. Nggak lanjut? Balik ke Gratis, datamu tetap aman.</p>`)
      + picker + wbtn(`Lanjut Pro, ${rp(price)}`, 'p5buy') + note('Bayarnya lewat QRIS, e-wallet, atau virtual account.');
  } else if (st === 'pro') {
    panel = p5glass(`<div class="row" style="gap:10px">${ic('badge-check', 24, 2)}<b style="font-size:17px">Kamu udah Pro</b></div><p style="font-size:14px;line-height:19px;color:var(--on-hero-2)">Paket ${S.user.cycle === 'm' ? 'bulanan' : 'tahunan'}, aktif sampai <b style="color:var(--on-brand)">${dmy5(S.user.proUntil || addM(today(), 12))}</b>. Diingetin H-3 sebelum habis.</p>`)
      + wbtn('Perpanjang sekarang', 'p5renew') + btn('Balik ke paket gratis', 's sm', { act: 'proOff', style: 'background:rgba(255,255,255,.16);color:var(--on-brand);justify-self:center' });
  } else if (st === 'habis') {
    const lk = [['dompet', 'dompet'], ['kewajiban', 'kewajiban'], ['target', 'target']].map(([k, t]) => [lockedIds(k).size, t]).filter(([n]) => n);
    panel = p5glass(`<b style="font-size:16px">Masa coba udah habis</b><p style="font-size:14px;line-height:19px;color:var(--on-hero-2)">Datamu aman, yang lewat batas jadi baca-saja.</p>${lk.length || S.assets.length ? `<div class="p5-lk">${lk.map(([n, t]) => `<span style="${GLASS}">${ic('lock', 12, 2.4)}${n} ${t}</span>`).join('')}${S.assets.length ? `<span style="${GLASS}">${ic('lock', 12, 2.4)}Aset</span>` : ''}</div>` : ''}`)
      + picker + wbtn(`Lanjut Pro, ${rp(price)}`, 'p5buy') + note('Begitu lanjut, semuanya kebuka lagi kayak semula.');
  } else {
    panel = picker + wbtn('Coba Pro 7 hari, tanpa kartu', 'proOn') + note('Nggak lanjut? Balik ke Gratis, datamu aman.');
  }
  // fitur Pro: kotak ikon warna-warni + label pendek, tanpa kalimat penjelas
  const feat = [['scale', '#F59F00', 'Cek keputusan'], ['credit-card', '#E8590C', 'Biaya asli paylater'], ['calculator', '#12B886', 'Simulasi lunas'], ['target', '#E64980', 'Target tanpa batas'],
    ['gem', '#7950F2', 'Kekayaan bersih'], ['chart-line', '#15AABF', 'Tren 12 bulan'], ['sliders-horizontal', '#FA5252', 'Budget naik-turun'], ['users', '#40C057', 'Mode berdua']];
  const fl = `<div class="p5-ft">${feat.map(([i, c, t]) => `<div class="p5-ft-i" style="${GLASS}"><span class="p5-ft-c" style="background:${c}">${ic(i, 20, 2.2)}</span><b>${t}</b></div>`).join('')}</div>`;
  const ORN = orn.dots('right:0;top:20px', 300, 320) + orn.rings('right:-84px;top:236px', 236) + `<span class="only-l p5-prok" aria-hidden="true">${ilu('s-harta', 120, { eager: 1 })}</span>`
    + `<span class="only-s p5-prok s" aria-hidden="true">${ilu('k-mahkota', 80, { eager: 1 })}</span>` + orn.spark('right:40px;top:160px', 18, BLUSH) + orn.spark('right:170px;top:92px', 11, CREAM, .85);
  const hTitle = st === 'pro' ? 'Makasih udah Pro.' : st === 'trial' ? 'Lagi nyobain Pro.' : 'Rencana besar, tanpa nebak.';
  const hSub = 'Gratis buat harian. Pro buat keputusan besar.';
  const top = `<section class="pro-page p5-pro" style="background:${BLUE}">${ORN}<div class="pro-in"><div><a class="back" href="#beranda" style="color:var(--on-brand)">${ic('chevron-left', 18, 2.4)}Beranda</a></div>`
    + `<div><span class="badge pro">Pro</span><h1 class="p5-proh">${hTitle}</h1><p class="p5-mute" style="font-size:16px;line-height:22px;max-width:520px;margin-top:6px">${hSub}</p></div>`
    + `<div class="pro-g"><div>${fl}</div><div class="p5-panel">${panel}</div></div></div></section>`;
  const code = S.user.code;
  const bayar = card(ct('Cara bayar') + `<div class="p5-pay">${[['qr-code', 'QRIS'], ['wallet', 'E-wallet'], ['landmark', 'Virtual account']].map(([i, t]) => `<span>${ic(i, 18, 2)}${t}</span>`).join('')}</div>`
    + `<div class="p5-what">${[['calendar-check', 'Bulanan atau tahunan'], ['bell-ring', 'Diingetin H-3 sebelum habis'], ['shield-check', 'Berhenti? Datamu tetap aman']].map(([i, t]) => `<div class="row" style="gap:10px;align-items:flex-start">${ic(i, 18, 2, ' style="flex:none;color:var(--brand-text);margin-top:1px"')}<span class="cap" style="color:var(--ink)">${t}</span></div>`).join('')}</div>`);
  const kode = card(`<div class="row" style="gap:12px;align-items:flex-start">${itile('ticket', '#E8590C', 40)}<div style="min-width:0"><b style="font-size:17px">Punya kode dari template gamagerplis?</b><p class="cap">Pembeli template dapet [BONUS PEMBELI TEMPLATE]. Kodenya ada di email pembelian.</p></div></div>`
    + (code ? `<div class="p5-note">${ic('circle-check', 20, 2.2, ' style="color:var(--positive);flex:none"')}<p class="cap" style="color:var(--ink);flex:1">Kode <b>${esc(code)}</b> udah kepakai.</p></div>`
      : `<div class="p5-btns"><label class="inp" style="min-width:0;font-weight:600;letter-spacing:.04em"><input class="fi" data-in="pro.code" data-enter="p5code" value="${esc(val('pro.code', ''))}" placeholder="misal: GMGR-XXXX" autocomplete="off" autocapitalize="characters" aria-label="Kode bonus" maxlength="20"></label>${btn('Pakai', 's', { act: 'p5code', style: 'min-height:52px' })}</div>`));
  return top + `<div class="g12"><section class="card c8" style="display:grid;gap:14px">${ct('Gratis vs Pro')}${p5cmp()}</section><div class="c4 p5-col p5-sticky">${bayar}${kode}</div></div>`;
};
ACT.proOn = () => {
  if (S.user.trialUsed && !isDemo()) { toast('Masa coba Pro cuma sekali per akun. Pakai kode bonus dulu ya', null, 'info'); return; }
  S.user.plan = 'trial'; S.user.trialEnd = iso(addD(today(), 7)); S.user.trialUsed = true; save(); toast('Pro kebuka 7 hari, tanpa kartu', null, 'sparkles'); return 'render';
};
ACT.proOff = () => { S.user.plan = 'gratis'; save(); toast('Balik ke paket gratis'); return 'render'; };
// pembayaran (QRIS, e-wallet, VA) nyusul bareng server; sementara Pro kebuka lewat masa coba atau kode bonus
ACT.p5buy = () => toast('Pembayaran lagi disiapin. Sementara pakai masa coba atau kode bonus ya', null, 'info');
ACT.p5renew = () => toast('Perpanjang lagi disiapin. Pro tetap jalan sampai masa aktif habis', null, 'info');
// kode bonus pembeli template: format GMGR-XXXX, sekali per akun. Lama bonusnya masih placeholder di DS: [BONUS PEMBELI TEMPLATE]
const PROMO = { re: /^GMGR-[A-Z0-9]{4,12}$/, bulan: 1 };
ACT.p5code = () => {
  const c = String(val('pro.code', '')).trim().toUpperCase().replace(/\s+/g, '');
  if (!c) { toast('Isi kodenya dulu ya', null, 'circle-alert'); return; }
  if (!PROMO.re.test(c)) { toast('Kodenya belum pas. Contoh: GMGR-AB12, cek di email pembelian', null, 'circle-alert'); return; }
  const from = S.user.plan === 'pro' && S.user.proUntil && new Date(S.user.proUntil) > today() ? new Date(S.user.proUntil) : today();
  S.user.code = c; S.user.plan = 'pro'; S.user.cycle = S.user.cycle || 'm'; S.user.proUntil = iso(addM(from, PROMO.bulan)); delete UI['pro.code']; save();
  toast(`Kode ${esc(c)} kepakai. Pro aktif sampai ${dmy5(S.user.proUntil)}`, null, 'ticket'); return 'render';
};

// ---------- Impor & ekspor ----------
let IMP5 = null; // { src, file, head, body, map, typeCol } atau { done }
const IMP5_F = [['tanggal', 'Tanggal', 'calendar', /^(tanggal|tgl|date|waktu|time|hari)/i], ['nominal', 'Nominal', 'banknote', /^(nominal|jumlah|amount|nilai|harga|total|rp)/i], ['kategori', 'Kategori', 'tag', /^(kategori|category|cat)/i],
  ['dompet', 'Dompet', 'wallet', /^(dompet|akun|account|wallet|rekening|sumber|bank)/i], ['catatan', 'Catatan', 'pencil-line', /^(catatan|keterangan|ket|note|notes|deskripsi|description|memo|nama|judul)/i]];
const P5_SYN = [['transport', 'transport transportasi ojol bensin commute'], ['makan', 'makan makanan food dining restaurant'], ['belanja', 'belanja groceries grocery kebutuhan'], ['jajan', 'jajan nongkrong snack coffee kopi'], ['tagihan', 'tagihan bills utilities listrik'],
  ['langganan', 'langganan subscription subscriptions'], ['sehat', 'kesehatan health medical obat'], ['hobi', 'hiburan entertainment hobi hobby'], ['pribadi', 'shopping fashion pribadi'], ['pulsa', 'pulsa internet phone'], ['kirim', 'keluarga family ortu'],
  ['hadiah', 'kondangan hadiah gift gifts donasi sedekah'], ['tinggal', 'kos sewa rent housing'], ['cicilan', 'cicilan paylater loan'], ['rawat', 'perawatan beauty skincare']];
function p5csv(txt) {
  txt = String(txt || '').replace(/^﻿/, '');
  const first = txt.split(/\r?\n/)[0] || '', cnt = (c) => first.split(c).length - 1;
  const sep = [',', ';', '\t'].sort((a, b) => cnt(b) - cnt(a))[0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c).trim()));
}
function p5impLoad(txt, file, src) {
  const rows = p5csv(txt);
  if (rows.length < 2) { toast('Filenya kosong atau formatnya belum kebaca. Coba simpen ulang sebagai CSV', null, 'circle-alert'); return false; }
  const head = rows[0].map((h) => String(h).trim()), map = {};
  IMP5_F.forEach(([f, , , re]) => { map[f] = head.findIndex((h) => re.test(h)); });
  IMP5 = { src, file, head, body: rows.slice(1), map, typeCol: head.findIndex((h) => /^(tipe|type|jenis)$/i.test(h)) };
  return true;
}
function p5date(s) {
  s = String(s || '').trim(); let m;
  if (!s) return null;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return new Date(+m[1], m[2] - 1, +m[3], 12);
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; return new Date(y, m[2] - 1, +m[1], 12); }
  if ((m = s.match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})/i))) {
    const b = m[2].toLowerCase().slice(0, 3); let mi = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'].indexOf(b);
    if (mi < 0) mi = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(b);
    if (mi >= 0) return new Date(+m[3], mi, +m[1], 12);
  }
  return null;
}
function p5amt(s) {
  s = String(s || '').replace(/rp\.?/i, '').replace(/\s/g, ''); if (!s) return 0;
  const neg = /^-|^\(.*\)$/.test(s); s = s.replace(/[-()+]/g, '');
  let v;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) v = parseFloat(s.replace(/\./g, '').replace(',', '.'));
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) v = parseFloat(s.replace(/,/g, ''));
  else v = parseFloat(s.replace(',', '.'));
  return isNaN(v) ? 0 : (neg ? -1 : 1) * Math.round(v);
}
function p5cat(raw, note, k) {
  const r = String(raw || '').toLowerCase().trim(), cats = k === 'in' ? IN_CATS : OUT_CATS;
  const c = cats.find((c) => CAT[c][0].toLowerCase() === r || c === r); if (c) return [c, true];
  const words = r.split(/[^a-z0-9]+/).filter(Boolean);
  if (k === 'in') { const m = IN_WORDS.find(([, w]) => w.split(' ').some((x) => words.includes(x))); return m ? [m[0], true] : [/salary|income/.test(r) ? 'gaji' : 'proyek', /salary|income/.test(r)]; }
  const s = P5_SYN.find(([, w]) => w.split(' ').some((x) => words.includes(x))); if (s) return [s[0], true];
  const t = ' ' + (r + ' ' + String(note || '')).toLowerCase() + ' ', cw = CAT_WORDS.find(([, w]) => has(w, t));
  return cw ? [cw[0], !!r] : ['jajan', false];
}
function p5wal(raw) {
  const r = ' ' + String(raw || '').toLowerCase().trim() + ' ';
  if (!raw) return [S.wallets[0].id, false];
  for (const [a, id] of walletAliases()) if (r.includes(' ' + a + ' ')) return [id, true];
  if (/tunai|cash/.test(r)) { const c = S.wallets.find((w) => w.type === 'tunai'); if (c) return [c.id, true]; }
  return [S.wallets[0].id, false];
}
function p5rows() {
  const I = IMP5; if (!I || !I.body) return [];
  const signed = I.map.nominal >= 0 && I.body.some((r) => /^\s*-/.test(r[I.map.nominal] || ''));
  return I.body.map((r, i) => {
    const g = (f) => I.map[f] >= 0 ? String(r[I.map[f]] ?? '').trim() : '';
    const d = p5date(g('tanggal')); let a = p5amt(g('nominal')), k = 'out';
    if (I.typeCol >= 0) k = /masuk|income|pemasukan|kredit|^in$/i.test(String(r[I.typeCol] || '').trim()) ? 'in' : 'out';
    else if (signed && a > 0) k = 'in';
    a = Math.abs(a);
    const [cat, cOk] = p5cat(g('kategori'), g('catatan'), k), [w, wOk] = p5wal(g('dompet'));
    const n = g('catatan') || CAT[cat][0], ok = !!d && a > 0;
    const dup = ok && S.tx.some((x) => x.k === k && x.a === a && sameD(x.t, d) && String(x.n).toLowerCase() === n.toLowerCase());
    return { i, d, a, k, cat, cOk, w, wOk, n, ok, dup, rc: g('kategori'), rw: g('dompet') };
  });
}
// file contoh: template gamagerplis (tab Catat disimpen jadi CSV) atau ekspor app lain
function p5sample(src) {
  const T = today(), inc = S.user.income || 6000000, base = addM(T, -3);
  const wn = (id) => W(id)?.name || 'Cash';
  const R = [[0, 'makan', 'Makan siang', 'gopay', 32000], [0, 'transport', 'KRL', 'kmt', 6000], [1, 'jajan', 'Kopi susu', 'gopay', 24000], [2, 'belanja', 'Belanja bulanan', 'bca', 310000], [3, 'makan', 'Nasi padang', 'cash', 28000],
    [4, 'transport', 'Ojol ke kantor', 'gopay', 18000], [5, 'pribadi', 'Kaos', 'shopee', 89000], [6, 'jajan', 'Martabak', 'cash', 45000], [7, 'gaji', 'Gaji', 'bca', inc, 'in'], [8, 'tagihan', 'Token listrik', 'bca', 200000], [9, 'makan', 'Makan bareng', 'gopay', 41000],
    [10, 'hobi', 'Nonton bioskop', 'gopay', 50000], [11, 'sehat', 'Apotek', 'cash', 37000], [12, 'jajan', 'Boba', 'shopee', 22000], [13, 'transport', 'Bensin', 'cash', 20000], [14, null, 'Fotokopi berkas', 'cash', 15000], [15, 'langganan', 'Spotify', 'gopay', 54990], [16, 'kirim', 'Kirim ortu', 'bca', 200000]]
    .map(([d, c, n, w, a, k]) => ({ d: addD(base, d * 2), c, n, w, a, k: k || 'out' }));
  S.tx.filter((x) => x.k === 'out' && !x.bill && diffD(T, x.t) >= 1 && diffD(T, x.t) <= 10).slice(0, 3).forEach((x) => R.push({ d: new Date(x.t), c: x.cat, n: x.n, w: x.w, a: x.a, k: 'out' }));
  if (src === 'gmg') {
    const dd = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    return ['Tanggal,Tipe,Kategori,Nominal,Dompet,Keterangan'].concat(R.map((r) => [dd(r.d), r.k === 'in' ? 'Masuk' : 'Keluar', r.c ? CAT[r.c][0] : 'Lain-lain', nf.format(r.a), wn(r.w), r.n].map(p5q).join(','))).join('\n');
  }
  const EN = { makan: 'Food & Drink', transport: 'Transport', jajan: 'Coffee', belanja: 'Groceries', pribadi: 'Shopping', gaji: 'Salary', tagihan: 'Bills', hobi: 'Entertainment', sehat: 'Health', langganan: 'Subscriptions', kirim: 'Family' };
  return ['Date,Amount,Category,Account,Note'].concat(R.map((r) => [ymd(r.d), (r.k === 'in' ? '' : '-') + r.a + '.00', r.c ? (EN[r.c] || CAT[r.c][0]) : 'Others', wn(r.w), r.n].map(p5q).join(','))).join('\n');
}
function p5impView() {
  const I = IMP5, rows = p5rows(), good = rows.filter((r) => r.ok && !r.dup), dup = rows.filter((r) => r.dup).length, bad = rows.filter((r) => !r.ok).length;
  const unk = good.filter((r) => !r.cOk).length, wUnk = [...new Set(good.filter((r) => !r.wOk && r.rw).map((r) => r.rw))];
  const opts = [['-1', 'Nggak ada']].concat(I.head.map((h, i) => [String(i), h || `Kolom ${i + 1}`]));
  const mapUI = IMP5_F.map(([f, t, i]) => { const on = I.map[f] >= 0; return `<div class="p5-map">${itile(i, on ? 'var(--brand-text)' : '#86868f', 34)}<div style="min-width:0;flex:1"><b>${t}</b><span class="cap">${on ? `Dari kolom "${esc(I.head[I.map[f]])}"` : f === 'catatan' || f === 'dompet' || f === 'kategori' ? 'Boleh kosong' : 'Pilih kolomnya'}</span></div><label class="inp fsel-w p5-msel">${selectBox('imp.' + f, opts, I.map[f], 'Kolom buat ' + t, 'p5map')}</label>${on ? ic('circle-check', 18, 2.2, ' style="color:var(--positive);flex:none"') : ic('circle-alert', 18, 2.2, ' style="color:var(--warning);flex:none"')}</div>`; }).join('');
  const need = I.map.tanggal < 0 || I.map.nominal < 0;
  const pick = [...good.filter((r) => !r.cOk).slice(0, 1), ...good.filter((r) => r.cOk).slice(0, 4), ...rows.filter((r) => r.dup || !r.ok).slice(0, 2)].sort((a, b) => a.i - b.i);
  const prev = pick.map((r) => `<div class="p5-pr${r.dup ? ' dup' : !r.ok ? ' bad' : ''}">${tile(r.cat, 32)}<div class="m"><b>${esc(r.n)}</b><span>${r.d ? dm(r.d) + ' ' + r.d.getFullYear() : 'Tanggal nggak kebaca'} · ${esc(W(r.w)?.name || '')}${r.cOk ? '' : ' · kategori ditebak'}</span></div><span class="v num ${r.k === 'in' ? 'in' : 'out'}">${r.a ? (r.k === 'in' ? '+' : '-') + rp(r.a) : '?'}</span>${r.dup ? badge('Dobel', 'n') : !r.ok ? badge('Dilewat', 'w') : ''}</div>`).join('');
  return `<div class="p5-file">${itile('file-spreadsheet', '#2B8A3E', 40)}<div style="flex:1;min-width:0"><b>${esc(I.file)}</b><p class="cap">${I.src === 'gmg' ? 'Template gamagerplis' : 'CSV dari aplikasi lain'} · ${rows.length} baris</p></div><button type="button" class="x" data-act="p5impX" aria-label="Ganti file">${ic('x', 16, 2.2)}</button></div>`
    + `<div><p class="lbl" style="margin:0 4px 8px">Kolomnya kebaca kayak gini</p><div class="p5-maps">${mapUI}</div>${I.typeCol >= 0 ? `<p class="cap" style="margin-top:8px">Kolom "${esc(I.head[I.typeCol])}" dipakai buat bedain uang masuk sama keluar.</p>` : ''}</div>`
    + `<div><div class="between" style="margin:0 4px 8px"><p class="lbl" style="margin:0">Contoh isinya</p><span class="cap">${pick.length} dari ${rows.length} baris</span></div><div class="p5-prs">${prev}</div></div>`
    + `<div class="p5-sum"><div><b class="num">${good.length}</b><span>transaksi baru</span></div><div><b class="num">${dup}</b><span>dobel, dilewat</span></div><div><b class="num">${bad}</b><span>nggak kebaca</span></div></div>`
    + (unk ? `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:1px"')}<span>${unk} baris kategorinya nggak dikenal, masuk ke ${CAT.jajan[0]}.</span></p>` : '')
    + (wUnk.length ? `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:1px"')}<span>Dompet ${wUnk.map(esc).join(', ')} belum ada, masuk ke ${esc(S.wallets[0].name)}.</span></p>` : '')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('wallet', 15, 2, ' style="flex:none;margin-top:1px"')}<span>Saldo dompet nggak berubah, yang masuk cuma riwayatnya.</span></p>`
    + btn(need ? 'Pilih kolom tanggal sama nominal dulu' : `Impor ${good.length} transaksi`, 'p', { act: 'p5imp', icon: 'import', disabled: need || !good.length });
}
PAGES.data = () => {
  p5init();
  const T = today(), first = S.tx.length ? S.tx[S.tx.length - 1].t : iso(T);
  const gst = (v, l) => `<div class="p5-gstat" style="${GLASS}"><b class="num">${v}</b><span>${l}</span></div>`;
  const hero = p5blue(`<div class="p5-dh"><div style="display:grid;gap:8px;align-content:start"><p class="p5-mute" style="font-weight:600">Impor & ekspor</p><p class="p5-big">Data kamu, bisa dibawa kapan aja</p><p class="p5-mute">Ekspor ke CSV, atau pindahin riwayat lama dari app lain sama mutasi bank.</p></div>`
    + `<div class="p5-g3" style="align-self:end">${gst(nf.format(S.tx.length), 'catatan')}${gst(dm(first), 'catatan pertama')}${gst(S.imports.length, 'kali impor')}</div></div>`,
  { cls: 'c12', orn: orn.dots('right:0;top:0', 300, 220) + orn.rings('right:-70px;top:-70px', 230) + orn.spark('right:96px;top:26px', 14, BLUSH) + orn.spark('right:44px;top:18px', 9, CREAM, .8) });
  // ekspor
  const R = val('ex.r', 'ini'), p = period(), pl = period(addD(p.start, -1));
  const list = R === 'ini' ? txIn(p.start, p.next) : R === 'lalu' ? txIn(pl.start, pl.next) : S.tx;
  const ex = card(ct('Ekspor CSV', badge('Gratis', 'ok')) + `<div class="p5-pills">${[['ini', `Periode ini`], ['lalu', 'Periode lalu'], ['semua', 'Semua']].map(([v, t]) => pill(t, R === v, 'setr', { k: 'ex.r', v })).join('')}</div>`
    + `<div class="between"><span class="cap">${list.length} transaksi · ${R === 'semua' ? `sejak ${dm(first)}` : R === 'ini' ? `${dm(p.start)} sampai ${dm(addD(p.next, -1))}` : `${dm(pl.start)} sampai ${dm(addD(pl.next, -1))}`}</span></div>`
    + `<div class="row" style="gap:8px;justify-content:flex-end">${btn('Unduh CSV', 's sm', { act: 'p5ex', icon: 'download', is: 16, disabled: !list.length })}</div>`, 'c5');
  // impor
  let imp;
  if (typeof p12imp === 'function') imp = p12imp('data'); // pindahan dari aplikasi lain, Excel, mutasi bank (pages12.js)
  else if (IMP5 && IMP5.done) {
    const d = IMP5.done;
    imp = `<div class="p5-ok-box">${stile('circle-check', '#2B8A3E', 44)}<div style="flex:1;min-width:0"><b style="font-size:17px">${d.n} transaksi masuk</b><p class="cap">${d.dup ? `${d.dup} yang dobel dilewat. ` : ''}${d.bad ? `${d.bad} baris nggak kebaca. ` : ''}Saldo dompet nggak berubah.</p></div></div><div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${btn('Liat di Transaksi', 'p sm', { href: '#transaksi' })}${btn('Impor file lain', 's sm', { act: 'p5impX' })}</div>`;
  } else if (IMP5) imp = p5impView();
  else {
    const src = val('imp.src', 'gmg');
    const so = (k, i, c, t, s) => `<button type="button" class="p5-opt${src === k ? ' on' : ''}" data-act="setr" data-k="imp.src" data-v="${k}" aria-pressed="${src === k}">${stile(i, c, 40)}<div style="flex:1;min-width:0;text-align:left"><b>${t}</b><p class="cap">${s}</p></div><span class="radio${src === k ? ' on' : ''}"></span></button>`;
    imp = `<div class="p5-opts g2x">${so('gmg', 'file-spreadsheet', '#2B8A3E', 'Template gamagerplis', 'Buat yang udah pakai spreadsheet-nya. Tab Catat disimpen jadi CSV')}${so('lain', 'file-up', '#257de0', 'CSV dari aplikasi lain', 'Ekspor dari app pencatat lain atau mutasi bank')}</div>`
      + `<label class="p5-drop"><input type="file" accept=".csv,.tsv,.txt,text/csv" data-act="p5file" aria-label="Pilih file CSV">${stile('upload', 'var(--brand)', 48)}<b>Pilih file CSV</b><span class="cap">Kolomnya dibaca otomatis, nanti bisa dibenerin</span></label>`
      + (isDemo() ? `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center">${btn('Coba pakai file contoh', 's sm', { act: 'p5demo', icon: 'flask-conical', is: 16 })}</div>` : '');
  }
  const impC = card(ct(typeof p12imp === 'function' ? 'Pindahan dari aplikasi lain' : 'Impor', `<span class="cap">${IMP5 && !IMP5.done ? 'Cek dulu sebelum masuk' : typeof p12imp === 'function' ? (IMP5 ? 'Selesai' : 'Pilih asalnya dulu') : 'Tanggal, nominal, kategori, dompet, catatan'}</span>`) + imp, 'c7');
  const hist = card(ct('Riwayat impor', S.imports.length ? `<span class="cap">${S.imports.length} kali</span>` : '')
    + (S.imports.length ? lst(S.imports.map((h) => `<div class="li">${typeof p12lead === 'function' ? p12lead(h.src, 40) : itile(h.src === 'gmg' ? 'file-spreadsheet' : 'file-up', h.src === 'gmg' ? '#2B8A3E' : '#257de0', 40)}<div class="m"><b>${esc(h.file)}</b><span>${relDay(h.t)}, ${hm(h.t)} · ${h.n} masuk${h.dup ? `, ${h.dup} dobel` : ''}</span></div>${btn('Hapus hasilnya', 's sm', { act: 'p5impDel', data: { id: h.id } })}</div>`).join(''))
      : `<div class="empty">${ic('history', 18, 2)}Belum pernah impor. Tiap impor bisa dihapus lagi kalau salah.</div>`), 'c12');
  return head('Impor & ekspor', 'Bawa masuk riwayat lama, atau bawa keluar kapan aja') + `<div class="g12">${hero}${impC}${ex}${hist}</div>`;
};
ACT.p5ex = async () => { const R = val('ex.r', 'ini'), p = period(), pl = period(addD(p.start, -1)); const list = R === 'ini' ? txIn(p.start, p.next) : R === 'lalu' ? txIn(pl.start, pl.next) : S.tx; const r = await unduh(`gaboncosplis-${R === 'semua' ? 'semua' : 'periode-' + R}-${fileTgl()}.csv`, p5csvOut(list)); if (r === 'na') unduhNa(); else if (r === 'ok') toast(`${list.length} transaksi diunduh. Tinggal buka di Excel atau Google Sheets`, null, 'download'); };
ACT.p5file = (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  if (!/\.(csv|tsv|txt)$/i.test(f.name)) { toast('Simpen dulu jadi CSV ya (File, Download, CSV di Google Sheets)', null, 'circle-alert'); el.value = ''; return; }
  const src = val('imp.src', 'gmg'), r = new FileReader();
  r.onload = () => { if (p5impLoad(r.result, f.name, src)) rerender(); };
  r.readAsText(f);
};
ACT.p5demo = () => { const src = val('imp.src', 'gmg'); p5impLoad(p5sample(src), src === 'gmg' ? 'Template gamagerplis - Catat.csv' : 'ekspor-aplikasi-lain.csv', src); return 'render'; };
ACT.p5map = (el) => { if (!IMP5) return; IMP5.map[el.dataset.k.slice(4)] = +el.value; return 'render'; };
ACT.p5impX = () => { IMP5 = null; return 'render'; };
function p5impDel(id) { S.tx = S.tx.filter((x) => x.imp !== id); S.imports = S.imports.filter((x) => x.id !== id); }
ACT.p5imp = () => {
  const all = p5rows(), R = all.filter((r) => r.ok && !r.dup); if (!R.length) return;
  const id = 'i' + uid();
  R.forEach((r) => S.tx.push({ id: uid(), t: iso(r.d), k: r.k, a: r.a, cat: r.cat, w: r.w, n: r.n, imp: id }));
  S.tx.sort((a, b) => b.t.localeCompare(a.t));
  const dup = all.filter((r) => r.dup).length, bad = all.filter((r) => !r.ok).length;
  S.imports.unshift({ id, t: iso(new Date()), src: IMP5.src, file: IMP5.file, n: R.length, dup, bad });
  save(); IMP5 = { done: { id, n: R.length, dup, bad } };
  toast(`${R.length} transaksi masuk`, () => { p5impDel(id); IMP5 = null; }); return 'render';
};
ACT.p5impDel = (el) => {
  const id = el.dataset.id, old = { tx: S.tx.filter((x) => x.imp === id), h: S.imports.find((x) => x.id === id), i: S.imports.findIndex((x) => x.id === id) };
  p5impDel(id); if (IMP5 && IMP5.done && IMP5.done.id === id) IMP5 = null; save();
  toast(`${old.tx.length} transaksi hasil impor dihapus`, () => { S.tx.push(...old.tx); S.tx.sort((a, b) => b.t.localeCompare(a.t)); S.imports.splice(old.i, 0, old.h); }); return 'render';
};

// ---------- Detektor langganan bocor ----------
function p5subLogo(name, s = 40, brand) {
  if (brand && B[brand]) return logo(brand, s);
  const n = String(name).toLowerCase();
  for (const k of ['youtube', 'icloud', 'netflix', 'spotify', 'disney', 'canva', 'vidio', 'prime', 'google']) if (n.includes(k)) return logo(k, s);
  for (const [k, c1, c2, init] of [['figma', '#3a3a3a', '#0d0d0d', 'F'], ['chatgpt', '#21b98a', '#0e8f6e', 'AI'], ['adobe', '#ff4b3a', '#d4120b', 'Ad'], ['microsoft', '#3b82f6', '#1d4ed8', 'M']]) if (n.includes(k)) return logo({ custom: true, c1, c2, init }, s);
  if (/gym|fitness|yoga/.test(n)) return itile('dumbbell', '#E8590C', s);
  return tile('langganan', s);
}
// cuma dibaca dari yang dicatat user: kewajiban jenis langganan + catatan kategori Langganan yang berulang tiap bulan
function langgananList() {
  p5init();
  const items = [];
  S.bills.filter((b) => !b.done && b.kind === 'langganan').forEach((b) => {
    const paid = S.tx.filter((x) => x.bill === b.id).sort((x, y) => y.t.localeCompare(x.t))[0];
    items.push({ key: 'b-' + b.id, name: b.name, amt: b.amt, brand: b.brand, last: paid ? paid.t : null, next: b.next, src: 'bill', href: '#kewajiban-' + b.id });
  });
  const g = {};
  S.tx.filter((x) => x.k === 'out' && x.cat === 'langganan' && !x.bill).forEach((x) => { const k = String(x.n).trim().toLowerCase(); (g[k] = g[k] || []).push(x); });
  for (const k in g) {
    const xs = g[k].sort((a, b) => b.t.localeCompare(a.t));
    if (xs.length < 2 || new Set(xs.map((x) => x.t.slice(0, 7))).size < 2) continue;
    const gap = diffD(xs[0].t, xs[1].t); if (gap < 20 || gap > 40) continue; // pola bulanan
    items.push({ key: 't-' + k, name: xs[0].n, amt: xs[0].a, last: xs[0].t, next: iso(addM(new Date(xs[0].t), 1)), src: 'tx', count: xs.length });
  }
  return items.sort((a, b) => b.amt - a.amt);
}
// kartu bulanan buat Beranda / Laporan. compact = versi kecil. cls = kelas grid (misal 'c4')
function langgananCard(compact, cls = '') {
  if (!S) return '';
  const L = langgananList(); if (!L.length) return '';
  const mon = L.reduce((a, x) => a + x.amt, 0), off = L.filter((x) => S.subsOff.includes(x.key)), hemat = off.reduce((a, x) => a + x.amt * 12, 0);
  const s = compact ? 26 : 30;
  const logos = `<span class="p5-stack">${L.slice(0, 4).map((x) => p5subLogo(x.name, s, x.brand)).join('')}${L.length > 4 ? `<i style="width:${s}px;height:${s}px">+${L.length - 4}</i>` : ''}</span>`;
  return `<a href="#langganan" class="card p5-lgc ${cls}${compact ? ' sm' : ''}"><div class="row" style="gap:12px;align-items:flex-start">${compact ? '' : stile('repeat', '#9C36B5', 40)}<div style="flex:1;min-width:0"><p class="cap" style="font-weight:600">Detektor langganan</p><b class="p5-lgc-t">Langganan kamu ${rb(mon * 12)} setahun.</b><p class="cap">${off.length ? `${off.length} nggak kepake, hemat ${rb(hemat)} setahun kalau distop.` : 'Masih kepake semua?'}</p></div></div>`
    + `<div class="between" style="gap:10px">${logos}<span class="btn s sm" style="flex:none">Cek satu-satu</span></div></a>`;
}
PAGES.langganan = () => {
  p5init();
  const L = langgananList(), mon = L.reduce((a, x) => a + x.amt, 0), yr = mon * 12;
  const off = L.filter((x) => S.subsOff.includes(x.key)), hemat = off.reduce((a, x) => a + x.amt * 12, 0);
  const hd = head('Langganan', 'Detektor langganan bocor: yang kecil-kecil tiap bulan, dijumlah setahun', '', ['Beranda', '#beranda']);
  const how = card(ct('Gimana bacanya') + [['calendar-clock', '#6741D9', 'Dari kewajiban', 'Tagihan yang jenisnya langganan'], ['repeat', '#9C36B5', 'Dari catatanmu', 'Pembayaran kategori Langganan yang berulang tiap bulan'], ['lock', '#2B8A3E', 'Cuma buat kamu', 'Dibaca dari yang kamu catat aja. Hasilnya nggak dipakai buat nawarin apa pun']]
    .map(([i, c, t, s]) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 34)}<div style="min-width:0"><b>${t}</b><p class="cap">${s}</p></div></div>`).join(''), 'c5');
  if (!L.length) {
    return hd + `<div class="g12">${card(emp({ ilu: 'i-langganan', t: 'Belum ada langganan kebaca', s: 'Catat pakai kategori Langganan, nanti kebaca sendiri.', act: [btn('Tambah ke Kewajiban', 's sm', { href: '#kewajiban-tambah' })], flat: true, h: 96 }), 'c7')}${how}</div>`;
  }
  const jk = jamKerja(yr);
  const hero = p5blue(`<div class="p5-lh"><div style="display:grid;gap:6px;align-content:start;min-width:0"><div class="row" style="gap:8px"><p class="p5-mute" style="font-weight:600">Detektor langganan bocor</p><span class="badge" style="background:transparent;color:var(--on-hero);box-shadow:inset 0 0 0 1px var(--on-hero-2)">Gratis</span></div>`
    + `<p class="p5-big">Langgananmu ${rb(yr)} setahun</p><p class="p5-mute">${L.length} langganan, ${rp(mon)} sebulan.${jk ? ` Setara ${jk.replace('≈ ', '')}.` : ''}</p></div>`
    + `<div class="p5-lgo">${L.slice(0, 6).map((x) => `<span class="p5-lgo-i">${p5subLogo(x.name, 44, x.brand)}</span>`).join('')}</div></div>`
    + (off.length ? p5glass(`<div class="row" style="gap:10px">${ic('piggy-bank', 22, 2)}<p style="font-size:15px;line-height:20px;flex:1">Kalau ${off.length} yang nggak kepake distop, kamu hemat <b>${rp(hemat)}</b> setahun.</p></div>`) : p5glass(`<div class="row" style="gap:10px">${ic('hand-pointer', 20, 2)}<p style="font-size:14px;line-height:19px;flex:1">Tandain yang jarang dipakai, biar keliatan hematnya.</p></div>`)),
  { cls: 'c7 p5-lgh', orn: orn.dots('right:0;top:0', 260, 200) + orn.rings('right:-60px;top:-60px', 200) + orn.spark('right:80px;top:20px', 12, BLUSH) });
  const max = Math.max(...L.map((x) => x.amt));
  const rows = L.map((x) => {
    const on = !S.subsOff.includes(x.key);
    const sub = x.src === 'bill' ? `Berikutnya ${dm(x.next)}` : x.last ? `Terakhir ${dm(x.last)}` : 'Tiap bulan';
    const src = x.src === 'bill' ? badge('Kewajiban', 'n') : badge('Kebaca dari catatan', 'n');
    const stop = on ? '' : `<div class="p5-stop">${ic('piggy-bank', 18, 2, ' style="flex:none;color:var(--positive)"')}<div style="min-width:0"><b class="in">Kalau distop, hemat ${rp(x.amt * 12)} setahun</b><p class="cap">${x.src === 'bill' ? `Stop dari ${esc(x.name)}, terus hapus dari <a class="brand" href="${x.href}" style="font-weight:600">Kewajiban</a>.` : `Stop langsung dari ${esc(x.name)}.`}</p></div></div>`;
    return `<div class="p5-sub${on ? '' : ' off'}"><div class="lead">${p5subLogo(x.name, 44, x.brand)}</div><div class="nm"><b>${esc(x.name)}</b><span class="cap">${sub}</span><span>${src}</span></div>`
      + `<div class="am"><div><b class="num">${rp(x.amt)}</b><span class="cap">sebulan</span></div><div><b class="num">${rb(x.amt * 12)}</b><span class="cap">setahun</span></div></div>`
      + `<div class="bar"><i style="width:${Math.max(4, x.amt / max * 100).toFixed(1)}%"></i></div>`
      + `<div class="tg"><span class="cap">Masih kepake?</span><div class="seg2 p5-seg" role="group" aria-label="Masih kepake: ${esc(x.name)}">${[['1', 'Masih'], ['0', 'Nggak']].map(([v, t]) => `<button type="button" class="${(v === '1') === on ? 'on' : ''}" data-act="p5subSet" data-k="${x.key}" data-v="${v}" aria-pressed="${(v === '1') === on}">${t}</button>`).join('')}</div></div>${stop}</div>`;
  }).join('');
  const list = card(ct('Masih kepake semua?', `<span class="cap">${L.length - off.length} kepake, ${off.length} nggak</span>`) + `<div class="p5-subs">${rows}</div>`, 'c12');
  return hd + `<div class="g12">${hero}${how}${list}</div>`;
};
ACT.p5subSet = (el) => {
  const k = el.dataset.k, on = el.dataset.v === '1';
  if (on === !S.subsOff.includes(k)) return;
  return ACT.p5sub({ dataset: { k }, checked: on });
};
ACT.p5sub = (el) => {
  const k = el.dataset.k;
  if (el.checked) S.subsOff = S.subsOff.filter((x) => x !== k); else if (!S.subsOff.includes(k)) S.subsOff.push(k);
  save(); const x = langgananList().find((x) => x.key === k);
  toast(el.checked ? `${esc(x.name)} masih kepake` : `${esc(x.name)} nggak kepake. Hemat ${rp(x.amt * 12)} setahun kalau distop`, null, el.checked ? 'circle-check' : 'piggy-bank');
  return 'render';
};

// ---------- Kalender pengeluaran musiman ----------
// tanggal 1448 H masih perkiraan (Kemenag 10 Maret, Muhammadiyah 9 Maret 2027), pastinya nunggu sidang isbat
function musimList() {
  p5init();
  const T = today(), y = T.getFullYear(), pf = prof(), anak = (pf.anak || 0) > 0, gaji = pf.inc !== 'nggak';
  const next = (m, d) => { let x = new Date(y, m, d); if (diffD(x, T) < -2) x = new Date(y + 1, m, d); return x; };
  const L = [
    { id: 'natal', n: 'Natal & tahun baru', sh: 'Natal', i: 'tree-pine', c: '#2B8A3E', d: next(11, 25), when: (d) => `25 Desember sampai 1 Januari ${d.getFullYear() + 1}`, s: 'Kado, kumpul keluarga, liburan akhir tahun', big: true, hm: [11] },
    { id: 'ramadan', n: 'Ramadan', sh: 'Ramadan', i: 'moon-star', c: '#6741D9', d: new Date(2027, 1, 8), when: () => 'Mulai sekitar 8 atau 9 Februari 2027', s: 'Bukber mulai rame, takjil, sama nyiapin THR buat ponakan atau ART', hm: [1] },
    { id: 'lebaran', n: 'Lebaran', sh: 'Lebaran', i: 'moon', c: '#0E8F6E', d: new Date(2027, 2, 9), when: () => 'Sekitar 9 atau 10 Maret 2027', s: 'Mudik, baju, angpao, oleh-oleh', big: true, hm: [2], thr: gaji },
    { id: 'syawal', n: 'Musim kondangan Syawal', sh: 'Syawal', i: 'gift', c: '#B45309', d: new Date(2027, 2, 20), when: () => 'Sekitar Maret sampai April 2027', s: 'Abis Lebaran banyak yang nikahan. Amplop sama ongkos jalan numpuk', hm: [3] },
    { id: 'besar', n: 'Musim kondangan bulan Besar', sh: 'Besar', i: 'heart-handshake', c: '#C2255C', d: new Date(2027, 4, 8), when: () => 'Sekitar Mei sampai Juni 2027 (Dzulhijjah)', s: 'Musim nikahan kedua dalam setahun', hm: [4, 5] },
    { id: 'sekolah', n: 'Tahun ajaran baru', sh: 'Sekolah', i: 'backpack', c: '#257de0', d: new Date(2027, 6, 12), when: () => 'Sekitar 12 Juli 2027, beda tiap daerah', s: 'Seragam, buku, uang pangkal', big: true, hm: [6], only: anak },
    { id: 'iduladha', n: 'Iduladha', sh: 'Iduladha', i: 'hand-heart', c: '#5C940D', d: new Date(2027, 4, 17), when: () => 'Senin, 17 Mei 2027', s: 'Patungan kurban, mudik singkat, kumpul keluarga', hm: [4] },
    { id: 'libur', n: 'Libur sekolah', sh: 'Libur', i: 'plane', c: '#1098AD', d: new Date(2027, 5, 26), when: () => 'Sekitar 26 Juni sampai 10 Juli 2027', s: 'Tiket sama penginapan lagi mahal-mahalnya, liburan tengah tahun kerasa di sini', big: true, hm: [5, 6] },
    { id: 'p77', n: 'Promo 7.7', sh: '7.7', i: 'badge-percent', c: '#F76707', d: next(6, 7), when: (d) => `7 Juli ${d.getFullYear()}`, s: 'Promo tanggal kembar tengah tahun, keranjang gampang penuh', hm: [] },
    { id: 'agustus', n: '17 Agustusan', sh: '17-an', i: 'flag', c: '#E03131', d: next(7, 17), when: (d) => `17 Agustus ${d.getFullYear()}`, s: 'Iuran RT, lomba kantor, sama baju merah putih', hm: [7] },
    { id: 'p99', n: 'Promo 9.9', sh: '9.9', i: 'badge-percent', c: '#F76707', d: next(8, 9), when: (d) => `9 September ${d.getFullYear()}`, s: 'Promo gede pertama di paruh akhir tahun', hm: [] },
    { id: 'p1010', n: 'Promo 10.10', sh: '10.10', i: 'badge-percent', c: '#F76707', d: next(9, 10), when: (d) => `10 Oktober ${d.getFullYear()}`, s: 'Diskon tanggal kembar, ongkir gratis di mana-mana', hm: [] },
    { id: 'p1111', n: 'Promo 11.11', sh: '11.11', i: 'shopping-bag', c: '#F76707', d: next(10, 11), when: (d) => `11 November ${d.getFullYear()}`, s: 'Salah satu promo paling rame setahun, checkout gampang kebablasan', hm: [] },
    { id: 'harbolnas', n: 'Harbolnas 12.12', sh: '12.12', i: 'shopping-cart', c: '#E8590C', d: next(11, 12), when: (d) => `12 Desember ${d.getFullYear()}`, s: 'Diskon gede, checkout juga gampang kebablasan', hm: [] },
  ];
  return L.filter((x) => x.only !== false && diffD(x.d, T) >= -2).sort((a, b) => a.d - b.d).map((x) => ({ ...x, days: diffD(x.d, T), est: p5est(x) }));
}
// perkiraan biaya: isian user, atau dari catatannya sendiri tahun lalu (bulan itu keluar lebih banyak dari bulan biasa)
function p5est(x) {
  const m = S.musim[x.id] || {};
  if (m.est != null) return { v: m.est, src: m.est ? 'kamu' : '' };
  const h = S.hist || []; if (h.length < 6 || !x.hm.length) return { v: 0, src: '' };
  const outs = h.map((e) => e.out).sort((a, b) => a - b), med = outs[outs.length >> 1];
  const mon = (e) => addD(new Date(e.m), 15).getMonth();
  const extra = x.hm.reduce((a, mm) => { const e = h.find((e) => mon(e) === mm); return a + (e ? Math.max(0, e.out - med) : 0); }, 0);
  const v = Math.round(extra / 50000) * 50000;
  return v >= 100000 ? { v, src: 'data', m: x.hm.map((mm) => BULAN[mm]).join(' sama ') } : { v: 0, src: '' };
}
// berapa kali gajian lagi sebelum tanggalnya, dan sebulan perlu nyisihin berapa
function p5per(x, est) {
  let n = 0, d = period().next; while (d < x.d && n < 24) { n++; d = addM(d, 1); }
  return { n, per: n ? Math.ceil(est / n / 1000) * 1000 : est };
}
const p5when = (days) => days <= 0 ? 'hari ini' : days < 21 ? `${days} hari lagi` : days < 45 ? 'sebulan lagi' : `sekitar ${Math.round(days / 30.4)} bulan lagi`;
function p5dt(x, s = 52) { return `<span class="p5-dt" style="--c:${x.c};width:${s}px;height:${s}px"><small>${BLN[x.d.getMonth()]}</small><b>${x.d.getDate()}</b></span>`; }
// kartu buat Beranda / Target. cls = kelas grid (misal 'c4')
function musimCard(cls = '') {
  if (!S) return '';
  const L = musimList(); if (!L.length) return '';
  const x = L.find((m) => m.big && m.days >= 21) || L.find((m) => m.days >= 21) || L[0];
  const est = x.est.v, P = p5per(x, est);
  const t2 = est ? (P.n ? `Sisihin ${rp(P.per)} sebulan dari sekarang biar nggak minus.` : `Siapin ${rp(est)} dari jatah periode ini biar nggak minus.`) : 'Isi perkiraan biar tau sisihin berapa sebulan.';
  return `<a href="#musim" class="card p5-mc ${cls}"><div class="row" style="gap:12px;align-items:flex-start">${p5dt(x, 50)}<div style="flex:1;min-width:0"><p class="cap" style="font-weight:600">Kalender musiman</p><b class="p5-lgc-t">${x.n} ${p5when(x.days)}.</b><p class="cap">${t2}</p></div>${chev5()}</div></a>`;
}
function p5timeline(L, W_, H_ = 132, lanes = 3, labels = true) {
  const T = today(), start = new Date(T.getFullYear(), T.getMonth(), 1), end = addM(start, 13), span = diffD(end, start);
  const X = (d) => 14 + diffD(d, start) / span * (W_ - 28), ax = H_ - 28;
  let s = `<line x1="14" x2="${W_ - 14}" y1="${ax}" y2="${ax}" stroke="var(--on-hero-2)" stroke-width="1.5"/>`;
  for (let m = 0; m <= 12; m++) { const d = addM(start, m), x = X(d); s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${ax - 4}" y2="${ax + 4}" stroke="var(--on-hero-2)"/>`; if (labels || m % 2 === 0) s += `<text x="${(x + (W_ - 28) / 26).toFixed(1)}" y="${H_ - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--on-hero-2)">${BLN[d.getMonth()]}</text>`; }
  const tx = X(T); s += `<circle cx="${tx.toFixed(1)}" cy="${ax}" r="5" fill="var(--on-brand)"/><text x="${tx.toFixed(1)}" y="${ax - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--on-brand)">Hari ini</text>`;
  L.filter((x) => x.d < end).forEach((x, i) => {
    const cx = X(x.d), cy = 18 + (i % lanes) * (lanes > 2 ? 24 : 30), r = 11, flip = cx > W_ - 70;
    s += `<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${cy + r}" y2="${ax}" stroke="var(--on-hero-2)" stroke-dasharray="2 3"/><circle cx="${cx.toFixed(1)}" cy="${cy}" r="${r}" fill="${x.c}" stroke="#fff" stroke-width="2"/>`
      + `<svg x="${(cx - 7).toFixed(1)}" y="${cy - 7}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[x.i] || ''}</svg>`
      + (labels ? `<text x="${(flip ? cx - r - 5 : cx + r + 5).toFixed(1)}" y="${cy + 4}" font-size="13" font-weight="700" fill="var(--on-brand)"${flip ? ' text-anchor="end"' : ''}>${x.sh}</text>` : '');
  });
  return `<svg width="${W_}" height="${H_}" viewBox="0 0 ${W_} ${H_}" role="img" aria-label="Kalender musim setahun ke depan">${s}</svg>`;
}
PAGES.musim = () => {
  p5init();
  const L = musimList(), N = S.notif;
  const hd = head('Kalender musiman', 'Pengeluaran yang datang setahun sekali, biar nggak bikin minus', '', ['Beranda', '#beranda']);
  if (!L.length) return hd + card(emp({ ilu: 'i-kalender', t: 'Belum ada musim kebaca', s: 'Nanti muncul di sini kalau udah deket.', flat: true }));
  const x0 = L.find((m) => m.big && m.days >= 21) || L[0], P0 = p5per(x0, x0.est.v);
  const heroSub = x0.est.v ? (P0.n ? `Sisihin <b style="color:var(--on-brand)">${rp(P0.per)}</b> sebulan mulai sekarang, ${P0.n}x gajian lagi.` : `Siapin <b style="color:var(--on-brand)">${rp(x0.est.v)}</b> dari jatah periode ini.`) : 'Isi perkiraan biayanya, kebaca perlu nyisihin berapa sebulan.';
  const hero = p5blue(`<div class="p5-mh"><div class="hk-flow p5-mk">${hkat({ lebaran: 'k-lebaran', ramadan: 'k-lebaran', iduladha: 'k-lebaran', syawal: 'k-pasangan', besar: 'k-pasangan', natal: 'k-natal', sekolah: 'k-sekolah', libur: 'k-belanja' }[x0.id] || 'k-kalkulator', 124)}<p class="p5-mute" style="font-weight:600">Musim besar berikutnya</p><p class="p5-big">${x0.n} ${p5when(x0.days)}</p><p class="p5-mute">${heroSub}</p></div>`
    + `<div class="p5-tl"><div class="only-l fit">${p5timeline(L, 560)}</div><div class="only-s fit">${p5timeline(L, 330, 124, 3, false)}</div></div></div>`,
  { cls: 'c12', orn: orn.dots('right:0;top:0', 280, 200) + orn.spark('right:30px;top:20px', 12, BLUSH) + orn.spark('left:40%;top:16px', 9, CREAM, .7) });
  const cards = L.slice(0, 6).map((x) => {
    const m = S.musim[x.id] || {}, est = x.est.v, P = p5per(x, est), on = m.remind !== false && N.musim !== false;
    const remindAt = addD(x.d, -61), tgt = m.target && S.targets.find((t) => t.id === m.target);
    const estSrc = x.est.src === 'data' ? `${x.est.m} tahun lalu keluar ${rb(est)} lebih dari biasa.` : x.est.src === 'kamu' ? 'Isian kamu sendiri.' : 'Belum ada catatan tahun lalu. Isi kira-kira aja dulu.';
    const res = est ? (P.n ? `<div class="p5-res">${ic('piggy-bank', 18, 2, ' style="flex:none"')}<span>Sisihin <b>${rp(P.per)}</b> sebulan mulai sekarang<span class="cap"> · ${P.n}x gajian lagi</span></span></div>` : `<div class="p5-res w">${ic('clock', 18, 2, ' style="flex:none"')}<span>Udah deket. Siapin <b>${rp(est)}</b> dari jatah periode ini.</span></div>`) : '';
    const thr = x.thr ? `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('banknote', 15, 2, ' style="flex:none;margin-top:1px;color:var(--positive)"')}<span>THR wajib cair paling lambat H-7, sekitar awal Maret 2027.</span></p>` : '';
    const proBox = UI['mu.pro'] === x.id ? proCard('Tabungan musiman otomatis', 'Gratis cuma 1 target. Di Pro, tiap musim punya tabungan sendiri.', { icon: 'piggy-bank' }) : '';
    const act = tgt ? `<a class="p5-tgt" href="#target-${tgt.id}">${itile(tgt.icon, tgt.color, 32)}<span style="flex:1;min-width:0"><b>Tabungan jalan</b><span class="cap">${rb(tgt.saved)} dari ${rb(tgt.price)}</span></span>${chev5()}</a>`
      : P.n ? `<button type="button" class="btn s sm p5-mk" data-act="p5mtgt" data-id="${x.id}">${ic('piggy-bank', 16, 2)}Bikin tabungan otomatis${isPro() ? '' : ' ' + proBadge()}</button>` : '';
    return `<section class="card p5-ms c6" style="--c:${x.c}"><div class="row" style="gap:12px;align-items:flex-start">${p5dt(x)}<div style="flex:1;min-width:0"><div class="between" style="gap:4px 8px;align-items:flex-start;flex-wrap:wrap"><b style="font-size:17px;line-height:22px">${x.n}</b><span class="badge" style="background:color-mix(in srgb,${x.c} 14%,var(--surface));color:color-mix(in srgb,${x.c} 68%,var(--ink));flex:none">${p5when(x.days)}</span></div><p class="cap">${x.when(x.d)}</p></div></div>`
      + `<p class="cap" style="color:var(--ink-2)">${x.s}</p>`
      + `<div style="display:grid;gap:6px"><span class="lbl" style="margin:0">Perkiraan biaya</span>${mon5('mu.' + x.id, est, 'p5nop', { id: x.id, label: 'Perkiraan biaya ' + x.n, ph: 'Isi kira-kira', enter: 'p5mest' })}`
        + live('mu-' + x.id, () => numIn(val('mu.' + x.id)) === (est || 0) ? `<p class="cap">${estSrc}</p>`
          : `<div class="p5-msave"><p class="cap">Belum kesimpen</p><div class="row" style="gap:8px"><button type="button" class="btn s sm" data-act="p5mbatal" data-id="${x.id}" data-v="${est || ''}">Batal</button><button type="button" class="btn p sm" data-act="p5mest" data-id="${x.id}">${ic('check', 16, 2.4)}Simpan</button></div></div>`) + `</div>${res}${thr}`
      + `<div class="between p5-mrow"><div style="min-width:0"><b style="font-size:14px">Ingetin 2 bulan sebelumnya</b><p class="cap">${diffD(remindAt, today()) > 0 ? `Tanggal ${dm(remindAt)}` : 'Udah lewat, ini udah deket'}${N.musim === false ? ' · semua pengingat musiman lagi mati' : ''}</p></div>${sw(on, 'p5mrem', 'Ingetin ' + x.n, { id: x.id })}</div>${(() => { const a9 = typeof p9MusimAcara === 'function' ? p9MusimAcara(x) : ''; return act || a9 ? `<div class="p5-macts">${act}${a9}</div>` : ''; })()}${proBox}</section>`;
  }).join('');
  const foot = `<div class="c12 p5-legal">${ic('info', 16, 2)}<p>Tanggal Ramadan sama Lebaran masih perkiraan, pastinya nunggu sidang isbat.</p></div>`;
  const rest = L.slice(6);
  const later = rest.length ? card(ct('Nanti lagi', `<span class="cap">${rest.length} musim lagi sampai ${BULAN[rest[rest.length - 1].d.getMonth()]} ${rest[rest.length - 1].d.getFullYear()}</span>`)
    + `<div class="p5-ml">${rest.map((x) => `<div class="p5-mli">${p5dt(x, 44)}<div style="min-width:0"><b>${x.n}</b><p class="cap">${x.when(x.d)}</p></div><span class="badge n">${p5when(x.days)}</span></div>`).join('')}</div>`, 'c12') : '';
  return hd + `<div class="g12">${hero}${cards}${later}${foot}</div>`;
};
// perkiraan biaya musim: nggak kesimpen otomatis, harus pencet Simpan (atau Enter)
ACT.p5mest = (el) => { const id = el.dataset.id, k = 'mu.' + id, n = numIn(val(k)); const prev = S.musim[id] ? S.musim[id].est : undefined;
  S.musim[id] = { ...(S.musim[id] || {}), est: n }; UI[k] = n ? String(n) : ''; save();
  toast(n ? `Perkiraan ${rp(n)} kesimpen` : 'Perkiraan biayanya dikosongin', () => { S.musim[id].est = prev; UI[k] = prev ? String(prev) : ''; }, 'piggy-bank'); return 'render'; };
ACT.p5mbatal = (el) => { const k = 'mu.' + el.dataset.id; UI[k] = el.dataset.v || ''; const i = document.querySelector(`[data-in="${k}"]`); if (i) i.value = fmtIn(numIn(UI[k])); refreshLive(); };
ACT.p5mrem = (el) => { const id = el.dataset.id; S.musim[id] = { ...(S.musim[id] || {}), remind: el.checked }; if (el.checked && S.notif.musim === false) S.notif.musim = true; save(); toast(el.checked ? 'Diingetin 2 bulan sebelumnya' : 'Pengingatnya dimatiin', null, 'bell'); return 'render'; };
ACT.p5mtgt = (el) => {
  const x = musimList().find((m) => m.id === el.dataset.id); if (!x) return;
  const est = x.est.v; if (!est) { toast('Isi perkiraan biayanya dulu ya', null, 'circle-alert'); document.querySelector(`[data-in="mu.${x.id}"]`)?.focus(); return; }
  if (!canAdd('target')) { UI['mu.pro'] = UI['mu.pro'] === x.id ? null : x.id; return 'render'; }
  const P = p5per(x, est);
  const t = { id: 'm' + uid(), name: `${x.n} ${x.d.getFullYear()}`, icon: x.i, color: x.c, price: est, saved: 0, start: iso(today()), due: iso(x.d), monthly: P.per, reserved: 0, place: '', deps: [], musim: x.id, auto: isPro() };
  S.targets.push(t); S.musim[x.id] = { ...(S.musim[x.id] || {}), target: t.id, est }; save();
  toast(`Target ${esc(t.name)} jadi. ${isPro() ? 'Disisihin' : 'Sisihin'} ${rp(P.per)} tiap gajian`, () => { S.targets = S.targets.filter((z) => z.id !== t.id); delete S.musim[x.id].target; }, 'piggy-bank');
  return 'render';
};

// ---------- Mode berdua (Pro) ----------
const P5_DUO_ACT = [[0, '18.20', 'belanja', 'Belanja sayur', 85000], [1, '07.45', 'transport', 'Bensin motor', 30000], [2, '20.10', 'tagihan', 'Token listrik', 200000], [3, '12.30', 'makan', 'Makan siang bareng', 64000]];
PAGES.berdua = () => {
  p5init();
  const D = S.duo, me = S.user.name, pro = isPro(), pn = D.name || 'pasanganmu';
  const av = (t, b, s = 56) => `<span class="p5-av${b ? ' b' : ''}" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${t}</span>`;
  const sim = `<div class="p5-sim c12">${ic('flask-conical', 18, 2, ' style="flex:none"')}<p><b>Segera nyala.</b> Undanganmu disimpen, kekirim begitu akun online dibuka.</p></div>`;
  const title = D.status === 'on' && pro ? `${esc(me)} & ${esc(D.name)}, ngatur bareng` : D.status === 'pending' && pro ? `Nunggu ${esc(D.name || 'pasanganmu')} gabung` : 'Atur uang bareng, tetap punya ruang sendiri';
  const hero = p5blue(`<div class="p5-dh"><div style="display:grid;gap:8px;align-content:start;min-width:0"><div class="row" style="gap:8px"><p class="p5-mute" style="font-weight:600">Mode berdua</p><span class="badge pro">Pro</span></div><p class="p5-big">${title}</p><p class="p5-mute">Yang bareng keliatan berdua, dompet pribadi tetap privat.</p></div>`
    + `<div class="p5-duoill">${ilu('k-pasangan', 180, { cls: 'p5-kp', eager: 1 })}<span class="p5-pair big">${av(esc(me[0] || '?'), false, 72)}${av(D.status === 'on' && pro ? esc(D.name[0] || '?') : ic('plus', 26, 2.4), true, 72)}</span><span class="p5-shared" style="${GLASS}">${ic('wallet', 18, 2)}Dompet bareng</span></div></div>`,
  { cls: 'c12 p5-kph', orn: orn.dots('right:0;top:0', 300, 220) + orn.rings('right:-50px;top:-60px', 220) + orn.spark('right:84px;top:10px', 12, BLUSH) });
  const feats = [['wallet', '#0B8A80', 'Dompet bareng', 'Saldo sama catatannya kelihatan berdua. Yang nyatet keliatan namanya'], ['chart-pie', '#E8590C', 'Budget keluarga', 'Makan, belanja bulanan, tagihan rumah, anak. Satu budget buat berdua'], ['target', '#D9447E', 'Target bareng', 'Setoran dari kalian berdua masuk ke satu target'], ['lock', '#2B8A3E', 'Dompet pribadi tetap privat', 'Jajan sama saldo pribadi nggak kelihatan sama pasangan']];
  const featC = card(ct('Yang kebuka berdua') + feats.map(([i, c, t, s]) => `<div class="row" style="gap:12px;align-items:flex-start">${stile(i, c, 36)}<div style="min-width:0"><b>${t}</b><p class="cap">${s}</p></div></div>`).join(''), pro ? '' : 'c7');
  if (!pro) return head('Mode berdua', 'Budgeting bareng pasangan', '', ['Akun', '#akun']) + `<div class="g12">${hero}${featC}<div class="c5 p5-col">${proCard('Mode berdua', 'Undang pasangan, pilih apa aja yang dibagi.', { icon: 'users' })}</div>${sim}</div>`;
  if (D.status === 'on') return head('Mode berdua', 'Budgeting bareng pasangan', '', ['Akun', '#akun']) + duoOnPage(D);
  let main;
  if (D.status === 'none') {
    main = card(ct('Undang pasangan') + `<p class="cap">Kami kirim undangan ke emailnya. Begitu diterima, kalian bisa liat yang dibagi.</p>`
      + `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end"><label class="inp" style="flex:1;min-width:200px">${ic('mail', 18, 2, ' style="color:var(--ink-3)"')}<input class="fi" type="email" data-in="du.email" data-enter="p5inv" value="${esc(val('du.email', ''))}" placeholder="Email pasanganmu" autocomplete="off" aria-label="Email pasangan"></label>${btn('Kirim undangan', 'p', { act: 'p5inv', icon: 'send', is: 18 })}</div>`
      + `<div class="p5-or"><span>atau</span></div>${btn('Salin link undangan', 's', { act: 'p5link', icon: 'link', is: 18 })}`, '');
  } else if (D.status === 'pending') {
    main = card(ct(`Undangan kekirim ${badge('Nunggu', 'w')}`, '<button type="button" class="p5-lnk" data-act="p5leave">Batalin</button>') + `<div class="row" style="gap:12px">${av(ic('mail', 22, 2), true, 48)}<div style="min-width:0;flex:1"><b>${esc(D.email || 'Lewat link undangan')}</b><p class="cap">Dikirim ${relDay(D.sent || iso(today())).toLowerCase()}. Begitu nerima, langsung kelihatan di sini.</p></div></div>`
      + `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${btn('Salin link', 's sm', { act: 'p5link', icon: 'link', is: 16 })}${btn('Kirim ulang', 's sm', { act: 'p5resend', icon: 'send', is: 16 })}</div>`
      + (isDemo() ? `<div class="p5-note">${ic('flask-conical', 18, 2, ' style="flex:none"')}<div style="flex:1;min-width:0;display:grid"><p class="cap" style="color:var(--ink)">Data contoh, undangannya nggak kekirim ke siapa-siapa.</p><div class="row" style="gap:8px;margin-top:8px;justify-content:flex-end;flex-wrap:wrap">${btn(`Liat dari sisi ${esc(pn)}`, 's sm', { href: '#undangan' })}${btn(`Coba: ${esc(pn)} nerima`, 'p sm', { act: 'p5acc' })}</div></div></div>` : ''), 'p5-inv');
  } else {
    const mem = (a, b, n, r, s) => `<div class="li">${av(a, b, 44)}<div class="m"><b>${n}</b><span>${s}</span></div>${badge(r, b ? 'n' : 'ok')}</div>`;
    main = card(ct('Anggota', `<span class="cap">Sejak ${dm(D.since || today())}</span>`) + lst(mem(esc(me[0] || '?'), false, esc(me) + ' (kamu)', 'Pemilik', 'Bisa ngatur yang dibagi') + mem(esc(D.name[0] || '?'), true, esc(D.name), 'Anggota', `${esc(D.email || '')}${D.email ? ' · ' : ''}Bisa nyatet ke yang dibagi`))
      + btn('Keluar dari mode berdua', 'g', { act: 'p5leave', style: 'justify-self:end' }), '');
  }
  const chips = (list, sel, k) => `<div class="p5-pills" style="padding:0 0 10px 46px">${list.map(([id, t, lead]) => `<button type="button" class="pill chip${sel.includes(id) ? ' on5' : ''}" data-act="p5duoPick" data-k="${k}" data-id="${id}" aria-pressed="${sel.includes(id)}">${lead}${esc(t)}${sel.includes(id) ? ic('check', 14, 2.6) : ''}</button>`).join('')}</div>`;
  const share = card(ct('Yang dibagi', '<span class="cap">Bisa diubah kapan aja</span>') + lst(
    row5('wallet', '#0B8A80', 'Dompet bareng', 'Pilih dompet yang kelihatan berdua', sw(D.share.dompet, 'p5share', 'Dompet bareng', { k: 'dompet' })))
    + (D.share.dompet ? chips(S.wallets.map((w) => [w.id, w.name, wlogo(w.id, 22, 7)]), D.wallets, 'wallets') : '')
    + lst(row5('chart-pie', '#E8590C', 'Budget keluarga', 'Makan, belanja bulanan, tagihan rumah, anak', sw(D.share.budget, 'p5share', 'Budget keluarga', { k: 'budget' }))
      + row5('target', '#D9447E', 'Target bareng', 'Setoran berdua masuk ke satu target', sw(D.share.target, 'p5share', 'Target bareng', { k: 'target' })))
    + (D.share.target && S.targets.length ? chips(S.targets.map((t) => [t.id, t.name, itile(t.icon, t.color, 22)]), D.targets, 'targets') : '')
    + `<div class="p5-note">${ic('lock', 18, 2, ' style="flex:none;color:var(--positive)"')}<p class="cap" style="color:var(--ink)">${S.wallets.length - D.wallets.length} dompet lain tetap privat, ${esc(D.status === 'on' ? D.name : 'pasanganmu')} nggak bisa liat isinya.</p></div>`, '');
  let feed = '';
  if (D.status === 'on') {
    const wn = W(D.wallets[0])?.name || 'Dompet bareng', tg = S.targets.find((t) => D.targets.includes(t.id));
    const items = P5_DUO_ACT.map(([d, t, c, n, a]) => { const dd = addD(today(), -d); const [h, mi] = t.split('.'); dd.setHours(+h, +mi); return { d: dd, c, n, a, w: wn }; });
    if (tg) { const dd = addD(today(), -1); dd.setHours(19, 30); items.splice(2, 0, { d: dd, c: 'save', n: `Setor ke ${tg.name}`, a: 250000, w: tg.name, save: true }); }
    feed = card(ct('Baru dicatat berdua', '<span class="cap">Dari yang dibagi aja</span>') + lst(items.map((x) => `<div class="li"><span class="p5-fl">${x.save ? itile('piggy-bank', tg.color, 40) : tile(x.c, 40)}<span class="p5-av b" style="width:20px;height:20px;font-size:12px">${esc(D.name[0] || '?')}</span></span><div class="m"><b>${esc(x.n)}</b><span>Dicatat sama ${esc(D.name)} · ${relDay(x.d)}, ${hm(x.d)} · ${esc(x.w)}</span></div><span class="v num ${x.save ? '' : 'out'}">${x.save ? '' : '-'}${rp(x.a)}</span></div>`).join('')), '');
  }
  const ex = D.status === 'on' ? duoExtra(D) : null; // fase 2: tagihan bareng, cara bagi, selisih
  const kunci = D.status !== 'on' && typeof kunciCard === 'function' ? kunciCard('duo', { cls: '' }) : ''; // langkah kata kunci bareng (pages11.js)
  return head('Mode berdua', 'Budgeting bareng pasangan', '', ['Akun', '#akun']) + `<div class="g12">${hero}<div class="c7 p5-col">${main}${kunci}${ex ? ex.sel + ex.tag : ''}${feed}</div><div class="c5 p5-col">${ex ? ex.bagi : ''}${share}${ex ? ex.priv : featC}</div>${D.status === 'on' ? '' : sim}</div>`;
};
// ---------- Mode berdua fase 2: tagihan bareng, cara bagi, selisih antar kalian ----------
// Mode berdua udah nyala: saldo masing-masing di hero, terus per baris: selisih + tagihan, catatan + cara bagi, yang dibagi, yang tetap privat
function duoOnPage(D) {
  duoInit(D);
  const me = esc(S.user.name), pn = esc(D.name), p = duoPct(D), sel = duoSelisih(D), owe = sel > 500, due = sel < -500;
  const mi = esc(S.user.name[0] || '?'), li = esc(D.name[0] || '?');
  const av = (t, b, s) => `<span class="p5-av${b ? ' b' : ''}" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${t}</span>`;
  // hero cuma nunjukin yang emang dibagi: saldo pribadi masing-masing tetap privat
  const shW = D.share.dompet ? D.wallets.map(W).filter(Boolean) : [], shBal = shW.reduce((a, w) => a + w.bal, 0);
  const shT = D.share.target ? S.targets.filter((t) => D.targets.includes(t.id)) : [], tagSum = D.tagihan.reduce((a, t) => a + t.a, 0);
  const ot = (lead, l, v) => `<div class="p5-ot" style="${GLASS}">${lead}<div><span>${l}</span><b class="num">${v}</b></div></div>`;
  const hero = p5blue(`<div class="p5-oh"><div class="p5-oh-t"><div class="row" style="gap:8px"><p class="p5-mute" style="font-weight:600">Mode berdua</p><span class="badge pro">Pro</span></div><p class="p5-big">${me} & ${pn}</p><p class="p5-mute">Ngatur bareng sejak ${dm(D.since || today())}.</p></div>${ilu('k-pasangan', 150, { cls: 'p5-onk', eager: 1 })}</div>`
    + `<div class="p5-ots">${ot(`<span class="p5-oti">${ic('wallet', 17, 2.2)}</span>`, 'Dompet bareng', shW.length ? rb(shBal) : 'Belum ada')}${ot(`<span class="p5-oti">${ic('receipt', 17, 2.2)}</span>`, 'Tagihan bulan ini', rb(tagSum))}${ot(shT.length ? `<span class="p5-oti">${ic('target', 17, 2.2)}</span>` : `<span class="p5-oti">${ic('chart-pie', 17, 2.2)}</span>`, shT.length ? 'Target bareng' : 'Bagianmu', shT.length ? rb(shT.reduce((a, t) => a + t.saved, 0)) : `${p}%`)}</div>`,
  { cls: 'c12 p5-on', orn: orn.dots('right:0;top:0', 300, 220) + orn.rings('right:-50px;top:-60px', 220) + orn.spark('right:84px;top:10px', 12, BLUSH) });
  // selisih: timbangan. Yang nalangin lebih berat, sisinya turun. Impas = rata
  const amt = owe ? sel : due ? -sel : 0;
  const paidBy = (who) => D.tagihan.filter((t) => t.paid === who).reduce((a, t) => a + t.a, 0);
  const tilt = owe ? 8 : due ? -8 : 0;
  const pillT = owe ? `Kamu kurang ke ${pn}` : due ? `${pn} kurang ke kamu` : 'Udah seimbang';
  const selC = card(ct('Selisih tagihan', `<span class="cap">Bagi ${p} : ${100 - p}</span>`)
    + `<div class="p5-ss${amt ? '' : ' ok'}" style="--t:${tilt}deg" role="img" aria-label="${pillT}${amt ? ' ' + rp(amt) : ''}">`
    + `<div class="p5-ss-amt"><b class="num">${amt ? rp(amt) : ic('check', 26, 2.6)}</b><span>${pillT}</span></div>`
    + `<div class="p5-ss-arm"><i class="p5-ss-bar"></i>${av(mi, false, 46)}${av(li, true, 46)}</div><i class="p5-ss-piv"></i><i class="p5-ss-gnd"></i></div>`
    + `<div class="p5-ss-st"><div><span>Kamu udah bayar</span><b class="num">${rb(paidBy('aku'))}</b></div><div><span>${pn} udah bayar</span><b class="num">${rb(paidBy('dia'))}</b></div></div>`
    + (owe || due ? `<div class="row" style="justify-content:flex-end;margin-top:auto">${owe ? btn(`Lunasin ${rb(amt)}`, 'p', { act: 'p5settle', icon: 'check', is: 18 }) : btn(`Ingetin ${pn}`, 's', { act: 'p5remind', icon: 'bell', is: 18 })}</div>` : ''), 'c5 p5-selc');
  // tagihan bareng: tiap tagihan ada batang bagianmu vs bagian pasangan
  const lead = (t) => t.brand ? logo(t.brand, 40, 12) : itile(t.icon || 'receipt', '#257de0', 40);
  const st = (t) => t.paid === 'dia' ? badge(`Dibayar ${pn}`, 'n') : t.paid === 'aku' ? badge('Kamu yang bayar', 'ok') : t.paid === 'lunas' ? badge('Lunas', 'ok', 'check') : badge('Belum dibayar', 'w');
  const tagC = card(ct('Tagihan bareng', `<a class="brand" href="#berdua-tagihan" style="font-weight:600">+ Tambah</a>`)
    + `<div class="p5-tbs">${D.tagihan.map((t) => `<div class="p5-tb">${lead(t)}<div class="p5-tb-m"><div class="between"><b>${esc(t.n)}</b><b class="num">${rp(t.a)}</b></div><div class="p5-split" style="grid-template-columns:${p}fr ${100 - p}fr" aria-hidden="true"><span></span><span></span></div><div class="between p5-tb-s"><span class="cap">Tgl ${t.day} · kamu <b class="num" style="color:var(--ink)">${rb(t.a * p / 100)}</b></span>${st(t)}</div></div></div>`).join('')}</div>`
    + `<p class="cap row" style="gap:6px;margin-top:auto">${ic('lock', 15, 2)}<span>Bagianmu dikunci dari jatahmu.</span></p>`, 'c7');
  // catatan pasangan di yang dibagi
  const wn = W(D.wallets[0])?.name || 'Dompet bareng', tg = S.targets.find((t) => D.targets.includes(t.id));
  const items = P5_DUO_ACT.map(([d, t, c, n, a]) => { const dd = addD(today(), -d); const [h, m] = t.split('.'); dd.setHours(+h, +m); return { d: dd, c, n, a, w: wn }; });
  if (tg) { const dd = addD(today(), -1); dd.setHours(19, 30); items.splice(1, 0, { d: dd, n: `Setor ke ${tg.name}`, a: 250000, w: tg.name, save: true }); }
  const feed = card(ct('Baru dicatat berdua', '<span class="cap">Dari yang dibagi</span>') + lst(items.slice(0, 4).map((x) => `<div class="li"><span class="p5-fl">${x.save ? itile('piggy-bank', tg.color, 40) : tile(x.c, 40)}<span class="p5-av b" style="width:20px;height:20px;font-size:12px">${li}</span></span><div class="m"><b>${esc(x.n)}</b><span>${pn} · ${relDay(x.d)}, ${hm(x.d)}</span></div><span class="v num ${x.save ? 'in' : 'out'}">${x.save ? '+' : '-'}${rb(x.a)}</span></div>`).join('')), 'c7');
  // cara bagi: dua persen gede + satu batang
  const opt = [['rata', 'Rata'], ['persen', 'Persen'], ['gaji', 'Sesuai gaji']].map(([m, t]) => pill(t, D.bagi === m, 'p5bagi', { m })).join('');
  const bagi = card(ct('Cara bagi') + `<div class="row" style="gap:6px;flex-wrap:wrap">${opt}</div>`
    + `<div class="p5-rat"><div class="p5-rat-p">${av(mi, false, 36)}<div><b class="num">${p}%</b><span>${me}</span></div></div><div class="p5-rat-p r"><div><b class="num">${100 - p}%</b><span>${pn}</span></div>${av(li, true, 36)}</div></div>`
    + `<div class="p5-split big" style="grid-template-columns:${p}fr ${100 - p}fr" aria-hidden="true"><span></span><span></span></div>`
    + (D.bagi === 'persen' ? fld('Bagianmu', selectBox('du.pct', [50, 55, 60, 65, 70, 75, 80, 85, 90].map((v) => [v, `${v} : ${100 - v}`]), D.pct || 50, 'Persen bagianmu', 'p5pct')) : '')
    + `<p class="cap" style="margin-top:auto">${D.bagi === 'gaji' ? 'Dari rasio pemasukan, nominalnya nggak keliatan.' : D.bagi === 'rata' ? 'Semua tagihan bareng dibagi dua.' : 'Kalian tentuin sendiri bagiannya.'}</p>`, 'c5');
  // yang dibagi: 4 tile, tiap tile ada saklar
  const chips = (list, sel_, k) => `<div class="p5-pills">${list.map(([id, t, l]) => `<button type="button" class="pill chip${sel_.includes(id) ? ' on5' : ''}" data-act="p5duoPick" data-k="${k}" data-id="${id}" aria-pressed="${sel_.includes(id)}">${l}${esc(t)}${sel_.includes(id) ? ic('check', 14, 2.6) : ''}</button>`).join('')}</div>`;
  const sh = (i, c, t, s, k, on, extra = '') => `<div class="p5-sh${on ? '' : ' off'}"><div class="p5-sh-h">${stile(i, c, 36)}<div style="min-width:0;flex:1"><b>${t}</b><p class="cap">${s}</p></div>${sw(on, 'p5share', t, { k })}</div>${on ? extra : ''}</div>`;
  const share = card(ct('Yang dibagi', `<span class="cap">${S.wallets.length - D.wallets.length} dompet lain tetap privat</span>`) + `<div class="p5-shs">`
    + sh('wallet', '#0B8A80', 'Dompet bareng', 'Saldo sama catatannya keliatan berdua', 'dompet', D.share.dompet, chips(S.wallets.map((w) => [w.id, w.name, wlogo(w.id, 22, 7)]), D.wallets, 'wallets'))
    + sh('target', '#D9447E', 'Target bareng', 'Setoran berdua masuk ke satu target', 'target', D.share.target, S.targets.length ? chips(S.targets.map((t) => [t.id, t.name, itile(t.icon, t.color, 22)]), D.targets, 'targets') : '')
    + sh('chart-pie', '#E8590C', 'Budget keluarga', 'Makan, belanja bulanan, tagihan rumah', 'budget', D.share.budget)
    + `</div>`, 'c12');
  const priv = card(ct('Tetap privat') + `<div class="p5-pv">${[['gauge', 'Jatah harianmu'], ['banknote', 'Gaji dan pemasukan'], ['landmark', 'Kekayaan bersih'], ['wallet', 'Saldo dompet pribadi']].map(([i, t]) => `<span class="p5-pv-i">${ic(i, 16, 2.2)}${t}</span>`).join('')}</div>`
    + `<div class="row p5-pv-f"><p class="cap">${pn} ikut kebuka pakai Pro-mu. Kalau Pro berhenti, yang bareng jadi baca-saja.</p>${btn('Keluar dari mode berdua', 'g', { act: 'p5leave' })}</div>`, 'c12');
  return `<div class="g12">${hero}${selC}${tagC}${feed}${bagi}${share}${priv}</div>`;
}
function duoInit(D) {
  if (D.tagihan) return;
  const fam = S.persona === 'fajar';
  D.bagi = 'gaji'; D.pct = 85; D.inc2 = 2000000; // pemasukan pasangan cuma dipakai buat rasio, nggak pernah ditampilin
  D.tagihan = fam ? [{ id: 'tb1', n: 'Listrik', brand: 'pln', a: 450000, day: 20, paid: 'dia' }, { id: 'tb2', n: 'Internet rumah', icon: 'wifi', a: 350000, day: 22, paid: '' }, { id: 'tb3', n: 'Cicilan motor', icon: 'bike', a: 1100000, day: 26, paid: '' }]
    : [{ id: 'tb1', n: 'Listrik', brand: 'pln', a: 300000, day: 20, paid: 'dia' }, { id: 'tb2', n: 'Internet', icon: 'wifi', a: 350000, day: 22, paid: '' }];
}
const duoPct = (D) => D.bagi === 'rata' ? 50 : D.bagi === 'gaji' ? Math.round((S.user.income || 0) / Math.max(1, (S.user.income || 0) + (D.inc2 || 0)) * 100) : (D.pct || 50);
function duoSelisih(D) { // + = kamu kurang ke pasangan, - = pasangan kurang ke kamu
  const m = duoPct(D) / 100;
  return D.tagihan.reduce((a, t) => a + (t.paid === 'dia' ? t.a * m : t.paid === 'aku' ? -t.a * (1 - m) : 0), 0);
}
function duoExtra(D) {
  duoInit(D);
  const pn = esc(D.name || 'Pasanganmu'), me = esc(S.user.name), p = duoPct(D), sel = duoSelisih(D);
  const lead = (t) => t.brand ? logo(t.brand, 40, 12) : itile(t.icon || 'receipt', '#257de0', 40);
  const st = (t) => t.paid === 'dia' ? badge(`Dibayar ${pn}`, 'n') : t.paid === 'aku' ? badge('Kamu yang bayar', 'ok') : t.paid === 'lunas' ? badge('Selisih lunas', 'ok', 'check') : badge('Belum dibayar', 'w');
  const tag = card(ct('Tagihan bareng', `<a class="brand" href="#berdua-tagihan" style="font-weight:600">+ Tambah</a>`)
    + lst(D.tagihan.map((t) => `<div class="li">${lead(t)}<div class="m"><b>${esc(t.n)}</b><span>Tiap tanggal ${t.day} · bagianmu <b style="color:var(--ink)">${rb(t.a * p / 100)}</b></span></div><div style="display:grid;gap:4px;justify-items:end"><span class="v num">${rp(t.a)}</span>${st(t)}</div></div>`).join(''))
    + `<p class="cap row" style="gap:6px">${ic('lock', 15, 2)}<span>Bagianmu (${p}%) dikunci dari jatahmu, bagian ${pn} dari jatahnya.</span></p>`, '');
  const owe = sel > 500, due = sel < -500;
  const selC = card(`<div class="row between" style="align-items:flex-start;gap:12px"><div style="min-width:0"><p class="lbl" style="margin:0 0 4px">Selisih antar kalian</p>`
    + `<p class="num" style="font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.15">${owe ? rp(sel) : due ? rp(-sel) : 'Rp0'}</p>`
    + `<p class="cap" style="margin-top:4px">${owe ? `Kamu kurang segini ke ${pn}` : due ? `${pn} kurang segini ke kamu` : 'Udah impas, nggak ada yang kurang'}</p></div>`
    + `<span class="p5-pair">${`<span class="p5-av" style="width:40px;height:40px;font-size:16px">${me[0] || '?'}</span><span class="p5-av b" style="width:40px;height:40px;font-size:16px">${pn[0] || '?'}</span>`}</span></div>`
    + (owe || due ? lst(D.tagihan.filter((t) => t.paid === 'dia' || t.paid === 'aku').map((t) => `<div class="li" style="min-height:0;padding:8px 0"><div class="m"><b style="font-size:15px">${esc(t.n)} dibayar ${t.paid === 'dia' ? pn : 'kamu'}</b><span>${rp(t.a)} · ${t.paid === 'dia' ? `bagianmu ${p}%` : `bagian ${pn} ${100 - p}%`}</span></div><span class="v num">${rp(t.a * (t.paid === 'dia' ? p : 100 - p) / 100)}</span></div>`).join(''))
      + `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${owe ? btn('Lunasin selisih', 'p', { act: 'p5settle', icon: 'check', is: 18 }) : btn(`Ingetin ${pn}`, 's', { act: 'p5remind', icon: 'bell', is: 18 })}</div>` : ''), '');
  const opt = [['rata', 'Rata'], ['persen', 'Persen'], ['gaji', 'Sesuai gaji']].map(([m, t]) => pill(t, D.bagi === m, 'p5bagi', { m })).join('');
  const bagi = card(ct('Cara bagi') + `<div class="row" style="gap:6px;flex-wrap:wrap">${opt}</div>`
    + `<div style="display:grid;grid-template-columns:${p}fr ${100 - p}fr;gap:4px;height:12px;border-radius:99px;overflow:hidden"><span style="background:var(--brand)"></span><span style="background:var(--chart-2,#eac6b8)"></span></div>`
    + `<div class="row between"><span class="row" style="gap:8px"><span class="dot" style="--c:var(--brand)"></span><b>${me} ${p}</b></span><span class="row" style="gap:8px"><b>${pn} ${100 - p}</b><span class="dot" style="--c:var(--chart-2,#eac6b8)"></span></span></div>`
    + (D.bagi === 'persen' ? fld('Bagianmu', selectBox('du.pct', [50, 55, 60, 65, 70, 75, 80, 85, 90].map((v) => [v, `${v} : ${100 - v}`]), D.pct || 50, 'Persen bagianmu', 'p5pct')) : '')
    + `<p class="cap">${D.bagi === 'gaji' ? 'Dari pemasukan kalian berdua. Yang keliatan cuma rasionya, bukan nominal.' : D.bagi === 'rata' ? 'Semua tagihan bareng dibagi dua sama rata.' : 'Kalian tentuin sendiri bagian masing-masing.'}</p>`, '');
  const priv = card(ct('Yang nggak pernah kelihatan') + [['gauge', 'Jatah harianmu'], ['banknote', 'Gaji dan pemasukanmu'], ['landmark', 'Kekayaan bersih'], ['wallet', 'Dompet sama catatan pribadi']].map(([i, t]) => `<div class="row" style="gap:12px">${stile(i, '#2B8A3E', 32)}<b style="font-weight:600">${t}</b></div>`).join('')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>${pn} ikut kebuka pakai Pro-mu. Kalau Pro berhenti, item bareng jadi baca-saja.</span></p>`, '');
  return { tag, sel: selC, bagi, priv };
}
// ---------- Mode berdua setelah diterima: kebawa ke halaman lain ----------
const duoOn = () => !!(S && S.duo && S.duo.status === 'on' && isPro());
const duoW = (id) => duoOn() && S.duo.share.dompet && S.duo.wallets.includes(id);
const duoT = (id) => duoOn() && S.duo.share.target && S.duo.targets.includes(id);
const duoPair = (s = 32) => `<span class="p5-pair"><span class="p5-av" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${esc(S.user.name[0] || '?')}</span><span class="p5-av b" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${esc((S.duo.name || '?')[0])}</span></span>`;
const duoChip = (w) => `<span class="p5-bc${w ? ' w' : ''}" title="Dibagi sama ${esc(S.duo.name)}">${duoPair(20)}<span>Bareng ${esc(S.duo.name)}</span></span>`;
// Beranda: satu kartu ringkas. Dompet bareng, yang terakhir dicatat pasangan, selisih tagihan
function duoBerandaCard() {
  if (!duoOn()) return '';
  const D = S.duo; duoInit(D);
  const pn = esc(D.name), ws = D.wallets.map(W).filter(Boolean), bal = ws.reduce((a, w) => a + w.bal, 0), sel = duoSelisih(D);
  const [d, t, c, n, a] = P5_DUO_ACT[0], dd = addD(today(), -d); dd.setHours(...t.split('.').map(Number));
  const owe = sel > 500, due = sel < -500;
  const selT = owe ? `Kamu kurang <b class="num">${rb(sel)}</b> ke ${pn}` : due ? `${pn} kurang <b class="num">${rb(-sel)}</b> ke kamu` : 'Tagihan bareng impas';
  return `<a class="p5-blue p5-db" href="#berdua" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 120) + orn.rings('right:-40px;top:-70px', 170) + orn.spark('right:38%;top:10px', 10, BLUSH)}`
    + `<div class="p5-db-a">${duoPair(46)}<div style="min-width:0"><b>Berdua sama ${pn}</b><p class="cap">${ws.length ? `${esc(ws.map((w) => w.name).join(', '))} · <b class="num">${rb(bal)}</b>` : 'Belum ada dompet bareng'}</p></div></div>`
    + `<div class="p5-db-b"><span class="p5-fl">${tile(c, 36)}<span class="p5-av b" style="width:18px;height:18px;font-size:11px">${esc(D.name[0])}</span></span><div style="min-width:0"><b>${esc(n)}</b><p class="cap">${pn} · ${relDay(dd)}, ${hm(dd)}</p></div><span class="num" style="font-weight:700;white-space:nowrap">-${rb(a)}</span></div>`
    + `<div class="p5-db-c"><span class="p5-db-sel${owe ? ' w' : ''}">${ic(owe ? 'arrow-up-right' : due ? 'arrow-down-left' : 'check', 15, 2.4)}<span>${selT}</span></span>${ic('chevron-right', 18, 2, ' style="flex:none;opacity:.8"')}</div></a>`;
}
// Halaman undangan dari sisi pasangan: apa yang kebuka, apa yang tetap privat, Tolak / Gabung
PAGES.undangan = () => {
  p5init();
  const D = S.duo, me = esc(S.user.name), pn = esc(D.name || 'Laras');
  if (D.status !== 'pending') return head('Undangan', '', '', ['Mode berdua', '#berdua']) + `<div class="g12"><div class="c7">${card(emp({ ilu: D.status === 'on' ? 'k-pasangan' : 'k-cari', t: D.status === 'on' ? 'Undangannya udah diterima' : 'Undangannya udah nggak berlaku', s: D.status === 'on' ? `${pn} udah gabung.` : 'Minta link baru ke yang ngundang.', act: [btn('Buka Mode berdua', 's sm', { href: '#berdua' })], flat: true }))}</div></div>`;
  const ws = (D.share.dompet ? D.wallets : []).map(W).filter(Boolean), ts = (D.share.target ? D.targets : []).map((id) => S.targets.find((t) => t.id === id)).filter(Boolean);
  const open = [...ws.map((w) => [wlogo(w.id, 36, 10), esc(w.name), 'Saldo sama catatannya']), ...(D.share.budget ? [[stile('chart-pie', '#E8590C', 36), 'Budget keluarga', 'Makan, belanja bulanan, tagihan rumah']] : []), ...ts.map((t) => [itile(t.icon, t.color, 36), esc(t.name), 'Setoran kalian masuk ke sini'])];
  const hero = p5blue(`<div class="p5-uh"><div style="display:grid;gap:8px;align-content:start;min-width:0"><p class="p5-mute" style="font-weight:600">Undangan mode berdua</p><p class="p5-big">${me} ngajak kamu gabung</p><p class="p5-mute">Ngatur uang bareng, dompetmu sendiri tetap privat.</p></div>${ilu('k-pasangan', 150, { cls: 'p5-uk', eager: 1 })}</div>`, { cls: 'c12' });
  const openC = card(ct('Yang kebuka berdua', `<span class="cap">${open.length} hal</span>`) + lst(open.map(([l, t, s]) => `<div class="li">${l}<div class="m"><b>${t}</b><span>${s}</span></div></div>`).join('')), 'c7');
  const privC = card(ct('Tetap punyamu sendiri') + [['gauge', 'Jatah harian'], ['banknote', 'Gaji dan pemasukan'], ['wallet', 'Dompet lain sama catatannya']].map(([i, t]) => `<div class="row" style="gap:12px">${stile(i, '#2B8A3E', 32)}<b style="font-weight:600">${t}</b></div>`).join('')
    + `<p class="cap row" style="gap:6px;align-items:flex-start">${ic('info', 15, 2, ' style="flex:none;margin-top:2px"')}<span>Bisa keluar kapan aja dari Akun.</span></p>`, 'c5');
  const act = `<div class="c12 row p5-uact">${btn('Tolak', 's', { act: 'p5tolak' })}${btn('Gabung', 'p', { act: 'p5gabung', icon: 'check', is: 18 })}</div>`;
  return head('Undangan', `Dari ${me}`, '', ['Mode berdua', '#berdua']) + `<div class="g12">${hero}${openC}${privC}${act}</div>`;
};
ACT.p5gabung = () => { go('berdua'); ACT.p5acc(); };
ACT.p5tolak = () => { toast('Ini cuma pratinjau. Undangannya masih nunggu jawaban', null, 'info'); go('berdua'); };
ACT.p5bagi = (el) => { S.duo.bagi = el.dataset.m; save(); return 'render'; };
ACT.p5pct = (el) => { S.duo.pct = +el.value; save(); return 'render'; };
ACT.p5remind = () => toast(`Pengingat kekirim ke ${esc(S.duo.name)}`, null, 'bell');
ACT.p5settle = () => {
  const D = S.duo, amt = Math.round(duoSelisih(D)), bank = (S.wallets.find((w) => w.type === 'bank') || S.wallets[0]).id;
  const old = JSON.stringify(D.tagihan);
  const x = addTx({ k: 'out', a: amt, cat: 'tagihan', w: bank, n: `Bagian tagihan bareng ke ${D.name}` });
  D.tagihan.forEach((t) => { if (t.paid === 'dia' || t.paid === 'aku') t.paid = 'lunas'; }); save();
  toast(`Selisih ${rp(amt)} ke ${esc(D.name)} lunas`, () => { removeTx(x.id); D.tagihan = JSON.parse(old); }); return 'render';
};
PAGES.berduaSub = (x) => {
  if (x !== 'tagihan' || !S.duo || S.duo.status !== 'on') return PAGES.notfound();
  duoInit(S.duo);
  const pn = esc(S.duo.name || 'pasanganmu'), a = numIn(val('tb.a')), p = duoPct(S.duo);
  return head('Tagihan bareng', 'Dibagi sesuai cara bagi kalian', '', ['Mode berdua', '#berdua'])
    + `<div class="g12"><div class="c7 card" style="display:grid;gap:16px">${fld('Nama tagihan', textIn('tb.n', 'Misal: Air PDAM', 'Nama tagihan'))}${fld('Nominal tiap bulan', moneyIn('tb.a', '0', true, 'Nominal'))}`
    + `${fld('Jatuh tempo tiap tanggal', selectBox('tb.day', Array.from({ length: 28 }, (_, i) => [i + 1, `Tanggal ${i + 1}`]), val('tb.day', 10), 'Tanggal jatuh tempo'))}`
    + `${fld('Biasanya yang bayar', `<div class="row" style="gap:6px;flex-wrap:wrap">${[['aku', 'Aku'], ['dia', pn], ['', 'Gantian']].map(([m, t]) => pill(t, val('tb.by', 'aku') === m, 'setr', { k: 'tb.by', v: m })).join('')}</div>`)}`
    + live('tbBagi', () => `<p class="cap">Bagianmu ${p}%: <b style="color:var(--ink)">${rp(numIn(val('tb.a')) * p / 100)}</b> sebulan, dikunci dari jatahmu.</p>`)
    + `<div class="row" style="gap:8px;justify-content:flex-end">${btn('Batal', 'g', { href: '#berdua' })}${btn('Simpan', 'p', { act: 'p5tbSave', icon: 'check', is: 18 })}</div></div></div>`;
};
ACT.p5tbSave = () => {
  const n = String(val('tb.n', '')).trim(), a = numIn(val('tb.a'));
  if (!n || !a) { toast('Isi nama sama nominalnya dulu ya', null, 'circle-alert'); return; }
  S.duo.tagihan.push({ id: uid(), n, icon: 'receipt', a, day: +val('tb.day', 10), paid: '' }); save();
  toast(`${esc(n)} masuk tagihan bareng`); go('berdua');
};
ACT.p5inv = () => {
  const e = String(val('du.email', '')).trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { toast('Isi email pasanganmu dulu ya', null, 'circle-alert'); return; }
  const nm = e.split('@')[0].replace(/[._\d-]+/g, ' ').trim().split(' ')[0] || 'Pasangan';
  Object.assign(S.duo, { status: 'pending', email: e, name: cap1(nm.toLowerCase()), sent: iso(new Date()) }); save();
  toast(isDemo() ? `Undangan dikirim ke ${esc(e)}` : `Undangan buat ${esc(e)} disimpen. Kekirim begitu akun online dibuka`, null, 'send'); return 'render';
};
ACT.p5link = () => {
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  if (S.duo.status === 'none') { Object.assign(S.duo, { status: 'pending', email: '', name: 'Laras', sent: iso(new Date()) }); save(); rerender(); }
  p5copy(`[DOMAIN GABONCOSPLIS]/undangan/${code}`, 'Link undangan kesalin. Link-nya bisa dibuka begitu akun online nyala');
};
ACT.p5resend = () => toast(isDemo() ? 'Undangan dikirim ulang' : 'Undangannya masih nunggu akun online dibuka', null, 'send');
ACT.p5acc = () => {
  const D = S.duo; D.status = 'on'; D.name = D.name || 'Laras'; D.since = iso(today()); duoInit(D);
  if (!D.wallets.length) D.wallets = [S.wallets[0].id]; if (!D.targets.length && S.targets[0]) D.targets = [S.targets[0].id];
  save(); toast(`${esc(D.name)} udah gabung. Sekarang kalian bisa liat yang dibagi`, null, 'users', location.hash === '#berdua' ? null : { label: 'Buka Mode berdua', href: '#berdua' }); return 'render';
};
ACT.p5leave = () => { const old = JSON.stringify(S.duo); S.duo = { status: 'none', email: '', name: '', share: { dompet: true, budget: true, target: true }, wallets: [], targets: [] }; save(); toast('Mode berdua dimatiin', () => { S.duo = JSON.parse(old); }); return 'render'; };
ACT.p5share = (el) => { S.duo.share[el.dataset.k] = el.checked; save(); return 'render'; };
ACT.p5duoPick = (el) => { const k = el.dataset.k, id = el.dataset.id, a = S.duo[k]; S.duo[k] = a.includes(id) ? a.filter((x) => x !== id) : [...a, id]; save(); return 'render'; };

// ---------- Menu (HP) ----------
PAGES.menu = () => {
  // Menu HP = navigasi website: daftar link per bagian (sama kayak sidebar laptop), bukan ubin-ubin kayak app.
  p5init();
  const J = jatah(), NW = netWorth(), bg = typeof budgetGroups === 'function' ? budgetGroups() : { over: [] }, ov = bg.over[0];
  const days = Math.max(1, diffD(today(), S.user.since || today()) + 1), nU = unread();
  const nb = billsDue().filter((b) => diffD(b.next, today()) <= 7).length, T0 = today(), nT = txIn(T0, addD(T0, 1)).length;
  const L = langgananList(), lgY = L.reduce((a, x) => a + x.amt, 0) * 12, M = musimList(), m0 = M.find((m) => m.big && m.days >= 21) || M[0];
  const meta = {
    beranda: J.left < 0 ? 'Hari ini kelewat' : `Aman ${rb(J.left)} hari ini`, transaksi: nT ? `${nT} hari ini` : '', kewajiban: nb ? `${nb} minggu ini` : 'Aman', dompet: rb(totalBal()),
    target: `${S.targets.length} jalan`, budget: ov ? `${CAT[ov[0]][0].split(' ')[0]} lewat` : 'Aman', musim: m0 ? `${m0.n}, ${m0.days <= 0 ? 'hari ini' : m0.days < 45 ? m0.days + ' hari' : Math.round(m0.days / 30.4) + ' bln'}` : '', // pendek biar nggak kepotong aset: isPro() ? rb(NW.net) : '',
    langganan: L.length ? `${rb(lgY)} setahun` : '', berdua: isPro() && S.duo.status === 'on' ? `Sama ${esc(S.duo.name)}` : '', pengingat: nU ? `${nU} baru` : '',
    sampai: typeof sgMenuMeta === 'function' ? sgMenuMeta() : '', patungan: typeof temenMeta === 'function' ? temenMeta() : '', // urutan Harian ikut NAV di app.js
  };
  const badgeOf = (r) => r === 'kewajiban' && nb ? `<span class="badge w">${nb}</span>` : (r === 'aset' || r === 'berdua') && !isPro() ? '<span class="badge pro">Pro</span>' : '';
  const link = ([i, t, r]) => `<a class="wm-a" href="#${r}">${ic(i, 19, 2)}<b>${t}</b>${badgeOf(r)}<span class="wm-m">${meta[r] || ''}</span>${ic('chevron-right', 16, 2, ' class="wm-c"')}</a>`;
  const grp = (t, items) => `<section class="wm-g"><h2 class="wm-h">${t}</h2>${items.map(link).join('')}</section>`;
  const note = nU ? `<a class="wm-box wm-note" href="#pengingat">${ic('bell', 19, 2)}<span class="wm-t"><b>${nU} pengingat baru</b><span class="cap">Tagihan, nyatet, musim</span></span>${ic('chevron-right', 16, 2, ' class="wm-c"')}</a>` : '';
  const me = `<a class="wm-box" href="#akun"><span class="p5-av" style="width:40px;height:40px;font-size:16px">${esc(S.user.name[0] || '?')}</span><span class="wm-t"><b>${esc(S.user.name)}</b><span class="cap">${planName()}${S.user.plan === 'trial' ? `, sisa ${trialLeft()} hari` : ''} · nyatet ${days} hari</span></span>${ic('chevron-right', 16, 2, ' class="wm-c"')}</a>`;
  const akun = [['settings', 'Akun & pengaturan', 'akun'], ['user-round-check', 'Situasi kamu', 'situasi'], ['users', 'Mode berdua', 'berdua'], ['bell', 'Pengingat', 'pengingat'], ['shield-check', 'Privasi & data', 'privasi-data']];
  const pro = S.user.plan === 'pro' ? '' : `<a class="wm-box" href="#pro"><span class="badge pro">Pro</span><span class="wm-t"><b>${S.user.plan === 'trial' ? `Masa coba sisa ${trialLeft()} hari` : S.user.plan === 'habis' ? 'Lanjut Pro' : 'Coba Pro 7 hari'}</b><span class="cap">Cek dulu, target tanpa batas, mode berdua.</span></span>${ic('chevron-right', 16, 2, ' class="wm-c"')}</a>`;
  const out = isDemo() && SESI.back ? ['undo-2', 'Balik ke akunku', 'demoUdah'] : ['log-out', isDemo() ? 'Keluar dari data contoh' : 'Keluar', 'keluar'];
  const keluar = `<a class="wm-a" href="#landing" data-act="${out[2]}">${ic(out[0], 19, 2)}<b>${out[1]}</b><span class="wm-m"></span>${ic('chevron-right', 16, 2, ' class="wm-c"')}</a>`;
  return `<h1 class="sr">Menu</h1><div class="wm">${note}${me}${NAV.map(([sec, items]) => grp(sec, items)).join('')}${grp('Akun', akun).replace(/<\/section>$/, keluar + '</section>')}${pro}</div>`;
};
